const request = require('supertest');
const app = require('../../src/server');

describe('Health Endpoint', () => {
  it('should return 200 OK and status ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('status', 'ok');
    expect(res.body).toHaveProperty('timestamp');
  });

  it('should return 404 for unknown routes', async () => {
    const res = await request(app).get('/api/unknown');
    expect(res.statusCode).toEqual(404);
    expect(res.body.error).toHaveProperty('code', 'NOT_FOUND');
  });
});
