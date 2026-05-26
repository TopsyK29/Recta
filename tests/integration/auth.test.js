const request = require('supertest');
const app = require('../../src/server');
const db = require('../../src/config/database');
const redis = require('../../src/config/redis');
const { sendSMS } = require('../../src/services/sms');

// Mock Redis
jest.mock('../../src/config/redis', () => {
  const ioredisMock = require('ioredis-mock');
  return new ioredisMock();
});

// Mock SMS service
jest.mock('../../src/services/sms', () => ({
  sendSMS: jest.fn().mockResolvedValue({ status: 'success' }),
}));

// Mock database
jest.mock('../../src/config/database', () => ({
  query: jest.fn(),
}));

describe('Auth Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/v1/auth/register', () => {
    it('should return 202 and verification_token on successful registration', async () => {
      db.query.mockResolvedValue({ rows: [] });

      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          phone_number: '09171234567',
          password: 'password123',
        });

      expect(res.statusCode).toEqual(202);
      expect(res.body).toHaveProperty('verification_token');
      expect(sendSMS).toHaveBeenCalled();
    });

    it('should return 409 if user is already active', async () => {
      db.query.mockResolvedValue({
        rows: [{ phone_number: '09171234567', status: 'active' }],
      });

      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          phone_number: '09171234567',
          password: 'password123',
        });

      expect(res.statusCode).toEqual(409);
      expect(res.body.error.code).toEqual('USER_ALREADY_EXISTS');
    });
  });

  describe('POST /api/v1/auth/verify-otp', () => {
    it('should return 200 and JWT on valid OTP', async () => {
      const verificationToken = 'test-token';
      const otp = '123456';
      const phoneNumber = '09171234567';

      await redis.set(`otp:${verificationToken}`, otp);
      await redis.set(`phone:${verificationToken}`, phoneNumber);
      await redis.set(`password:${verificationToken}`, 'hashed-password');

      db.query.mockResolvedValueOnce({ rows: [] }); // Check if exists
      db.query.mockResolvedValueOnce({
        rows: [{ id: 'user-id', phone_number: phoneNumber, status: 'active', sec_acknowledged: false }],
      }); // Insert/Update result

      const res = await request(app)
        .post('/api/v1/auth/verify-otp')
        .send({
          verification_token: verificationToken,
          otp: otp,
        });

      expect(res.statusCode).toEqual(200);
      expect(res.body).toHaveProperty('token');
      expect(res.body.user.phone_number).toEqual(phoneNumber);
    });

    it('should return 401 on invalid OTP', async () => {
      const verificationToken = 'test-token';
      await redis.set(`otp:${verificationToken}`, '123456');

      const res = await request(app)
        .post('/api/v1/auth/verify-otp')
        .send({
          verification_token: verificationToken,
          otp: '000000',
        });

      expect(res.statusCode).toEqual(401);
      expect(res.body.error.code).toEqual('INVALID_OTP');
    });
  });
});
