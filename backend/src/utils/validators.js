'use strict';
const { body, query } = require('express-validator');

// ─── Reusable field rules ────────────────────────────────────────────────────

const rvu_email = () =>
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email address')
    .matches(/@rvu\.edu\.in$/).withMessage('Email must be an @rvu.edu.in address');

const password = (field = 'password') =>
  body(field)
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/[A-Z]/).withMessage('Password must contain at least one uppercase letter')
    .matches(/[0-9]/).withMessage('Password must contain at least one number');

const name = () =>
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters');

// ─── Combined validator chains ────────────────────────────────────────────────

const registerStudentValidators = [
  name(),
  rvu_email(),
  password(),
  body('usn')
    .trim()
    .notEmpty().withMessage('USN is required')
    .matches(/^1RUA\d{2}[A-Za-z]{2,5}\d{3,4}$/i).withMessage('USN format invalid (e.g. 1RUA24BCA0091)'),
  body('branch')
    .trim()
    .notEmpty().withMessage('Branch is required'),
  body('semester')
    .notEmpty().withMessage('Semester is required')
    .isInt({ min: 1, max: 8 }).withMessage('Semester must be between 1 and 8'),
  body('section')
    .trim()
    .notEmpty().withMessage('Section is required')
    .isLength({ min: 1, max: 5 }).withMessage('Section must be 1–5 characters'),
];

const registerStaffValidators = [
  name(),
  rvu_email(),
  password(),
];

const loginValidators = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email format')
    .matches(/@rvu\.edu\.in$/).withMessage('Email must be an @rvu.edu.in address'),
  body('password')
    .notEmpty().withMessage('Password is required'),
];

const forgotPasswordValidators = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email format'),
];

const resetPasswordValidators = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email format'),
  password('newPassword'),
];

const issueBookValidators = [
  body('studentId')
    .trim()
    .notEmpty().withMessage('Student ID is required')
    .isMongoId().withMessage('Invalid student ID'),
  body('bookId')
    .trim()
    .notEmpty().withMessage('Book ID is required')
    .isMongoId().withMessage('Invalid book ID format'),
  body('dueDate')
    .notEmpty().withMessage('Due date is required')
    .isISO8601().withMessage('Due date must be a valid ISO 8601 date')
    .custom((val) => {
      if (new Date(val) <= new Date()) throw new Error('Due date must be in the future');
      return true;
    }),
];

const paginationValidators = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a positive integer')
    .toInt(),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100')
    .toInt(),
];

module.exports = {
  registerStudentValidators,
  registerStaffValidators,
  loginValidators,
  forgotPasswordValidators,
  resetPasswordValidators,
  issueBookValidators,
  paginationValidators,
};
