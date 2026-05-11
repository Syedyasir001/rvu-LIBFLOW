'use strict';

/**
 * Role-based access guard factory.
 * @param {...string} allowedRoles - One or more roles permitted to access the route.
 * @returns Express middleware
 *
 * Usage:
 *   router.get('/profile', verifyToken, roleGuard('student'), getProfile);
 *   router.get('/dashboard', verifyToken, roleGuard('staff'), getDashboard);
 *   router.get('/shared', verifyToken, roleGuard('student', 'staff'), sharedRoute);
 */
function roleGuard(...allowedRoles) {
  return function (req, res, next) {
    if (!req.user || !req.user.role) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'Authentication required',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      console.log(`[roleGuard] Role mismatch - Required: ${allowedRoles.join(' or ')}, Got: ${req.user.role}, Path: ${req.path}`);
      return res.status(403).json({
        success: false,
        error: 'Forbidden',
        message: `Access denied. Required role: ${allowedRoles.join(' or ')}. Your role: ${req.user.role}`,
      });
    }

    next();
  };
}

module.exports = roleGuard;
