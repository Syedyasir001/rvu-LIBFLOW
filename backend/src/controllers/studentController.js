'use strict';
const Student      = require('../models/Student');
const EntryLog     = require('../models/EntryLog');
const BorrowRecord = require('../models/BorrowRecord');
const Book         = require('../models/Book');
const { sendOtp }  = require('../config/twilio');

function appendDynamicOverdue(record) {
  const obj = record.toObject ? record.toObject() : record;
  if (obj.status === 'returned') {
    obj.daysOverdue = 0;
    return obj;
  }
  
  const now = new Date();
  if (now > new Date(record.dueDate)) {
    obj.daysOverdue = Math.ceil(
      (now - new Date(record.dueDate)) / (1000 * 60 * 60 * 24)
    );
  } else {
    obj.daysOverdue = 0;
  }
  return obj;
}

// ─── Controllers ──────────────────────────────────────────────────────────────

/**
 * GET /api/student/profile
 */
async function getProfile(req, res, next) {
  try {
    const student = await Student.findById(req.user.id).select('-password');
    if (!student) {
      return res.status(404).json({
        success: false,
        error: 'Not found',
        message: 'Student profile not found',
      });
    }
    return res.status(200).json({ success: true, message: 'Profile fetched', data: student });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/student/profile
 */
async function updateProfile(req, res, next) {
  try {
    const { name, phone, section, semester } = req.body;
    const student = await Student.findById(req.user.id);
    if (!student) {
      return res.status(404).json({ success: false, error: 'Not found', message: 'Student not found' });
    }

    const updateFields = {};
    if (name)     updateFields.name     = name;
    if (section)  updateFields.section  = section.toUpperCase();
    if (semester) updateFields.semester = Number(semester);

    if (phone && phone !== student.phone) {
      // Validate phone format
      if (!/^\+91[6-9]\d{9}$/.test(phone)) {
        return res.status(422).json({
          success: false,
          error: 'Validation failed',
          message: 'Phone must be a valid Indian mobile in E.164 format',
        });
      }
      // Check uniqueness
      const existing = await Student.findOne({ phone });
      if (existing) {
        return res.status(409).json({
          success: false,
          error: 'Conflict',
          message: 'This phone number is already registered',
        });
      }
      updateFields.phone           = phone;
      updateFields.isPhoneVerified = false;
      await sendOtp(phone);
    }

    const updated = await Student.findByIdAndUpdate(
      req.user.id,
      { $set: updateFields },
      { new: true, runValidators: true }
    ).select('-password');

    return res.status(200).json({
      success: true,
      message: phone && phone !== student.phone
        ? 'Profile updated. OTP sent to new phone number for verification.'
        : 'Profile updated successfully',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/student/entry-logs
 * @param {object} req - Express request object
 * @param {object} res - Express response object
 * @param {function} next - Express next middleware
 * @returns {Promise<void>}
 */
async function getEntryLogs(req, res, next) {
  try {
    const page  = Math.max(1, parseInt(req.query.page,  10) || 1);
    const limit = Math.min(100, parseInt(req.query.limit, 10) || 20);
    const skip  = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      EntryLog.find({ studentId: req.user.id })
        .sort({ entryTime: -1 })
        .skip(skip)
        .limit(limit)
        .populate('recordedBy', 'name'),
      EntryLog.countDocuments({ studentId: req.user.id }),
    ]);

    // Compute duration in minutes for each log
    const logsWithDuration = logs.map((log) => {
      const obj = log.toObject();
      if (obj.exitTime) {
        obj.durationMinutes = Math.round(
          (new Date(obj.exitTime) - new Date(obj.entryTime)) / 60000
        );
      } else {
        obj.durationMinutes = null; // still inside
      }
      return obj;
    });

    return res.status(200).json({
      success: true,
      message: 'Entry logs fetched',
      data: {
        logs: logsWithDuration,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/student/borrowed-books
 * @param {object} req - Express request object
 * @param {object} res - Express response object
 * @param {function} next - Express next middleware
 * @returns {Promise<void>}
 */
async function getBorrowedBooks(req, res, next) {
  try {
    const { status } = req.query;
    const page  = Math.max(1, parseInt(req.query.page,  10) || 1);
    const limit = Math.min(100, parseInt(req.query.limit, 10) || 20);
    const skip  = (page - 1) * limit;

    const filter = { studentId: req.user.id };
    if (status && status !== 'all') {
      filter.status = status;
    }

    const [records, total] = await Promise.all([
      BorrowRecord.find(filter)
        .sort({ borrowDate: -1 })
        .skip(skip)
        .limit(limit)
        .populate('book', 'title author isbn'),
      BorrowRecord.countDocuments(filter),
    ]);

    const updated = records.map(appendDynamicOverdue);

    return res.status(200).json({
      success: true,
      message: 'Borrowed books fetched',
      data: {
        records: updated,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/student/borrowed-books/:id/renew
 * @param {object} req - Express request object
 * @param {object} res - Express response object
 * @param {function} next - Express next middleware
 * @returns {Promise<void>}
 */
async function renewBook(req, res, next) {
  try {
    const record = await BorrowRecord.findOne({
      _id:       req.params.id,
      studentId: req.user.id,
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        error: 'Not found',
        message: 'Borrow record not found',
      });
    }

    if (record.status === 'returned') {
      return res.status(400).json({
        success: false,
        error: 'Bad Request',
        message: 'Cannot renew a returned book',
      });
    }

    if (record.status === 'overdue') {
      return res.status(400).json({
        success: false,
        error: 'Bad Request',
        message: 'Cannot renew an overdue book. Please return it and pay any outstanding fine.',
      });
    }

    const newDueDate = new Date(record.dueDate);
    newDueDate.setDate(newDueDate.getDate() + 7);
    record.dueDate = newDueDate;
    await record.save();

    return res.status(200).json({
      success: true,
      message: 'Book renewed successfully. New due date: ' + newDueDate.toISOString(),
      data: record,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/student/fines
 * @param {object} req - Express request object
 * @param {object} res - Express response object
 * @param {function} next - Express next middleware
 * @returns {Promise<void>}
 */
async function getFines(req, res, next) {
  try {
    const records = await BorrowRecord.find({
      studentId: req.user.id,
      fineAmount: { $gt: 0 },
      finePaid:   false,
    }).populate('book', 'title author isbn');

    const updated = records.map(appendDynamicOverdue);

    const totalUnpaidFine = updated.reduce((sum, r) => sum + (r.fineAmount || 0), 0);

    return res.status(200).json({
      success: true,
      message: 'Fines fetched',
      data: {
        totalUnpaidFine,
        currency: 'INR',
        records: updated,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/student/catalogue
 * @param {object} req - Express request object
 * @param {object} res - Express response object
 * @param {function} next - Express next middleware
 * @returns {Promise<void>}
 */
async function getCatalogue(req, res, next) {
  try {
    const { search } = req.query;
    const page  = Math.max(1, parseInt(req.query.page,  10) || 1);
    const limit = Math.min(100, parseInt(req.query.limit, 10) || 20);
    const skip  = (page - 1) * limit;

    const filter = {};
    if (search) {
      filter.$or = [
        { title:  { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } },
        { isbn:   { $regex: search, $options: 'i' } },
      ];
    }

    const [books, total] = await Promise.all([
      Book.find(filter).sort({ title: 1 }).skip(skip).limit(limit),
      Book.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: 'Catalogue fetched',
      data: {
        books,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getProfile,
  updateProfile,
  getEntryLogs,
  getBorrowedBooks,
  renewBook,
  getFines,
  getCatalogue,
};
