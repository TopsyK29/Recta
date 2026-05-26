const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { validate } = require('../middleware/validate');
const { auth } = require('../middleware/auth');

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
    validate
  ],
  authController.register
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
    body('verification_token').notEmpty().withMessage('Verification token is required'),
    validate
  ],
  authController.verifyOTP
);

/**
 * @route   POST /api/v1/auth/login
 * @desc    Login with phone and password
 * @access  Public
 */
router.post(
  '/login',
  [
    body('phone_number').notEmpty().withMessage('Phone number is required'),
    body('password').notEmpty().withMessage('Password is required'),
    validate
  ],
  authController.login
);

/**
 * @route   GET /api/v1/auth/verification-status
 * @desc    Get current user's KYC verification status
 * @access  Private
 */
router.get(
  '/verification-status',
  auth,
  authController.getVerificationStatus
);

module.exports = router;
