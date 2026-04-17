'use strict';
const express     = require('express');
const router      = express.Router();
const ctrl        = require('../controllers/entryController');
const verifyToken = require('../middleware/auth');
const roleGuard   = require('../middleware/roleGuard');
const validate    = require('../middleware/validate');
const { body, query, param } = require('express-validator');

router.use(verifyToken, roleGuard('staff'));

router.post(
  '/record-entry',
  [
    body('studentId')
      .optional()
      .isMongoId().withMessage('Invalid student ID format'),
    body('usn')
      .optional()
      .trim()
      .notEmpty().withMessage('USN is required if studentId not provided')
      .isLength({ min: 5, max: 20 }).withMessage('Invalid USN format'),
  ],
  validate,
  ctrl.recordEntry
);

router.post(
  '/record-exit',
  [
    body('studentId')
      .optional()
      .isMongoId().withMessage('Invalid student ID format'),
    body('usn')
      .optional()
      .trim()
      .notEmpty().withMessage('USN is required if studentId not provided')
      .isLength({ min: 5, max: 20 }).withMessage('Invalid USN format'),
  ],
  validate,
  ctrl.recordExit
);

router.post(
  '/scan-usn',
  [
    body('usn')
      .trim()
      .notEmpty().withMessage('USN is required')
      .isLength({ min: 5, max: 20 }).withMessage('Invalid USN format'),
  ],
  validate,
  ctrl.scanUsn
);

router.get(
  '/logs',
  [
    query('date').optional().isISO8601().withMessage('Date must be in YYYY-MM-DD format'),
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 200 }).toInt(),
  ],
  validate,
  ctrl.getLogs
);

router.get('/inside', ctrl.getInside);

router.get(
  '/student/:usn',
  [
    param('usn')
      .trim()
      .notEmpty().withMessage('USN is required')
      .isLength({ min: 5, max: 20 }).withMessage('Invalid USN format'),
  ],
  validate,
  ctrl.getStudentStatus
);

module.exports = router;
