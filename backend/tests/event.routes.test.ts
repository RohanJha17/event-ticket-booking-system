import request from 'supertest';
import { createApp } from '../src/app';
import { EventModel } from '../src/models/Event';
import { signToken } from '../src/utils/jwt';

jest.mock('../src/models/Event');

describe('Event API Routes', () => {
  const app = createApp();
  const userToken = signToken({
    userId: 'user-1',
    email: 'user@example.com',
    role: 'user',
  });
  const adminToken = signToken({
    userId: 'admin-1',
    email: 'admin@example.com',
    role: 'admin',
  });

  const futureDate = new Date(Date.now() + 86400000);
  const mockEventDoc = {
    _id: 'evt-1',
    eventCode: 'CONC-01',
    name: 'Rock Night',
    venue: 'City Arena',
    category: 'concert',
    dateTime: futureDate,
    ticketPrice: 75,
    seatsAvailable: 100,
    createdAt: new Date(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('rejects unauthenticated access to GET /api/events with 401', async () => {
    const res = await request(app).get('/api/events');
    expect(res.status).toBe(401);
  });

  it('rejects non-admin POST /api/events with 403', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        eventCode: 'CONC-01',
        name: 'Rock Night',
        venue: 'City Arena',
        category: 'concert',
        dateTime: futureDate.toISOString(),
        ticketPrice: 75,
        seatsAvailable: 100,
      });

    expect(res.status).toBe(403);
  });

  it('allows admin POST /api/events and returns 201', async () => {
    (EventModel.findOne as jest.Mock).mockResolvedValue(null);
    (EventModel.create as jest.Mock).mockResolvedValue(mockEventDoc);

    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'CONC-01',
        name: 'Rock Night',
        venue: 'City Arena',
        category: 'concert',
        dateTime: futureDate.toISOString(),
        ticketPrice: 75,
        seatsAvailable: 100,
      });

    expect(res.status).toBe(201);
    expect(res.body.event.eventCode).toBe('CONC-01');
  });

  it('returns upcoming events on GET /api/events for authenticated users', async () => {
    (EventModel.find as jest.Mock).mockReturnValue({
      sort: jest.fn().mockResolvedValue([mockEventDoc]),
    });

    const res = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.events).toHaveLength(1);
  });

  it('searches events on GET /api/events/search', async () => {
    (EventModel.find as jest.Mock).mockReturnValue({
      sort: jest.fn().mockResolvedValue([mockEventDoc]),
    });

    const res = await request(app)
      .get('/api/events/search?category=concert&minPrice=50')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.events).toHaveLength(1);
  });

  it('rejects non-admin POST /api/events/:id/add-seats with 403', async () => {
    const res = await request(app)
      .post('/api/events/evt-1/add-seats')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ seats: 50 });

    expect(res.status).toBe(403);
  });

  it('allows admin POST /api/events/:id/add-seats and returns 200', async () => {
    (EventModel.findByIdAndUpdate as jest.Mock).mockResolvedValue({
      ...mockEventDoc,
      seatsAvailable: 150,
    });

    const res = await request(app)
      .post('/api/events/evt-1/add-seats')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 50 });

    expect(res.status).toBe(200);
    expect(res.body.event.seatsAvailable).toBe(150);
  });
});
