const express = require('express');
const router = express.Router();
const { body } = require('express-validator');

// TODO: Import auth controller once implemented

/**
 * @route   POST /api/v1/auth/register
 * @desc    Register a new user with phone number
 * @access  Public
 */
router.post(
  '/register',
  [
    body('phone_number').isMobilePhone('en-PH').withMessage('Please provide a valid Philippine mobile number'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
  ],
  (req, res) => {
    // Stub for registration
    res.status(202).json({
      message: 'OTP sent to your mobile number',
      verification_token: 'stub-token'
    });
  }
);

/**
 * @route   POST /api/v1/auth/verify-otp
 * @desc    Verify OTP and activate account
 * @access  Public
 */
router.post(
  '/verify-otp',
  [
    body('otp').isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits'),
    body('verification_token').notEmpty(),
  ],
  (req, res) => {
    // Stub for OTP verification
    res.status(200).json({
      message: 'Account activated successfully',
      token: 'stub-jwt-token',
      user: {
        phone_number: '09123456789',
        status: 'active',
        sec_acknowledged: false
      }
    });
  }
);

/**
 * @route   POST /api/v1/auth/login
 * @desc    Login with phone and password
 * @access  Public
 */
router.post(
  '/login',
  [
    body('phone_number').notEmpty(),
    body('password').notEmpty(),
  ],
  (req, res) => {
    // Stub for login
    res.status(200).json({
      token: 'stub-jwt-token',
      user: {
        phone_number: '09123456789',
        status: 'active',
        sec_acknowledged: false
      }
    });
  }
);

module.exports = router;
