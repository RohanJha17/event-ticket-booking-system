import {
  BookingRecord,
  IBookingRepository,
} from '../repositories/IBookingRepository';
import { IEventRepository } from '../repositories/IEventRepository';
import { AppError } from '../utils/AppError';

export class BookingService {
  constructor(
    private readonly bookingRepository: IBookingRepository,
    private readonly eventRepository: IEventRepository
  ) {}

  async bookTickets(
    userId: string,
    eventId: string,
    tickets: number
  ): Promise<BookingRecord> {
    if (!Number.isInteger(tickets) || tickets < 1) {
      throw new AppError(
        'Number of tickets must be a whole number of at least 1',
        400
      );
    }

    const event = await this.eventRepository.findById(eventId);
    if (!event) {
      throw new AppError('Event not found', 404);
    }

    if (new Date(event.dateTime).getTime() <= Date.now()) {
      throw new AppError('Cannot book tickets for a past event', 400);
    }

    if (tickets > event.seatsAvailable) {
      throw new AppError(
        `Only ${event.seatsAvailable} seat(s) available for this event`,
        400
      );
    }

    const updatedEvent = await this.eventRepository.decrementSeatsIfAvailable(
      eventId,
      tickets
    );
    if (!updatedEvent) {
      throw new AppError('Not enough seats available for this event', 400);
    }

    const totalPrice = event.ticketPrice * tickets;

    return this.bookingRepository.create({
      userId,
      eventId,
      tickets,
      totalPrice,
      bookedAt: new Date(),
      status: 'confirmed',
    });
  }

  async getMyBookings(userId: string): Promise<BookingRecord[]> {
    return this.bookingRepository.findByUserId(userId);
  }

  async getAllBookings(): Promise<BookingRecord[]> {
    return this.bookingRepository.findAll();
  }

  async cancelBooking(
    userId: string,
    bookingId: string,
    ticketsToCancel?: number
  ): Promise<BookingRecord> {
    const booking = await this.bookingRepository.findById(bookingId);
    if (!booking) {
      throw new AppError('Booking not found', 404);
    }

    if (booking.userId !== userId) {
      throw new AppError('You are not authorized to cancel this booking', 403);
    }

    if (booking.status === 'cancelled') {
      throw new AppError('Booking is already cancelled', 400);
    }

    const cancelCount =
      ticketsToCancel === undefined ? booking.tickets : ticketsToCancel;

    if (
      !Number.isInteger(cancelCount) ||
      cancelCount < 1 ||
      cancelCount > booking.tickets
    ) {
      throw new AppError(
        `Tickets to cancel must be a whole number between 1 and ${booking.tickets}`,
        400
      );
    }

    const event = await this.eventRepository.findById(booking.eventId);
    if (!event) {
      throw new AppError('Associated event not found', 404);
    }

    if (new Date(event.dateTime).getTime() <= Date.now()) {
      throw new AppError(
        'Cannot cancel booking after the event has started',
        400
      );
    }

    if (cancelCount < booking.tickets) {
      const remainingTickets = booking.tickets - cancelCount;
      const unitPrice = booking.totalPrice / booking.tickets;
      const updatedTotalPrice = Math.round(unitPrice * remainingTickets * 100) / 100;

      const updated = await this.bookingRepository.updateTicketsAndPrice(
        bookingId,
        remainingTickets,
        updatedTotalPrice
      );
      if (!updated) {
        throw new AppError('Booking not found', 404);
      }

      await this.eventRepository.incrementSeats(booking.eventId, cancelCount);
      return updated;
    }

    const cancelled = await this.bookingRepository.markCancelled(bookingId);
    if (!cancelled) {
      throw new AppError('Booking not found', 404);
    }

    await this.eventRepository.incrementSeats(
      booking.eventId,
      booking.tickets
    );

    return cancelled;
  }
}
