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

const phone = () =>
  body('phone')
    .trim()
    .notEmpty().withMessage('Phone number is required')
    .matches(/^\+91[0-9]\d{9}$/).withMessage('Phone must be a valid Indian mobile in E.164 format (e.g. +919876543210)');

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
  phone(),
  body('usn')
    .trim()
    .notEmpty().withMessage('USN is required')
    .matches(/^[A-Za-z]{2}\d{2}[A-Za-z]{2}\d{3}$/).withMessage('USN format invalid (e.g. RV23CS001)'),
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
  phone(),
  body('staffId')
    .trim()
    .notEmpty().withMessage('Staff ID is required')
    .matches(/^RVU-[A-Z]+-\d{3}$/i).withMessage('Staff ID format must be RVU-XXX-000 (e.g. RVU-LIB-001)'),
  body('department')
    .trim()
    .notEmpty().withMessage('Department is required'),
  body('designation')
    .trim()
    .notEmpty().withMessage('Designation is required'),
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

const verifyPhoneValidators = [
  phone(),
  body('code')
    .trim()
    .notEmpty().withMessage('OTP code is required')
    .isLength({ min: 6, max: 6 }).withMessage('OTP must be exactly 6 digits')
    .isNumeric().withMessage('OTP must be numeric'),
  body('purpose')
    .notEmpty().withMessage('Purpose is required')
    .isIn(['login', 'register', 'password_reset']).withMessage('Invalid purpose'),
];

const resendOtpValidators = [
  phone(),
  body('purpose')
    .notEmpty().withMessage('Purpose is required')
    .isIn(['login', 'register', 'password_reset']).withMessage('Invalid purpose'),
];

const loginVerifyOtpValidators = [
  phone(),
  body('code')
    .trim()
    .notEmpty().withMessage('OTP code is required')
    .isLength({ min: 6, max: 6 }).withMessage('OTP must be exactly 6 digits')
    .isNumeric().withMessage('OTP must be numeric'),
];

const forgotPasswordValidators = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email format'),
];

const resetPasswordValidators = [
  phone(),
  body('code')
    .trim()
    .notEmpty().withMessage('OTP code is required')
    .isLength({ min: 6, max: 6 }).withMessage('OTP must be exactly 6 digits')
    .isNumeric().withMessage('OTP must be numeric'),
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
  verifyPhoneValidators,
  resendOtpValidators,
  loginVerifyOtpValidators,
  forgotPasswordValidators,
  resetPasswordValidators,
  issueBookValidators,
  paginationValidators,
};
