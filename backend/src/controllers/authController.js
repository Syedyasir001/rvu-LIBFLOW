'use strict';
const bcrypt        = require('bcrypt');
const Student       = require('../models/Student');
const Staff         = require('../models/Staff');
const RefreshToken  = require('../models/RefreshToken');
const { generateTokens, verifyRefreshToken } = require('../utils/jwt');
const crypto        = require('crypto');

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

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
    role,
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

// ─── Controllers ──────────────────────────────────────────────────────────────

/**
 * POST /api/auth/register/student
 */
async function registerStudent(req, res, next) {
  try {
    const { name, email, password, usn, branch, semester, section } = req.body;

    // Check for duplicate email or USN
    const [existingEmail, existingUsn] = await Promise.all([
      Student.findOne({ email }),
      Student.findOne({ usn: usn.toUpperCase() }),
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

    // Create student (password hashed by pre-save hook in model)
    const student = await Student.create({
      name, email, password,
      usn: usn.toUpperCase(),
      branch, semester: Number(semester), section: section.toUpperCase(),
    });

    // OTP disabled: return tokens directly after registration
    const payload = { id: student._id.toString(), role: 'student', email: student.email };
    const { accessToken, refreshToken: newRefreshToken } = generateTokens(payload);
    const hashedRefreshToken = hashToken(newRefreshToken);

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await RefreshToken.create({
      token: hashedRefreshToken,
      userId: student._id.toString(),
      role: 'student',
      expiresAt,
    });

    return res.status(201).json({
      success: true,
      message: 'Registered successfully',
      data: {
        accessToken,
        refreshToken: newRefreshToken,
        user: buildUserResponse(student, 'student'),
      },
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
    const { name, email, password } = req.body;

    const existingEmail = await Staff.findOne({ email });

    if (existingEmail) {
      return res.status(409).json({
        success: false,
        error: 'Conflict',
        message: 'This email is already registered',
      });
    }

    const staff = await Staff.create({
      name, email, password,
    });

    // OTP disabled: return tokens directly after registration
    const payload = { id: staff._id.toString(), role: 'staff', email: staff.email };
    const { accessToken, refreshToken: newRefreshToken } = generateTokens(payload);
    const hashedRefreshToken = hashToken(newRefreshToken);

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await RefreshToken.create({
      token: hashedRefreshToken,
      userId: staff._id.toString(),
      role: 'staff',
      expiresAt,
    });

    return res.status(201).json({
      success: true,
      message: 'Registered successfully',
      data: {
        accessToken,
        refreshToken: newRefreshToken,
        user: buildUserResponse(staff, 'staff'),
      },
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

    const { user, userType } = await findUserByEmail(email);

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials',
        message: 'Invalid email or password',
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

    // OTP disabled: return tokens directly after password check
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
    const token = req.body.refreshToken || req.body.token;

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
    const token = req.body.refreshToken || req.body.token;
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
    await findUserByEmail(email);

    return res.status(200).json({
      success: true,
      message: 'If this email is registered, password reset instructions have been sent.',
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
    const { email, newPassword } = req.body;

    const { user, userType } = await findUserByEmail(email);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'Not found',
        message: 'No user found with this email',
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
  login,
  refreshToken,
  logout,
  forgotPassword,
  resetPassword,
};
