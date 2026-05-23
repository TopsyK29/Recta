const request = require('supertest');
const app = require('../src/server'); // Note: changed from server.js to src/server.js

describe('Smoke Test', () => {
  it('should return 200 for health check', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('status', 'ok');
  });
});
