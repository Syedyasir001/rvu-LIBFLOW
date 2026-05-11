'use strict';
const express     = require('express');
const router      = express.Router();
const ctrl        = require('../controllers/staffController');
const verifyToken = require('../middleware/auth');
const roleGuard   = require('../middleware/roleGuard');
const validate    = require('../middleware/validate');
const { body, query, param } = require('express-validator');

// All staff routes require authentication and staff role
router.use(verifyToken, roleGuard('staff'));

// GET /api/staff/profile
router.get('/profile', ctrl.getProfile);

// PATCH /api/staff/profile
router.patch(
  '/profile',
  [
    body('name').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2–100 characters'),
    body('department').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Department must be 2–100 characters'),
    body('designation').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Designation must be 2–100 characters'),
  ],
  validate,
  ctrl.updateProfile
);

// GET /api/staff/dashboard
router.get('/dashboard', ctrl.getDashboard);

// GET /api/staff/students
router.get(
  '/students',
  [
    query('search').optional().trim(),
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  ],
  validate,
  ctrl.getStudents
);

// GET /api/staff/students/:id
router.get(
  '/students/:id',
  [
    param('id').isMongoId().withMessage('Invalid student ID'),
  ],
  validate,
  ctrl.getStudentById
);

module.exports = router;
