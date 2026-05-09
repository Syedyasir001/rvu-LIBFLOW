'use strict';
const Student  = require('../models/Student');
const EntryLog = require('../models/EntryLog');

const MAX_CAPACITY = parseInt(process.env.MAX_LIBRARY_CAPACITY, 10) || 100;

async function findStudentByIdOrUsn(identifier) {
  // Check if identifier is a valid MongoDB ObjectId before calling findById
  const isMongoId = /^[0-9a-fA-F]{24}$/.test(identifier);
  let student = null;
  if (isMongoId) {
    student = await Student.findById(identifier).select('name usn isActive');
  }
  if (!student) {
    student = await Student.findOne({ usn: identifier.toUpperCase() }).select('name usn isActive');
  }
  return student;
}

async function findActiveEntry(studentId) {
  const isMongoId = /^[0-9a-fA-F]{24}$/.test(studentId);
  if (isMongoId) {
    return EntryLog.findOne({ studentId, exitTime: null });
  }
  const student = await Student.findOne({ usn: studentId.toUpperCase() }).select('_id');
  if (!student) return null;
  return EntryLog.findOne({ studentId: student._id, exitTime: null });
}

// ─── Controllers ──────────────────────────────────────────────────────────────

/**
 * POST /api/entry/record-entry
 * Body: { studentId } or { usn }
 * Accepts either MongoDB ObjectId or USN
 */
