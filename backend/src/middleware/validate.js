'use strict';
const { validationResult } = require('express-validator');

/**
 * Middleware: collect express-validator errors and short-circuit with 422 if any.
 * Place this AFTER all validator chains on a route.
 *
 * Response format on failure:
 * {
 *   success: false,
 *   error: "Validation failed",
 *   message: "...",
 *   details: [{ field, message }]
 * }
 */
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const details = errors.array().map((err) => ({
      field: err.path || err.param,
      message: err.msg,
    }));

    return res.status(422).json({
      success: false,
      error: 'Validation failed',
      message: details[0].message,
      details,
    });
  }
  next();
}

module.exports = validate;
