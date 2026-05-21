const request = require('supertest');
const app = require('../server');

describe('Smoke Test', () => {
  it('should return 200 for health check', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('status', 'ok');
  });

  it('should return 200 for root path', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toEqual(200);
  });
});
