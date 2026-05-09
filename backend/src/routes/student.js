'use strict';
const express     = require('express');
const router      = express.Router();
const ctrl        = require('../controllers/studentController');
const verifyToken = require('../middleware/auth');
const roleGuard   = require('../middleware/roleGuard');
const validate    = require('../middleware/validate');
const { body, query, param } = require('express-validator');

// All student routes require authentication and student role
router.use(verifyToken, roleGuard('student'));

// GET /api/student/students (stub for frontend)
router.get('/students', ctrl.getStudentsStub || ((req, res) => {
  return res.status(200).json({ success: true, message: 'Students list', data: { students: [] } });
}));

// GET /api/student/profile
router.get('/profile', ctrl.getProfile);

// PATCH /api/student/profile
router.patch(
  '/profile',
  [
    body('name').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2–100 characters'),
    body('section').optional().trim().isLength({ min: 1, max: 5 }).withMessage('Section must be 1–5 characters'),
    body('semester').optional().isInt({ min: 1, max: 8 }).withMessage('Semester must be 1–8'),
  ],
  validate,
  ctrl.updateProfile
);

// GET /api/student/entry-logs
router.get(
  '/entry-logs',
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  ],
  validate,
  ctrl.getEntryLogs
);

// GET /api/student/borrowed-books
router.get(
  '/borrowed-books',
  [
    query('status').optional().isIn(['active', 'returned', 'overdue', 'all']).withMessage('Invalid status'),
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  ],
  validate,
  ctrl.getBorrowedBooks
);

// PATCH /api/student/borrowed-books/:id/renew
router.patch(
  '/borrowed-books/:id/renew',
  [
    param('id').isMongoId().withMessage('Invalid borrow record ID'),
  ],
  validate,
  ctrl.renewBook
);

// GET /api/student/fines
router.get('/fines', ctrl.getFines);

// GET /api/student/catalogue
router.get(
  '/catalogue',
  [
    query('search').optional().trim(),
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  ],
  validate,
  ctrl.getCatalogue
);

module.exports = router;
