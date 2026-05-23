const request = require('supertest');
const app = require('../../src/server');
const jwt = require('jsonwebtoken');

describe('Auth Endpoints Stub Contracts', () => {
  describe('POST /api/v1/auth/register', () => {
    it('should return 202 accepted for valid input', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          phone_number: '09123456789',
          password: 'password123'
        });
      expect(res.statusCode).toEqual(202);
      expect(res.body).toHaveProperty('verification_token');
    });

    it('should return 400 for invalid phone number', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          phone_number: '123',
          password: 'password123'
        });
      expect(res.statusCode).toEqual(400);
      expect(res.body.error.code).toEqual('VALIDATION_ERROR');
    });
  });

  describe('GET /api/v1/auth/verification-status', () => {
    it('should return 401 if no token provided', async () => {
      const res = await request(app).get('/api/v1/auth/verification-status');
      expect(res.statusCode).toEqual(401);
    });

    it('should return 200 if valid token provided', async () => {
      const token = jwt.sign({ user: { id: 'test-user' } }, process.env.JWT_SECRET || 'secret');
      const res = await request(app)
        .get('/api/v1/auth/verification-status')
        .set('Authorization', `Bearer ${token}`);
      expect(res.statusCode).toEqual(200);
      expect(res.body).toHaveProperty('status');
    });
  });

  describe('SEC Gating Middleware', () => {
    it('should return 403 if sec_acknowledged is false', async () => {
      const token = jwt.sign(
        { user: { id: 'test-user', sec_acknowledged: false } }, 
        process.env.JWT_SECRET || 'secret'
      );
      const res = await request(app)
        .get('/api/v1/auth/protected-sample')
        .set('Authorization', `Bearer ${token}`);
      
      expect(res.statusCode).toEqual(403);
      expect(res.body.error.code).toEqual('SEC_ACKNOWLEDGMENT_REQUIRED');
    });

    it('should return 200 if sec_acknowledged is true', async () => {
      const token = jwt.sign(
        { user: { id: 'test-user', sec_acknowledged: true } }, 
        process.env.JWT_SECRET || 'secret'
      );
      const res = await request(app)
        .get('/api/v1/auth/protected-sample')
        .set('Authorization', `Bearer ${token}`);
      
      expect(res.statusCode).toEqual(200);
      expect(res.body).toHaveProperty('message');
    });
  });
});
