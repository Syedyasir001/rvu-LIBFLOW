'use strict';
const bcrypt        = require('bcrypt');
const Student       = require('../models/Student');
const Staff         = require('../models/Staff');
const RefreshToken  = require('../models/RefreshToken');
const { generateTokens, verifyRefreshToken } = require('../utils/jwt');
const { sendOtp, verifyOtp }                 = require('../config/twilio');
const crypto        = require('crypto');

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Find a user (Student or Staff) by phone number across both collections. */
async function findUserByPhone(phone) {
  let user = await Student.findOne({ phone }).select('+password');
  let userType = 'student';
  if (!user) {
    user = await Staff.findOne({ phone }).select('+password');
    userType = 'staff';
  }
  return { user, userType };
}

/** Find a user (Student or Staff) by email across both collections. */
async function findUserByEmail(email) {
  let user = await Student.findOne({ email }).select('+password');
  let userType = 'student';
  if (!user) {
    user = await Staff.findOne({ email }).select('+password');
    userType = 'staff';
  }
  return { user, userType };
}

/** Build safe public user object (no password). */
function buildUserResponse(user, role) {
  const base = {
    id:    user._id,
    name:  user.name,
    email: user.email,
    phone: user.phone,
    role,
    isPhoneVerified: user.isPhoneVerified,
  };

  if (role === 'student') {
    return {
      ...base,
      usn:        user.usn,
      branch:     user.branch,
      semester:   user.semester,
      section:    user.section,
      department: user.department,
    };
  }

  return {
    ...base,
    staffId:     user.staffId,
    department:  user.department,
    designation: user.designation,
  };
}

/** Mask phone to show only last 4 digits: +91XXXXXX1234 */
function maskPhone(phone) {
  return phone.replace(/(\+91)(\d+)(\d{4})$/, '$1XXXXXX$3');
}

// ─── Controllers ──────────────────────────────────────────────────────────────

/**
 * POST /api/auth/register/student
 */
