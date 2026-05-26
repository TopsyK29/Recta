const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cryptoRandomString = require('crypto-random-string');
const db = require('../config/database');
const redis = require('../config/redis');
const { sendSMS } = require('../services/sms');
const { sendError } = require('../utils/errors');

const OTP_EXPIRY = 300; // 5 minutes
const VERIFICATION_TOKEN_EXPIRY = 600; // 10 minutes

/**
 * Register a new user
 */
const register = async (req, res) => {
  const { phone_number, password } = req.body;

  try {
    // Check if user already exists
    const userRes = await db.query('SELECT * FROM users WHERE phone_number = $1', [phone_number]);
    if (userRes.rows.length > 0) {
      const user = userRes.rows[0];
      if (user.status === 'active') {
        return sendError(res, 409, 'USER_ALREADY_EXISTS', 'A user with this phone number is already registered');
      }
      // If pending, we allow re-registration (sending new OTP)
    }

    // Generate 6-digit OTP
    const otp = cryptoRandomString({ length: 6, type: 'distinguishable' });
    const verificationToken = cryptoRandomString({ length: 32, type: 'alphanumeric' });

    // Store OTP and phone mapping in Redis
    await redis.set(`otp:${verificationToken}`, otp, 'EX', OTP_EXPIRY);
    await redis.set(`phone:${verificationToken}`, phone_number, 'EX', VERIFICATION_TOKEN_EXPIRY);
    
    // Store password hash temporarily if user doesn't exist yet, 
    // or just handle it during verify-otp. 
    // To keep it simple and secure, we'll store the hash in Redis too.
    const passwordHash = await bcrypt.hash(password, 10);
    await redis.set(`password:${verificationToken}`, passwordHash, 'EX', VERIFICATION_TOKEN_EXPIRY);

    // Send SMS
    await sendSMS(phone_number, `Your Paluwagan Connect verification code is: ${otp}`);

    res.status(202).json({
      message: 'OTP sent to your mobile number',
      verification_token: verificationToken
    });
  } catch (error) {
    console.error('Registration error:', error);
    sendError(res, 500, 'SERVER_ERROR', 'An error occurred during registration');
  }
};

/**
 * Verify OTP and activate account
 */
const verifyOTP = async (req, res) => {
  const { otp, verification_token } = req.body;

  try {
    const storedOtp = await redis.get(`otp:${verification_token}`);
    if (!storedOtp) {
      return sendError(res, 410, 'OTP_EXPIRED', 'Verification code has expired');
    }

    if (storedOtp !== otp) {
      return sendError(res, 401, 'INVALID_OTP', 'The verification code provided is incorrect');
    }

    const phone_number = await redis.get(`phone:${verification_token}`);
    const password_hash = await redis.get(`password:${verification_token}`);

    // Create or update user
    let user;
    const existingUser = await db.query('SELECT * FROM users WHERE phone_number = $1', [phone_number]);
    
    if (existingUser.rows.length > 0) {
      const updateRes = await db.query(
        'UPDATE users SET status = $1, password_hash = $2, updated_at = CURRENT_TIMESTAMP WHERE phone_number = $3 RETURNING *',
        ['active', password_hash, phone_number]
      );
      user = updateRes.rows[0];
    } else {
      const insertRes = await db.query(
        'INSERT INTO users (phone_number, password_hash, status) VALUES ($1, $2, $3) RETURNING *',
        [phone_number, password_hash, 'active']
      );
      user = insertRes.rows[0];
    }

    // Cleanup Redis
    await redis.del(`otp:${verification_token}`);
    await redis.del(`phone:${verification_token}`);
    await redis.del(`password:${verification_token}`);

    // Generate JWT
    const token = jwt.sign(
      { id: user.id, phone_number: user.phone_number },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.status(200).json({
      message: 'Account activated successfully',
      token,
      user: {
        id: user.id,
        phone_number: user.phone_number,
        status: user.status,
        sec_acknowledged: user.sec_acknowledged
      }
    });
  } catch (error) {
    console.error('OTP verification error:', error);
    sendError(res, 500, 'SERVER_ERROR', 'An error occurred during verification');
  }
};

/**
 * Login user
 */
const login = async (req, res) => {
  const { phone_number, password } = req.body;

  try {
    const userRes = await db.query('SELECT * FROM users WHERE phone_number = $1', [phone_number]);
    if (userRes.rows.length === 0) {
      return sendError(res, 401, 'INVALID_CREDENTIALS', 'Invalid phone number or password');
    }

    const user = userRes.rows[0];
    if (user.status !== 'active') {
      return sendError(res, 403, 'ACCOUNT_NOT_ACTIVE', 'Your account is not active. Please verify your phone number.');
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return sendError(res, 401, 'INVALID_CREDENTIALS', 'Invalid phone number or password');
    }

    const token = jwt.sign(
      { id: user.id, phone_number: user.phone_number },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.status(200).json({
      token,
      user: {
        id: user.id,
        phone_number: user.phone_number,
        status: user.status,
        sec_acknowledged: user.sec_acknowledged
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    sendError(res, 500, 'SERVER_ERROR', 'An error occurred during login');
  }
};

/**
 * Get verification status
 */
const getVerificationStatus = async (req, res) => {
  try {
    const verificationRes = await db.query(
      'SELECT status, rejection_reason, verified_at FROM id_verifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1',
      [req.user.id]
    );

    if (verificationRes.rows.length === 0) {
      return res.status(200).json({
        status: 'unverified',
        details: 'No ID verification submitted yet'
      });
    }

    res.status(200).json(verificationRes.rows[0]);
  } catch (error) {
    console.error('Verification status error:', error);
    sendError(res, 500, 'SERVER_ERROR', 'An error occurred fetching verification status');
  }
};

module.exports = {
  register,
  verifyOTP,
  login,
  getVerificationStatus
};
