/**
 * Consistent error response helper
 * @param {Response} res Express response object
 * @param {number} status HTTP status code
 * @param {string} code Application-specific error code
 * @param {string} message Human-readable error message
 * @param {any} details Optional error details (e.g., validation errors)
 */
const sendError = (res, status, code, message, details = null) => {
  const response = {
    error: {
      code,
      message,
    }
  };
  
  if (details) {
    response.error.details = details;
  }
  
  return res.status(status).json(response);
};

module.exports = { sendError };
