import request from 'supertest';
import { createApp } from '../src/app';
import { EventModel } from '../src/models/Event';
import { BookingModel } from '../src/models/Booking';
import { signToken } from '../src/utils/jwt';

jest.mock('../src/models/Event');
jest.mock('../src/models/Booking');

describe('Booking API Routes', () => {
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
    name: 'Rock Concert',
    venue: 'Arena',
    category: 'concert',
    dateTime: futureDate,
    ticketPrice: 50,
    seatsAvailable: 10,
    createdAt: new Date(),
  };

  const mockBookingDoc = {
    _id: 'book-1',
    user: 'user-1',
    event: 'evt-1',
    tickets: 2,
    totalPrice: 100,
    bookedAt: new Date(),
    status: 'confirmed',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('rejects unauthenticated POST /api/events/:id/book with 401', async () => {
    const res = await request(app)
      .post('/api/events/evt-1/book')
      .send({ tickets: 2 });
    expect(res.status).toBe(401);
  });

  it('books tickets via POST /api/events/:id/book and returns 201', async () => {
    (EventModel.findById as jest.Mock).mockResolvedValue(mockEventDoc);
    (EventModel.findOneAndUpdate as jest.Mock).mockResolvedValue({
      ...mockEventDoc,
      seatsAvailable: 8,
    });
    (BookingModel.create as jest.Mock).mockResolvedValue(mockBookingDoc);

    const res = await request(app)
      .post('/api/events/evt-1/book')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 2 });

    expect(res.status).toBe(201);
    expect(res.body.booking.tickets).toBe(2);
    expect(res.body.booking.totalPrice).toBe(100);
    expect(res.body.booking.status).toBe('confirmed');
  });

  it('returns 400 for invalid ticket count on POST /api/events/:id/book', async () => {
    const res = await request(app)
      .post('/api/events/evt-1/book')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 0 });

    expect(res.status).toBe(400);
  });

  it('returns logged-in user bookings on GET /api/bookings/me', async () => {
    (BookingModel.find as jest.Mock).mockReturnValue({
      populate: jest.fn().mockReturnValue({
        sort: jest.fn().mockResolvedValue([mockBookingDoc]),
      }),
    });

    const res = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.bookings).toHaveLength(1);
  });

  it('cancels a booking via POST /api/bookings/:id/cancel and returns 200', async () => {
    (BookingModel.findById as jest.Mock).mockResolvedValue(mockBookingDoc);
    (EventModel.findById as jest.Mock).mockResolvedValue(mockEventDoc);
    (BookingModel.findByIdAndUpdate as jest.Mock).mockResolvedValue({
      ...mockBookingDoc,
      status: 'cancelled',
    });
    (EventModel.findByIdAndUpdate as jest.Mock).mockResolvedValue({
      ...mockEventDoc,
      seatsAvailable: 12,
    });

    const res = await request(app)
      .post('/api/bookings/book-1/cancel')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.booking.status).toBe('cancelled');
  });

  it('rejects non-admin GET /api/bookings with 403 and allows admin', async () => {
    const forbiddenRes = await request(app)
      .get('/api/bookings')
      .set('Authorization', `Bearer ${userToken}`);
    expect(forbiddenRes.status).toBe(403);

    (BookingModel.find as jest.Mock).mockReturnValue({
      populate: jest.fn().mockReturnValue({
        populate: jest.fn().mockReturnValue({
          sort: jest.fn().mockResolvedValue([mockBookingDoc]),
        }),
      }),
    });

    const okRes = await request(app)
      .get('/api/bookings')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(okRes.status).toBe(200);
    expect(okRes.body.bookings).toHaveLength(1);
  });

  it('supports partial cancellation via POST /api/bookings/:id/cancel with tickets body', async () => {
    (BookingModel.findById as jest.Mock).mockResolvedValue({
      ...mockBookingDoc,
      tickets: 3,
      totalPrice: 150,
    });
    (EventModel.findById as jest.Mock).mockResolvedValue(mockEventDoc);
    (BookingModel.findByIdAndUpdate as jest.Mock).mockResolvedValue({
      ...mockBookingDoc,
      tickets: 2,
      totalPrice: 100,
      status: 'confirmed',
    });
    (EventModel.findByIdAndUpdate as jest.Mock).mockResolvedValue({
      ...mockEventDoc,
      seatsAvailable: 11,
    });

    const res = await request(app)
      .post('/api/bookings/book-1/cancel')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 1 });

    expect(res.status).toBe(200);
    expect(res.body.booking.tickets).toBe(2);
    expect(res.body.booking.totalPrice).toBe(100);
    expect(res.body.booking.status).toBe('confirmed');
  });
});
