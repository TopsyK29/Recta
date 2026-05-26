const request = require('supertest');
const app = require('../../src/server');
const jwt = require('jsonwebtoken');

describe('Auth Endpoints (Stubs)', () => {
  describe('POST /api/v1/auth/register', () => {
    it('should return 202 accepted for valid PH mobile number', async () => {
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
          phone_number: '12345',
          password: 'password123'
        });
      expect(res.statusCode).toEqual(400);
      expect(res.body.error).toHaveProperty('code', 'VALIDATION_ERROR');
      expect(res.body.error).toHaveProperty('details');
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

    it('should allow access if sec_acknowledged is true', async () => {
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
