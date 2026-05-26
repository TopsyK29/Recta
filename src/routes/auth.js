const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../middleware/validate');
const { auth, secGated } = require('../middleware/auth');

/**
 * @route   POST /api/v1/auth/register
 * @desc    Register a new user with phone number
 * @access  Public
 */
router.post(
  '/register',
  [
    body('phone_number')
      .isMobilePhone('en-PH')
      .withMessage('Please provide a valid Philippine mobile number'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters long'),
    validate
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
    body('otp')
      .isLength({ min: 6, max: 6 })
      .withMessage('OTP must be 6 digits'),
    body('verification_token')
      .notEmpty()
      .withMessage('Verification token is required'),
    validate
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
    body('phone_number')
      .notEmpty()
      .withMessage('Phone number is required'),
    body('password')
      .notEmpty()
      .withMessage('Password is required'),
    validate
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

/**
 * @route   GET /api/v1/auth/verification-status
 * @desc    Get current user's KYC verification status
 * @access  Private
 */
router.get(
  '/verification-status',
  auth,
  (req, res) => {
    res.status(200).json({
      status: 'pending',
      details: 'ID verification is in progress'
    });
  }
);

/**
 * @route   GET /api/v1/auth/protected-sample
 * @desc    Sample SEC-gated route
 * @access  Private (SEC-gated)
 */
router.get(
  '/protected-sample',
  auth,
  secGated,
  (req, res) => {
    res.status(200).json({
      message: 'You have access to this SEC-gated resource',
      user: req.user
    });
  }
);

module.exports = router;
