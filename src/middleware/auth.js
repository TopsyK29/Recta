const jwt = require('jsonwebtoken');

/**
 * JWT Authentication Middleware
 */
const auth = (req, res, next) => {
  // Get token from header
  const token = req.header('Authorization')?.replace('Bearer ', '');

  // Check if no token
  if (!token) {
    return res.status(401).json({
      error: { code: 'UNAUTHORIZED', message: 'No token, authorization denied' }
    });
  }

  try {
    // Verify token
    // For now, using a stub secret. In production, use RS256 as per tech plan.
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    req.user = decoded.user;
    next();
  } catch (err) {
    res.status(401).json({
      error: { code: 'INVALID_TOKEN', message: 'Token is not valid' }
    });
  }
};

/**
 * SEC Acknowledgment Gating Middleware
 */
const secGated = (req, res, next) => {
  if (!req.user.sec_acknowledged) {
    return res.status(403).json({
      error: {
        code: 'SEC_ACKNOWLEDGMENT_REQUIRED',
        message: 'You must acknowledge the SEC warning before proceeding'
      }
    });
  }
  next();
};

module.exports = { auth, secGated };
