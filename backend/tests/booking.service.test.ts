import { BookingService } from '../src/services/BookingService';
import {
  BookingRecord,
  IBookingRepository,
} from '../src/repositories/IBookingRepository';
import {
  EventRecord,
  IEventRepository,
} from '../src/repositories/IEventRepository';

describe('BookingService (Unit)', () => {
  let mockBookingRepo: jest.Mocked<IBookingRepository>;
  let mockEventRepo: jest.Mocked<IEventRepository>;
  let bookingService: BookingService;

  const futureDate = new Date(Date.now() + 86400000);
  const pastDate = new Date(Date.now() - 86400000);

  const sampleEvent: EventRecord = {
    id: 'evt-1',
    eventCode: 'CONC-01',
    name: 'Rock Concert',
    venue: 'Arena',
    category: 'concert',
    dateTime: futureDate,
    ticketPrice: 50,
    seatsAvailable: 10,
    createdAt: new Date(),
  };

  const sampleBooking: BookingRecord = {
    id: 'book-1',
    userId: 'user-1',
    eventId: 'evt-1',
    tickets: 2,
    totalPrice: 100,
    bookedAt: new Date(),
    status: 'confirmed',
  };

  beforeEach(() => {
    mockBookingRepo = {
      create: jest.fn(),
      findById: jest.fn(),
      findByUserId: jest.fn(),
      findAll: jest.fn(),
      updateTicketsAndPrice: jest.fn(),
      markCancelled: jest.fn(),
    };
    mockEventRepo = {
      findById: jest.fn(),
      findByEventCode: jest.fn(),
      findUpcoming: jest.fn(),
      search: jest.fn(),
      create: jest.fn(),
      updateById: jest.fn(),
      deleteById: jest.fn(),
      incrementSeats: jest.fn(),
      decrementSeatsIfAvailable: jest.fn(),
    };
    bookingService = new BookingService(mockBookingRepo, mockEventRepo);
  });

  describe('bookTickets', () => {
    it('books tickets, calculates totalPrice, and decrements seats', async () => {
      mockEventRepo.findById.mockResolvedValue(sampleEvent);
      mockEventRepo.decrementSeatsIfAvailable.mockResolvedValue({
        ...sampleEvent,
        seatsAvailable: 8,
      });
      mockBookingRepo.create.mockResolvedValue(sampleBooking);

      const result = await bookingService.bookTickets('user-1', 'evt-1', 2);

      expect(mockEventRepo.decrementSeatsIfAvailable).toHaveBeenCalledWith(
        'evt-1',
        2
      );
      expect(mockBookingRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: 'user-1',
          eventId: 'evt-1',
          tickets: 2,
          totalPrice: 100,
          status: 'confirmed',
        })
      );
      expect(result.status).toBe('confirmed');
      expect(result.totalPrice).toBe(100);
    });

    it('rejects non-integer or < 1 ticket counts without changing seats', async () => {
      await expect(
        bookingService.bookTickets('user-1', 'evt-1', 0)
      ).rejects.toMatchObject({ statusCode: 400 });
      await expect(
        bookingService.bookTickets('user-1', 'evt-1', -2)
      ).rejects.toMatchObject({ statusCode: 400 });
      await expect(
        bookingService.bookTickets('user-1', 'evt-1', 1.5)
      ).rejects.toMatchObject({ statusCode: 400 });

      expect(mockEventRepo.decrementSeatsIfAvailable).not.toHaveBeenCalled();
    });

    it('rejects booking for a past event', async () => {
      mockEventRepo.findById.mockResolvedValue({
        ...sampleEvent,
        dateTime: pastDate,
      });

      await expect(
        bookingService.bookTickets('user-1', 'evt-1', 2)
      ).rejects.toMatchObject({ statusCode: 400 });
      expect(mockEventRepo.decrementSeatsIfAvailable).not.toHaveBeenCalled();
    });

    it('rejects booking when requested tickets exceed seatsAvailable', async () => {
      mockEventRepo.findById.mockResolvedValue({
        ...sampleEvent,
        seatsAvailable: 1,
      });

      await expect(
        bookingService.bookTickets('user-1', 'evt-1', 5)
      ).rejects.toMatchObject({ statusCode: 400 });
      expect(mockEventRepo.decrementSeatsIfAvailable).not.toHaveBeenCalled();
    });

    it('throws 404 when event does not exist', async () => {
      mockEventRepo.findById.mockResolvedValue(null);

      await expect(
        bookingService.bookTickets('user-1', 'missing', 1)
      ).rejects.toMatchObject({ statusCode: 404 });
    });
  });

  describe('getMyBookings', () => {
    it('returns bookings belonging to the user', async () => {
      mockBookingRepo.findByUserId.mockResolvedValue([sampleBooking]);

      const result = await bookingService.getMyBookings('user-1');

      expect(mockBookingRepo.findByUserId).toHaveBeenCalledWith('user-1');
      expect(result).toHaveLength(1);
    });
  });

  describe('cancelBooking', () => {
    it('cancels a confirmed booking and returns seats to event', async () => {
      mockBookingRepo.findById.mockResolvedValue(sampleBooking);
      mockEventRepo.findById.mockResolvedValue(sampleEvent);
      mockBookingRepo.markCancelled.mockResolvedValue({
        ...sampleBooking,
        status: 'cancelled',
      });
      mockEventRepo.incrementSeats.mockResolvedValue({
        ...sampleEvent,
        seatsAvailable: 12,
      });

      const result = await bookingService.cancelBooking('user-1', 'book-1');

      expect(mockBookingRepo.markCancelled).toHaveBeenCalledWith('book-1');
      expect(mockEventRepo.incrementSeats).toHaveBeenCalledWith('evt-1', 2);
      expect(result.status).toBe('cancelled');
    });

    it('throws 403 if another user tries to cancel the booking', async () => {
      mockBookingRepo.findById.mockResolvedValue(sampleBooking);

      await expect(
        bookingService.cancelBooking('other-user', 'book-1')
      ).rejects.toMatchObject({ statusCode: 403 });
    });

    it('throws 400 if booking is already cancelled (cannot cancel twice)', async () => {
      mockBookingRepo.findById.mockResolvedValue({
        ...sampleBooking,
        status: 'cancelled',
      });

      await expect(
        bookingService.cancelBooking('user-1', 'book-1')
      ).rejects.toMatchObject({ statusCode: 400 });
    });

    it('throws 400 if event has already started', async () => {
      mockBookingRepo.findById.mockResolvedValue(sampleBooking);
      mockEventRepo.findById.mockResolvedValue({
        ...sampleEvent,
        dateTime: pastDate,
      });

      await expect(
        bookingService.cancelBooking('user-1', 'book-1')
      ).rejects.toMatchObject({ statusCode: 400 });
    });

    it('supports partial cancellation when ticketsToCancel < booking.tickets', async () => {
      const threeTicketBooking: BookingRecord = {
        ...sampleBooking,
        tickets: 3,
        totalPrice: 150,
      };
      mockBookingRepo.findById.mockResolvedValue(threeTicketBooking);
      mockEventRepo.findById.mockResolvedValue(sampleEvent);
      mockBookingRepo.updateTicketsAndPrice.mockResolvedValue({
        ...threeTicketBooking,
        tickets: 2,
        totalPrice: 100,
      });
      mockEventRepo.incrementSeats.mockResolvedValue({
        ...sampleEvent,
        seatsAvailable: 11,
      });

      const result = await bookingService.cancelBooking('user-1', 'book-1', 1);

      expect(mockBookingRepo.updateTicketsAndPrice).toHaveBeenCalledWith(
        'book-1',
        2,
        100
      );
      expect(mockEventRepo.incrementSeats).toHaveBeenCalledWith('evt-1', 1);
      expect(result.status).toBe('confirmed');
      expect(result.tickets).toBe(2);
    });

    it('throws 400 if ticketsToCancel exceeds booked tickets or is < 1', async () => {
      mockBookingRepo.findById.mockResolvedValue(sampleBooking);
      mockEventRepo.findById.mockResolvedValue(sampleEvent);

      await expect(
        bookingService.cancelBooking('user-1', 'book-1', 5)
      ).rejects.toMatchObject({ statusCode: 400 });
      await expect(
        bookingService.cancelBooking('user-1', 'book-1', 0)
      ).rejects.toMatchObject({ statusCode: 400 });
    });
  });
});
