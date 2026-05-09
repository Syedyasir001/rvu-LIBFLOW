'use strict';
const express     = require('express');
const router      = express.Router();
const ctrl        = require('../controllers/bookController');
const verifyToken = require('../middleware/auth');
const roleGuard   = require('../middleware/roleGuard');
const validate    = require('../middleware/validate');
const { issueBookValidators, paginationValidators } = require('../utils/validators');
const { query, param } = require('express-validator');

// All book routes require authentication and staff role
router.use(verifyToken, roleGuard('staff'));

// GET /api/books
router.get(
  '/',
  [
    query('search').optional().trim(),
    query('status').optional().isIn(['active', 'returned', 'overdue', 'all']).withMessage('Invalid status'),
    ...paginationValidators,
  ],
  validate,
  ctrl.getBooks
);

// POST /api/books/issue
router.post(
  '/issue',
  issueBookValidators,
  validate,
  ctrl.issueBook
);

// GET /api/books/overdue (must come before /:id routes)
router.get(
  '/overdue',
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  ],
  validate,
  ctrl.getOverdueBooks
);

// POST /api/books/:id/return
router.post(
  '/:id/return',
  [
    param('id').isMongoId().withMessage('Invalid borrow record ID'),
  ],
  validate,
  ctrl.returnBook
);

// PATCH /api/books/:id/fine/pay
router.patch(
  '/:id/fine/pay',
  [
    param('id').isMongoId().withMessage('Invalid borrow record ID'),
  ],
  validate,
  ctrl.markFinePaid
);

module.exports = router;
