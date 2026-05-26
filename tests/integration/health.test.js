const request = require('supertest');
const app = require('../../src/server');

describe('Health Endpoint', () => {
  it('should return 200 OK and status ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('status', 'ok');
  });

  it('should return 404 for unknown routes in consistent format', async () => {
    const res = await request(app).get('/api/v1/unknown-route');
    expect(res.statusCode).toEqual(404);
    expect(res.body).toHaveProperty('error');
    expect(res.body.error).toHaveProperty('code', 'NOT_FOUND');
  });
});
