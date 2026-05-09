'use strict';
const mongoose = require('mongoose');
const Student = require('../models/Student');
const BorrowRecord = require('../models/BorrowRecord');
const Book = require('../models/Book');

const FINE_PER_DAY = parseInt(process.env.FINE_PER_DAY, 10) || 5;

// Shared utility to optionally calculate active `daysOverdue` without mutating the database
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
 * GET /api/books
 * @param {object} req - Express request object
 * @param {object} res - Express response object
 * @param {function} next - Express next middleware
 * @returns {Promise<void>}
 */
async function getBooks(req, res, next) {
  try {
    const { search, status } = req.query;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, parseInt(req.query.limit, 10) || 20);
    const skip = (page - 1) * limit;

    const filter = {};
    if (status && status !== 'all') {
      filter.status = status;
    }
    if (search) {
      // Escape special regex characters to prevent ReDoS and injection
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const searchRegex = { $regex: escapedSearch, $options: 'i' };
      const [matchingBooks, matchingStudents] = await Promise.all([
        Book.find({
          $or: [
            { title: searchRegex },
            { author: searchRegex },
            { isbn: searchRegex }
          ]
        }).select('_id'),
        Student.find({
          $or: [
            { name: searchRegex },
            { usn: searchRegex }
          ]
        }).select('_id')
      ]);

      filter.$or = [
        { book: { $in: matchingBooks.map(b => b._id) } },
        { studentId: { $in: matchingStudents.map(s => s._id) } }
      ];
    }

    const [records, total] = await Promise.all([
      BorrowRecord.find(filter)
        .sort({ borrowDate: -1 })
        .skip(skip)
        .limit(limit)
        .populate('studentId', 'name usn')
        .populate('book', 'title author isbn')
        .populate('issuedBy', 'name'),
      BorrowRecord.countDocuments(filter),
    ]);

    const enriched = records.map(appendDynamicOverdue);

    return res.status(200).json({
      success: true,
      message: 'Borrow records fetched',
      data: {
        records: enriched,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/books/issue
 * @param {object} req - Express request object
 * @param {object} res - Express response object
 * @param {function} next - Express next middleware
 * @returns {Promise<void>}
 */
async function issueBook(req, res, next) {
  try {
    const { studentId, bookId, dueDate } = req.body;

    const student = await Student.findById(studentId).select('name usn isActive');
    if (!student || !student.isActive) {
      return res.status(404).json({
        success: false,
        error: 'Not found',
        message: 'Student not found or account is inactive',
      });
    }

    // Check if the student already has this book active or overdue
    const existingRecord = await BorrowRecord.findOne({
      studentId,
      book: bookId,
      status: { $in: ['active', 'overdue'] },
    });

    if (existingRecord) {
      return res.status(400).json({
        success: false,
        error: 'Duplicate borrow',
        message: 'Student already has an active or overdue borrow record for this book.',
      });
    }

    if (!mongoose.Types.ObjectId.isValid(bookId)) {
      return res.status(400).json({
        success: false,
        error: 'Bad Request',
        message: 'Invalid book ID format',
      });
    }

    // Atomically decrement availableCopies safely
    const bookTarget = await Book.findOneAndUpdate(
      { _id: bookId, availableCopies: { $gt: 0 } },
      { $inc: { availableCopies: -1 } },
      { new: true }
    );

    if (!bookTarget) {
      return res.status(400).json({
        success: false,
        error: 'Inventory error',
        message: 'This book is currently out of stock or does not exist.',
      });
    }

    const record = await BorrowRecord.create({
      studentId,
      book: bookId,
      issuedBy: req.user.id,
      borrowDate: new Date(),
      dueDate: new Date(dueDate),
      status: 'active',
    });

    await record.populate([
      { path: 'studentId', select: 'name usn' },
      { path: 'book', select: 'title author isbn' },
      { path: 'issuedBy', select: 'name' },
    ]);

    return res.status(201).json({
      success: true,
      message: `Book "${bookTarget.title}" issued to ${student.name} (${student.usn})`,
      data: record,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/books/:id/return
 * @param {object} req - Express request object
 * @param {object} res - Express response object
 * @param {function} next - Express next middleware
 * @returns {Promise<void>}
 */
async function returnBook(req, res, next) {
  try {
    const record = await BorrowRecord.findById(req.params.id);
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
        message: 'This book has already been returned',
      });
    }

    const now = new Date();
    record.returnedDate = now;
    record.status = 'returned';

    // Calculate final fine if overdue
    if (now > new Date(record.dueDate)) {
      const daysOverdue = Math.ceil(
        (now - new Date(record.dueDate)) / (1000 * 60 * 60 * 24)
      );
      record.fineAmount = daysOverdue * FINE_PER_DAY;
    }

    await record.save();

    // Atomically increment availableCopies in the book document.
    await Book.findByIdAndUpdate(record.book, { $inc: { availableCopies: 1 } });

    await record.populate([
      { path: 'studentId', select: 'name usn' },
      { path: 'book', select: 'title author isbn' },
      { path: 'issuedBy', select: 'name' },
    ]);

    return res.status(200).json({
      success: true,
      message: `Book returned successfully${record.fineAmount > 0 ? `. Fine due: ₹${record.fineAmount}` : ''}`,
      data: record,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/books/overdue
 * @param {object} req - Express request object
 * @param {object} res - Express response object
 * @param {function} next - Express next middleware
 * @returns {Promise<void>}
 */
async function getOverdueBooks(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, parseInt(req.query.limit, 10) || 20);
    const skip = (page - 1) * limit;

    const [records, total] = await Promise.all([
      BorrowRecord.find({ status: 'overdue' })
        .sort({ dueDate: 1 })
        .skip(skip)
        .limit(limit)
        .populate('studentId', 'name usn')
        .populate('book', 'title author isbn')
        .populate('issuedBy', 'name'),
      BorrowRecord.countDocuments({ status: 'overdue' })
    ]);

    const enriched = records.map(appendDynamicOverdue);

    return res.status(200).json({
      success: true,
      message: 'Overdue books fetched',
      data: {
        count: enriched.length,
        records: enriched,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/books/:id/fine/pay
 * @param {object} req - Express request object
 * @param {object} res - Express response object
 * @param {function} next - Express next middleware
 * @returns {Promise<void>}
 */
async function markFinePaid(req, res, next) {
  try {
    const record = await BorrowRecord.findById(req.params.id);
    if (!record) {
      return res.status(404).json({
        success: false,
        error: 'Not found',
        message: 'Borrow record not found',
      });
    }

    if (record.status !== 'returned') {
      return res.status(400).json({
        success: false,
        error: 'Bad Request',
        message: 'Fine cannot be paid while the book is still active and overdue. Please return the book first.',
      });
    }

    if (record.fineAmount === 0) {
      return res.status(400).json({
        success: false,
        error: 'Bad Request',
        message: 'No fine is associated with this record',
      });
    }

    if (record.finePaid) {
      return res.status(400).json({
        success: false,
        error: 'Bad Request',
        message: 'Fine has already been paid',
      });
    }

    record.finePaid = true;
    await record.save();

    return res.status(200).json({
      success: true,
      message: `Fine of ₹${record.fineAmount} marked as paid`,
      data: record,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getBooks, issueBook, returnBook, getOverdueBooks, markFinePaid };