async function registerStudent(req, res, next) {
  try {
    const { name, email, password, phone, usn, branch, semester, section } = req.body;

    // Check for duplicate email or USN
    const [existingEmail, existingUsn, existingPhone] = await Promise.all([
      Student.findOne({ email }),
      Student.findOne({ usn: usn.toUpperCase() }),
      Student.findOne({ phone }),
    ]);

    if (existingEmail) {
      return res.status(409).json({
        success: false,
        error: 'Conflict',
        message: 'This email is already registered',
      });
    }
    if (existingUsn) {
      return res.status(409).json({
        success: false,
        error: 'Conflict',
        message: 'This USN is already registered',
      });
    }
    if (existingPhone) {
      return res.status(409).json({
        success: false,
        error: 'Conflict',
        message: 'This phone number is already registered',
      });
    }

    // Create student (password hashed by pre-save hook in model)
    const student = await Student.create({
      name, email, password, phone,
      usn: usn.toUpperCase(),
      branch, semester: Number(semester), section: section.toUpperCase(),
      isPhoneVerified: false,
    });

    // Trigger OTP
    await sendOtp(phone);

    return res.status(201).json({
      success: true,
      message: 'Registered successfully. An OTP has been sent to your phone for verification.',
      data: { userId: student._id },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/register/staff
 */
async function registerStaff(req, res, next) {
  try {
    const { name, email, password, phone, staffId, department, designation } = req.body;

    const [existingEmail, existingStaffId, existingPhone] = await Promise.all([
      Staff.findOne({ email }),
      Staff.findOne({ staffId: staffId.toUpperCase() }),
      Staff.findOne({ phone }),
    ]);

    if (existingEmail) {
      return res.status(409).json({
        success: false,
        error: 'Conflict',
        message: 'This email is already registered',
      });
    }
    if (existingStaffId) {
      return res.status(409).json({
        success: false,
        error: 'Conflict',
        message: 'This staff ID is already registered',
      });
    }
    if (existingPhone) {
      return res.status(409).json({
        success: false,
        error: 'Conflict',
        message: 'This phone number is already registered',
      });
    }

    const staff = await Staff.create({
      name, email, password, phone,
      staffId: staffId.toUpperCase(),
      department, designation,
      isPhoneVerified: false,
    });

    await sendOtp(phone);

    return res.status(201).json({
      success: true,
      message: 'Registered successfully. An OTP has been sent to your phone for verification.',
      data: { userId: staff._id },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/verify-phone
 */
async function verifyPhone(req, res, next) {
  try {
    const { phone, code, purpose } = req.body;

    if (purpose && !['register'].includes(purpose)) {
      return res.status(400).json({
        success: false,
        error: 'Bad Request',
        message: 'Invalid scope/purpose for this endpoint. Use specific endpoints for login or password reset.',
      });
    }

    const result = await verifyOtp(phone, code);

    if (result.status !== 'approved') {
      return res.status(400).json({
        success: false,
        error: 'Invalid or expired OTP',
        message: 'The OTP you entered is incorrect or has expired. Please try again.',
      });
    }

    // Find user by phone (Student or Staff)
    const { user, userType } = await findUserByPhone(phone);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'Not found',
        message: 'No user found with this phone number',
      });
    }

    const Model = userType === 'student' ? Student : Staff;
    await Model.findByIdAndUpdate(user._id, { isPhoneVerified: true });

    return res.status(200).json({
      success: true,
      message: 'Phone verified successfully',
      data: {},
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/resend-otp
 */
async function resendOtp(req, res, next) {
  try {
    const { phone } = req.body;
    await sendOtp(phone);

    return res.status(200).json({
      success: true,
      message: 'OTP resent successfully',
      data: {},
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/login
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const { user } = await findUserByEmail(email);

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials',
        message: 'Invalid email or password',
      });
    }

    if (!user.isPhoneVerified) {
      return res.status(403).json({
        success: false,
        error: 'Phone not verified',
        message: 'Please verify your phone before logging in.',
        data: {
          needsVerification: true,
          phone: maskPhone(user.phone),
        },
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials',
        message: 'Invalid email or password',
      });
    }

    // Send OTP for 2FA
    await sendOtp(user.phone);

    return res.status(200).json({
      success: true,
      message: 'OTP sent to your registered phone',
      data: {
        requiresOtp: true,
        phone: maskPhone(user.phone),
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/login/verify-otp
 */
async function loginVerifyOtp(req, res, next) {
  try {
    const { phone, code } = req.body;

    const result = await verifyOtp(phone, code);

    if (result.status !== 'approved') {
      return res.status(400).json({
        success: false,
        error: 'Invalid or expired OTP',
        message: 'The OTP you entered is incorrect or has expired.',
      });
    }

    const { user, userType } = await findUserByPhone(phone);

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'User not found or account is inactive',
      });
    }

    const payload = { id: user._id.toString(), role: userType, email: user.email };
    const { accessToken, refreshToken: newRefreshToken } = generateTokens(payload);
    const hashedRefreshToken = hashToken(newRefreshToken);

    // Persist refresh token with 7-day expiry
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await RefreshToken.create({
      token: hashedRefreshToken,
      userId: user._id.toString(),
      role: userType,
      expiresAt,
    });

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        accessToken,
        refreshToken: newRefreshToken,
        user: buildUserResponse(user, userType),
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/refresh-token
 */
async function refreshToken(req, res, next) {
  try {
    const { refreshToken: token } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        error: 'Bad Request',
        message: 'Refresh token is required',
      });
    }

    // Check token exists in DB (not revoked) via hashed format
    const hashedToken = hashToken(token);
    const storedToken = await RefreshToken.findOne({ token: hashedToken });
    if (!storedToken) {
      return res.status(401).json({
        success: false,
        error: 'Session expired',
        message: 'Session expired. Please log in again.',
      });
    }

    // Verify JWT signature and expiry
    let decoded;
    try {
      decoded = verifyRefreshToken(token);
    } catch {
      await RefreshToken.deleteOne({ token: hashedToken });
      return res.status(401).json({
        success: false,
        error: 'Session expired',
        message: 'Session expired. Please log in again.',
      });
    }

    const { generateTokens: genTokens } = require('../utils/jwt');
    const { accessToken } = genTokens({
      id:    decoded.id,
      role:  decoded.role,
      email: decoded.email,
    });

    return res.status(200).json({
      success: true,
      message: 'Access token refreshed',
      data: { accessToken },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/logout
 */
async function logout(req, res, next) {
  try {
    const { refreshToken: token } = req.body;
    if (token) {
      await RefreshToken.deleteOne({ token: hashToken(token) });
    }

    return res.status(200).json({
      success: true,
      message: 'Logged out successfully',
      data: {},
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/forgot-password
 */
async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;

    // Silently look up to prevent email enumeration
    const { user } = await findUserByEmail(email);
    if (user) {
      try {
        await sendOtp(user.phone);
      } catch {
        // Swallow Twilio errors — don't leak info
      }
    }

    return res.status(200).json({
      success: true,
      message: 'If this email is registered, an OTP has been sent to the linked phone number.',
      data: {},
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/reset-password
 */
async function resetPassword(req, res, next) {
  try {
    const { phone, code, newPassword } = req.body;

    const result = await verifyOtp(phone, code);
    if (result.status !== 'approved') {
      return res.status(400).json({
        success: false,
        error: 'Invalid or expired OTP',
        message: 'The OTP you entered is incorrect or has expired.',
      });
    }

    const { user, userType } = await findUserByPhone(phone);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'Not found',
        message: 'No user found with this phone number',
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    const Model = userType === 'student' ? Student : Staff;
    await Model.findByIdAndUpdate(user._id, { password: hashedPassword });

    // Invalidate all existing refresh tokens for this user
    await RefreshToken.deleteMany({ userId: user._id.toString() });

    return res.status(200).json({
      success: true,
      message: 'Password reset successfully. Please log in with your new password.',
      data: {},
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  registerStudent,
  registerStaff,
  verifyPhone,
  resendOtp,
  login,
  loginVerifyOtp,
  refreshToken,
  logout,
  forgotPassword,
  resetPassword,
};
