import { BookingStatus } from '../models/Booking';

export interface PopulatedEventSummary {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: Date;
  ticketPrice: number;
}

export interface PopulatedUserSummary {
  id: string;
  name: string;
  email: string;
}

export interface BookingRecord {
  id: string;
  userId: string;
  user?: PopulatedUserSummary;
  eventId: string;
  event?: PopulatedEventSummary;
  tickets: number;
  totalPrice: number;
  bookedAt: Date;
  status: BookingStatus;
}

export interface CreateBookingInput {
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: number;
  bookedAt: Date;
  status: BookingStatus;
}

export interface IBookingRepository {
  create(data: CreateBookingInput): Promise<BookingRecord>;
  findById(id: string): Promise<BookingRecord | null>;
  findByUserId(userId: string): Promise<BookingRecord[]>;
  findAll(): Promise<BookingRecord[]>;
  updateTicketsAndPrice(
    id: string,
    tickets: number,
    totalPrice: number
  ): Promise<BookingRecord | null>;
  markCancelled(id: string): Promise<BookingRecord | null>;
}
