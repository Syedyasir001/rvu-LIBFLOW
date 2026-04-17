'use strict';
const { verifyAccessToken } = require('../utils/jwt');

/**
 * Middleware: extract and verify JWT Bearer token from Authorization header.
 * Attaches decoded payload to req.user: { id, role, email }
 */
function verifyToken(req, res, next) {
  try {
    const authHeader = req.headers['authorization'] || req.headers['Authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'Missing or malformed Authorization header',
      });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'Token not provided',
      });
    }

    const decoded = verifyAccessToken(token);
    req.user = { id: decoded.id, role: decoded.role, email: decoded.email };
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'Access token has expired. Please refresh your session.',
      });
    }
    return res.status(401).json({
      success: false,
      error: 'Unauthorized',
      message: 'Invalid access token',
    });
  }
}

module.exports = verifyToken;
