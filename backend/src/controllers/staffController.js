'use strict';
const Staff        = require('../models/Staff');
const Student      = require('../models/Student');
const EntryLog     = require('../models/EntryLog');
const BorrowRecord = require('../models/BorrowRecord');
const { sendOtp }  = require('../config/twilio');

// ─── Controllers ──────────────────────────────────────────────────────────────

/**
 * GET /api/staff/profile
 */
async function getProfile(req, res, next) {
  try {
    const staff = await Staff.findById(req.user.id).select('-password');
    if (!staff) {
      return res.status(404).json({
        success: false,
        error: 'Not found',
        message: 'Staff profile not found',
      });
    }
    return res.status(200).json({ success: true, message: 'Profile fetched', data: staff });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/staff/profile
 */
async function updateProfile(req, res, next) {
  try {
    const { name, phone } = req.body;
    const staff = await Staff.findById(req.user.id);
    if (!staff) {
      return res.status(404).json({ success: false, error: 'Not found', message: 'Staff not found' });
    }

    const updateFields = {};
    if (name) updateFields.name = name;

    if (phone && phone !== staff.phone) {
      if (!/^\+91[6-9]\d{9}$/.test(phone)) {
        return res.status(422).json({
          success: false,
          error: 'Validation failed',
          message: 'Phone must be a valid Indian mobile in E.164 format',
        });
      }
      const existing = await Staff.findOne({ phone });
      if (existing) {
        return res.status(409).json({
          success: false,
          error: 'Conflict',
          message: 'This phone number is already in use',
        });
      }
      updateFields.phone           = phone;
      updateFields.isPhoneVerified = false;
      await sendOtp(phone);
    }

    const updated = await Staff.findByIdAndUpdate(
      req.user.id,
      { $set: updateFields },
      { new: true, runValidators: true }
    ).select('-password');

    return res.status(200).json({
      success: true,
      message: phone && phone !== staff.phone
        ? 'Profile updated. OTP sent to new phone number for verification.'
        : 'Profile updated successfully',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/staff/dashboard
 * @param {object} req - Express request object
 * @param {object} res - Express response object
 * @param {function} next - Express next middleware
 * @returns {Promise<void>}
 */
async function getDashboard(req, res, next) {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const todayFilter = { entryTime: { $gte: startOfDay, $lte: endOfDay } };

    const [todayLogs, overdueCount, totalActiveLoans, currentlyInsideCount] = await Promise.all([
      EntryLog.find(todayFilter).select('studentId exitTime'),
      BorrowRecord.countDocuments({ status: 'overdue' }),
      BorrowRecord.countDocuments({ status: 'active' }),
      EntryLog.countDocuments({ exitTime: null }),
    ]);

    const uniqueStudentIds = [...new Set(todayLogs.map((l) => l.studentId.toString()))];


    return res.status(200).json({
      success: true,
      message: 'Dashboard data fetched',
      data: {
        totalStudentsToday: uniqueStudentIds.length,
        currentlyInside: currentlyInsideCount,
        overdueCount,
        totalActiveLoans,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/staff/students
 * @param {object} req - Express request object
 * @param {object} res - Express response object
 * @param {function} next - Express next middleware
 * @returns {Promise<void>}
 */
async function getStudents(req, res, next) {
  try {
    const { search } = req.query;
    const page  = Math.max(1, parseInt(req.query.page,  10) || 1);
    const limit = Math.min(100, parseInt(req.query.limit, 10) || 20);
    const skip  = (page - 1) * limit;

    const filter = { isActive: true };
    if (search) {
      filter.$or = [
        { name:  { $regex: search, $options: 'i' } },
        { usn:   { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const [students, total] = await Promise.all([
      Student.find(filter)
        .select('name usn branch semester section')
        .sort({ name: 1 })
        .skip(skip)
        .limit(limit),
      Student.countDocuments(filter),
    ]);

    const studentIds = students.map((s) => s._id);
    const activeEntries = await EntryLog.find({
      studentId: { $in: studentIds },
      exitTime:  null,
    }).select('studentId');

    const insideSet = new Set(activeEntries.map((e) => e.studentId.toString()));

    const enriched = students.map((s) => ({
      ...s.toObject(),
      currentStatus: insideSet.has(s._id.toString()) ? 'inside' : 'outside',
    }));

    return res.status(200).json({
      success: true,
      message: 'Students fetched',
      data: {
        students: enriched,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/staff/students/:id
 * @param {object} req - Express request object
 * @param {object} res - Express response object
 * @param {function} next - Express next middleware
 * @returns {Promise<void>}
 */
async function getStudentById(req, res, next) {
  try {
    const student = await Student.findById(req.params.id).select('-password');
    if (!student) {
      return res.status(404).json({
        success: false,
        error: 'Not found',
        message: 'Student not found',
      });
    }

    const [recentLogs, activeBorrows] = await Promise.all([
      EntryLog.find({ studentId: student._id })
        .sort({ entryTime: -1 })
        .limit(10)
        .populate('recordedBy', 'name'),
      BorrowRecord.find({ studentId: student._id, status: 'active' })
        .populate('book', 'title author isbn'),
    ]);

    // Calculate outstanding fine
    const allFineRecords = await BorrowRecord.find({
      studentId: student._id,
      fineAmount: { $gt: 0 },
      finePaid:   false,
    });
    const totalOutstandingFine = allFineRecords.reduce((sum, r) => sum + r.fineAmount, 0);

    // Add duration to logs
    const logsWithDuration = recentLogs.map((log) => {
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
      message: 'Student details fetched',
      data: {
        profile:             student,
        recentEntryLogs:     logsWithDuration,
        activeBorrowRecords: activeBorrows,
        totalOutstandingFine,
        currency: 'INR',
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getProfile,
  updateProfile,
  getDashboard,
  getStudents,
  getStudentById,
};
