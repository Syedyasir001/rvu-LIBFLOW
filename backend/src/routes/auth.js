'use strict';
const express  = require('express');
const router   = express.Router();
const ctrl     = require('../controllers/authController');
const validate = require('../middleware/validate');
const verifyToken = require('../middleware/auth');
const rateLimit = require('express-rate-limit');

// Hybrid Rate Limiter: Keys off email if provided, fallbacks to IP but prevents wholesale NAT blocking.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 10, // 10 attempts per identifier
  keyGenerator: (req) => {
    if (req.body.email) return req.body.email.toLowerCase();
    return req.ip; // Fallback
  },
  message: { success: false, error: 'Too many requests', message: 'Too many request attempts. Please try again later.' }
});
const {
  registerStudentValidators,
  registerStaffValidators,
  loginValidators,
  forgotPasswordValidators,
  resetPasswordValidators,
} = require('../utils/validators');

// POST /api/auth/register/student
router.post(
  '/register/student',
  authLimiter,
  registerStudentValidators,
  validate,
  ctrl.registerStudent
);

// POST /api/auth/register/staff
router.post(
  '/register/staff',
  authLimiter,
  registerStaffValidators,
  validate,
  ctrl.registerStaff
);

// POST /api/auth/login
router.post(
  '/login',
  authLimiter,
  loginValidators,
  validate,
  ctrl.login
);

// POST /api/auth/refresh-token
router.post('/refresh-token', authLimiter, [
  (req, res, next) => {
    const refreshToken = req.body.refreshToken || req.body.token;
    if (!refreshToken || typeof refreshToken !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Bad Request',
        message: 'Refresh token is required and must be a string',
      });
    }
    req.body.refreshToken = refreshToken;
    next();
  }
], ctrl.refreshToken);

// POST /api/auth/logout  (protected)
router.post('/logout', verifyToken, ctrl.logout);

// POST /api/auth/forgot-password
router.post(
  '/forgot-password',
  authLimiter,
  forgotPasswordValidators,
  validate,
  ctrl.forgotPassword
);

// POST /api/auth/reset-password
router.post(
  '/reset-password',
  authLimiter,
  resetPasswordValidators,
  validate,
  ctrl.resetPassword
);

module.exports = router;
