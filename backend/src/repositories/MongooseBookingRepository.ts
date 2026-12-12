import { BookingModel, IBookingDocument } from '../models/Booking';
import {
  BookingRecord,
  CreateBookingInput,
  IBookingRepository,
  PopulatedEventSummary,
  PopulatedUserSummary,
} from './IBookingRepository';

interface PopulatedEventDoc {
  _id: unknown;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: Date;
  ticketPrice: number;
}

interface PopulatedUserDoc {
  _id: unknown;
  name: string;
  email: string;
}

function isPopulatedEvent(value: unknown): value is PopulatedEventDoc {
  return (
    typeof value === 'object' &&
    value !== null &&
    'eventCode' in value &&
    'name' in value
  );
}

function isPopulatedUser(value: unknown): value is PopulatedUserDoc {
  return (
    typeof value === 'object' &&
    value !== null &&
    'email' in value &&
    'name' in value
  );
}

function toBookingRecord(doc: IBookingDocument): BookingRecord {
  const rawEvent = doc.event as unknown;
  let eventId = String(rawEvent);
  let eventSummary: PopulatedEventSummary | undefined;

  if (isPopulatedEvent(rawEvent)) {
    eventId = String(rawEvent._id);
    eventSummary = {
      id: String(rawEvent._id),
      eventCode: rawEvent.eventCode,
      name: rawEvent.name,
      venue: rawEvent.venue,
      category: rawEvent.category,
      dateTime: rawEvent.dateTime,
      ticketPrice: rawEvent.ticketPrice,
    };
  }

  const rawUser = doc.user as unknown;
  let userId = String(rawUser);
  let userSummary: PopulatedUserSummary | undefined;

  if (isPopulatedUser(rawUser)) {
    userId = String(rawUser._id);
    userSummary = {
      id: String(rawUser._id),
      name: rawUser.name,
      email: rawUser.email,
    };
  }

  return {
    id: String(doc._id),
    userId,
    ...(userSummary ? { user: userSummary } : {}),
    eventId,
    ...(eventSummary ? { event: eventSummary } : {}),
    tickets: doc.tickets,
    totalPrice: doc.totalPrice,
    bookedAt: doc.bookedAt,
    status: doc.status,
  };
}

export class MongooseBookingRepository implements IBookingRepository {
  async create(data: CreateBookingInput): Promise<BookingRecord> {
    const doc = await BookingModel.create({
      user: data.userId,
      event: data.eventId,
      tickets: data.tickets,
      totalPrice: data.totalPrice,
      bookedAt: data.bookedAt,
      status: data.status,
    });
    return toBookingRecord(doc);
  }

  async findById(id: string): Promise<BookingRecord | null> {
    const doc = await BookingModel.findById(id);
    return doc ? toBookingRecord(doc) : null;
  }

  async findByUserId(userId: string): Promise<BookingRecord[]> {
    const docs = await BookingModel.find({ user: userId })
      .populate('event')
      .sort({ bookedAt: -1 });
    return docs.map(toBookingRecord);
  }

  async findAll(): Promise<BookingRecord[]> {
    const docs = await BookingModel.find()
      .populate('event')
      .populate('user', 'name email')
      .sort({ bookedAt: -1 });
    return docs.map(toBookingRecord);
  }

  async updateTicketsAndPrice(
    id: string,
    tickets: number,
    totalPrice: number
  ): Promise<BookingRecord | null> {
    const doc = await BookingModel.findByIdAndUpdate(
      id,
      { tickets, totalPrice },
      { new: true }
    );
    return doc ? toBookingRecord(doc) : null;
  }

  async markCancelled(id: string): Promise<BookingRecord | null> {
    const doc = await BookingModel.findByIdAndUpdate(
      id,
      { status: 'cancelled' },
      { new: true }
    );
    return doc ? toBookingRecord(doc) : null;
  }
}