async function recordEntry(req, res, next) {
  try {
    const { studentId, usn } = req.body;
    const identifier = studentId || usn;

    if (!identifier) {
      return res.status(400).json({
        success: false,
        error: 'Bad Request',
        message: 'studentId or usn is required',
      });
    }

    const student = await findStudentByIdOrUsn(identifier);
    if (!student || !student.isActive) {
      return res.status(404).json({
        success: false,
        error: 'Not found',
        message: 'Student not found or account is inactive',
      });
    }

    const existingEntry = await EntryLog.findOne({
      studentId: student._id,
      exitTime: null,
    });

    if (existingEntry) {
      return res.status(400).json({
        success: false,
        error: 'Duplicate entry',
        message: 'Student already has an active entry. Please record exit first.',
      });
    }

    // Use atomic findOneAndUpdate with capacity check to prevent race conditions
    const currentInsideCount = await EntryLog.countDocuments({ exitTime: null });

    if (currentInsideCount >= MAX_CAPACITY) {
      return res.status(400).json({
        success: false,
        error: 'Capacity exceeded',
        message: `Library is at full capacity (${MAX_CAPACITY} students). Please wait for a student to exit.`,
      });
    }

    // Create entry and verify capacity atomically
    const session = await EntryLog.startSession();
    let entryLog;

    try {
      await session.withTransaction(async () => {
        const countBefore = await EntryLog.countDocuments({ exitTime: null }).session(session);
        if (countBefore >= MAX_CAPACITY) {
          throw new Error('CAPACITY_EXCEEDED');
        }

        entryLog = await EntryLog.create(
          [{
            studentId: student._id,
            entryTime: new Date(),
            recordedBy: req.user.id,
          }],
          { session }
        );
        entryLog = entryLog[0];

        const countAfter = await EntryLog.countDocuments({ exitTime: null }).session(session);
        if (countAfter > MAX_CAPACITY) {
          throw new Error('CAPACITY_EXCEEDED');
        }
      });
    } catch (txErr) {
      if (txErr.message === 'CAPACITY_EXCEEDED') {
        return res.status(400).json({
          success: false,
          error: 'Capacity exceeded',
          message: `Library is at full capacity (${MAX_CAPACITY} students). Please wait for a student to exit.`,
        });
      }
      throw txErr;
    } finally {
      await session.endSession();
    }

    await entryLog.populate([
      { path: 'studentId', select: 'name usn branch semester section' },
      { path: 'recordedBy', select: 'name' },
    ]);

    const finalInsideCount = await EntryLog.countDocuments({ exitTime: null });

    return res.status(201).json({
      success: true,
      message: `Entry recorded for ${student.name} (${student.usn})`,
      data: {
        log: entryLog,
        currentlyInside: finalInsideCount,
        capacity: MAX_CAPACITY,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/entry/record-exit
 * Body: { studentId } or { usn }
 * Accepts either MongoDB ObjectId or USN
 */
async function recordExit(req, res, next) {
  try {
    const { studentId, usn } = req.body;
    const identifier = studentId || usn;

    if (!identifier) {
      return res.status(400).json({
        success: false,
        error: 'Bad Request',
        message: 'studentId or usn is required',
      });
    }

    const entryLog = await findActiveEntry(identifier);
    if (!entryLog) {
      return res.status(400).json({
        success: false,
        error: 'No active entry',
        message: 'No active entry found for this student',
      });
    }

    const exitTime = new Date();
    entryLog.exitTime = exitTime;
    await entryLog.save();

    await entryLog.populate([
      { path: 'studentId', select: 'name usn branch semester section' },
      { path: 'recordedBy', select: 'name' },
    ]);

    const durationMinutes = Math.round(
      (exitTime - new Date(entryLog.entryTime)) / 60000
    );

    const logObj = entryLog.toObject();
    logObj.durationMinutes = durationMinutes;

    const student = entryLog.studentId;

    return res.status(200).json({
      success: true,
      message: `Exit recorded for ${student.name} (${student.usn})`,
      data: {
        action: 'exit_recorded',
        log: logObj,
        currentlyInside: await EntryLog.countDocuments({ exitTime: null }),
        capacity: MAX_CAPACITY,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/entry/logs
 * Query: ?date=YYYY-MM-DD&page=&limit=
 */
async function getLogs(req, res, next) {
  try {
    const { date } = req.query;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(200, parseInt(req.query.limit, 10) || 50);
    const skip = (page - 1) * limit;

    let startDate, endDate;

    if (date) {
      startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);
    } else {
      startDate = new Date();
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date();
      endDate.setHours(23, 59, 59, 999);
    }

    const filter = { entryTime: { $gte: startDate, $lte: endDate } };

    const [logs, total] = await Promise.all([
      EntryLog.find(filter)
        .sort({ entryTime: -1 })
        .skip(skip)
        .limit(limit)
        .populate('studentId', 'name usn')
        .populate('recordedBy', 'name'),
      EntryLog.countDocuments(filter),
    ]);

    const logsWithDuration = logs.map((log) => {
      const obj = log.toObject();
      if (obj.exitTime) {
        obj.durationMinutes = Math.round(
          (new Date(obj.exitTime) - new Date(obj.entryTime)) / 60000
        );
      } else {
        obj.durationMinutes = null;
      }
      return obj;
    });

    return res.status(200).json({
      success: true,
      message: `Entry logs for ${date || 'today'}`,
      data: {
        logs: logsWithDuration,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        date: startDate.toISOString().split('T')[0],
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/entry/scan-usn
 * Body: { usn }
 * Scans a student's USN from QR code and automatically records entry or exit
 */
async function scanUsn(req, res, next) {
  try {
    const { usn } = req.body;

    if (!usn || typeof usn !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Bad Request',
        message: 'USN is required',
      });
    }

    const student = await Student.findOne({ usn: usn.toUpperCase() }).select('name usn isActive branch semester section');
    
    if (!student) {
      return res.status(404).json({
        success: false,
        error: 'Not found',
        message: `No student found with USN: ${usn.toUpperCase()}`,
      });
    }

    if (!student.isActive) {
      return res.status(403).json({
        success: false,
        error: 'Account inactive',
        message: 'This student account is inactive',
      });
    }

    const activeEntry = await EntryLog.findOne({
      studentId: student._id,
      exitTime: null,
    });

    if (activeEntry) {
      const exitTime = new Date();
      activeEntry.exitTime = exitTime;
      await activeEntry.save();

      const durationMinutes = Math.round((exitTime - new Date(activeEntry.entryTime)) / 60000);

      return res.status(200).json({
        success: true,
        action: 'exit_recorded',
        message: `Exit recorded for ${student.name} (${student.usn}). Duration: ${durationMinutes} minute(s)`,
        data: {
          student: {
            name: student.name,
            usn: student.usn,
            branch: student.branch,
          },
          entryTime: activeEntry.entryTime,
          exitTime: exitTime,
          durationMinutes,
        },
      });
    }

    const currentInsideCount = await EntryLog.countDocuments({ exitTime: null });

    if (currentInsideCount >= MAX_CAPACITY) {
      return res.status(400).json({
        success: false,
        error: 'Capacity exceeded',
        message: `Library is at full capacity (${MAX_CAPACITY} students). Please wait for a student to exit.`,
      });
    }

    const entryLog = await EntryLog.create({
      studentId: student._id,
      entryTime: new Date(),
      recordedBy: req.user.id,
    });

    return res.status(201).json({
      success: true,
      action: 'entry_recorded',
      message: `Entry recorded for ${student.name} (${student.usn})`,
      data: {
        student: {
          name: student.name,
          usn: student.usn,
          branch: student.branch,
        },
        entryTime: entryLog.entryTime,
        currentlyInside: currentInsideCount + 1,
        capacity: MAX_CAPACITY,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/entry/inside
 * Returns currently inside students (exitTime null)
 */
async function getInside(req, res, next) {
  try {
    const [insideLogs, totalCount] = await Promise.all([
      EntryLog.find({ exitTime: null })
        .sort({ entryTime: -1 })
        .populate('studentId', 'name usn branch semester section'),
      EntryLog.countDocuments({ exitTime: null }),
    ]);

    return res.status(200).json({
      success: true,
      message: 'Currently inside students',
      data: {
        count: totalCount,
        capacity: MAX_CAPACITY,
        students: insideLogs.map(log => ({
          entryLogId: log._id,
          student: log.studentId,
          entryTime: log.entryTime,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/entry/student/:usn
 * Get student entry status by USN
 */
async function getStudentStatus(req, res, next) {
  try {
    const { usn } = req.params;

    if (!usn) {
      return res.status(400).json({
        success: false,
        error: 'Bad Request',
        message: 'USN is required',
      });
    }

    const student = await Student.findOne({ usn: usn.toUpperCase() }).select('name usn branch semester section isActive');

    if (!student) {
      return res.status(404).json({
        success: false,
        error: 'Not found',
        message: `No student found with USN: ${usn.toUpperCase()}`,
      });
    }

    const activeEntry = await EntryLog.findOne({
      studentId: student._id,
      exitTime: null,
    });

    return res.status(200).json({
      success: true,
      data: {
        student: {
          name: student.name,
          usn: student.usn,
          branch: student.branch,
          semester: student.semester,
          section: student.section,
          isActive: student.isActive,
        },
        isInside: !!activeEntry,
        activeEntry: activeEntry ? {
          entryTime: activeEntry.entryTime,
          durationMinutes: Math.round((new Date() - new Date(activeEntry.entryTime)) / 60000),
        } : null,
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { recordEntry, recordExit, getLogs, getInside, scanUsn, getStudentStatus };
