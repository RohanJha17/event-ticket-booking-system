import request from 'supertest';
import { createApp } from '../src/app';

describe('Health Check Endpoint', () => {
  it('GET /api/health returns 200 ok', async () => {
    const app = createApp();
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      status: 'ok',
      message: 'API is running',
    });
  });
});
