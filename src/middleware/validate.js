const { validationResult } = require('express-validator');
const { sendError } = require('../utils/errors');

/**
 * Middleware to handle express-validator errors
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(
      res, 
      400, 
      'VALIDATION_ERROR', 
      'Invalid request parameters', 
      errors.array()
    );
  }
  next();
};

module.exports = { validate };
