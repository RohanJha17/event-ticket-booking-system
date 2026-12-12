import { EventModel, IEventDocument } from '../models/Event';
import {
  CreateEventInput,
  EventRecord,
  EventSearchFilters,
  IEventRepository,
  UpdateEventInput,
} from './IEventRepository';

function toEventRecord(doc: IEventDocument): EventRecord {
  return {
    id: String(doc._id),
    eventCode: doc.eventCode,
    name: doc.name,
    venue: doc.venue,
    category: doc.category,
    dateTime: doc.dateTime,
    ticketPrice: doc.ticketPrice,
    seatsAvailable: doc.seatsAvailable,
    totalSeats: doc.totalSeats ?? doc.seatsAvailable,
    createdAt: doc.createdAt,
  };
}

export class MongooseEventRepository implements IEventRepository {
  async findById(id: string): Promise<EventRecord | null> {
    const doc = await EventModel.findById(id);
    return doc ? toEventRecord(doc) : null;
  }

  async findByEventCode(eventCode: string): Promise<EventRecord | null> {
    const doc = await EventModel.findOne({
      eventCode: eventCode.trim().toUpperCase(),
    });
    return doc ? toEventRecord(doc) : null;
  }

  async findUpcoming(now: Date): Promise<EventRecord[]> {
    const docs = await EventModel.find({ dateTime: { $gte: now } }).sort({
      dateTime: 1,
    });
    return docs.map(toEventRecord);
  }

  async search(filters: EventSearchFilters): Promise<EventRecord[]> {
    const query: Record<string, unknown> = {};

    if (filters.name) {
      query.name = { $regex: filters.name, $options: 'i' };
    }
    if (filters.venue) {
      query.venue = { $regex: filters.venue, $options: 'i' };
    }
    if (filters.category) {
      query.category = filters.category.trim().toLowerCase();
    }
    if (filters.startDate || filters.endDate) {
      const dateQuery: Record<string, Date> = {};
      if (filters.startDate) dateQuery.$gte = filters.startDate;
      if (filters.endDate) dateQuery.$lte = filters.endDate;
      query.dateTime = dateQuery;
    }
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      const priceQuery: Record<string, number> = {};
      if (filters.minPrice !== undefined) priceQuery.$gte = filters.minPrice;
      if (filters.maxPrice !== undefined) priceQuery.$lte = filters.maxPrice;
      query.ticketPrice = priceQuery;
    }

    const docs = await EventModel.find(query).sort({ dateTime: 1 });
    return docs.map(toEventRecord);
  }

  async create(data: CreateEventInput): Promise<EventRecord> {
    const doc = await EventModel.create({
      ...data,
      totalSeats: data.seatsAvailable,
      eventCode: data.eventCode.trim().toUpperCase(),
      category: data.category.trim().toLowerCase(),
    });
    return toEventRecord(doc);
  }

  async updateById(
    id: string,
    data: UpdateEventInput
  ): Promise<EventRecord | null> {
    const updatePayload: UpdateEventInput = { ...data };
    if (updatePayload.eventCode) {
      updatePayload.eventCode = updatePayload.eventCode.trim().toUpperCase();
    }
    if (updatePayload.category) {
      updatePayload.category = updatePayload.category.trim().toLowerCase();
    }

    const doc = await EventModel.findByIdAndUpdate(id, updatePayload, {
      new: true,
      runValidators: true,
    });
    return doc ? toEventRecord(doc) : null;
  }

  async deleteById(id: string): Promise<boolean> {
    const deleted = await EventModel.findByIdAndDelete(id);
    return Boolean(deleted);
  }

  async incrementSeats(
    id: string,
    seats: number,
    increaseTotal = false
  ): Promise<EventRecord | null> {
    const incPayload: Record<string, number> = { seatsAvailable: seats };
    if (increaseTotal) {
      incPayload.totalSeats = seats;
    }
    const doc = await EventModel.findByIdAndUpdate(
      id,
      { $inc: incPayload },
      { new: true }
    );
    return doc ? toEventRecord(doc) : null;
  }

  async decrementSeatsIfAvailable(
    id: string,
    tickets: number
  ): Promise<EventRecord | null> {
    const doc = await EventModel.findOneAndUpdate(
      { _id: id, seatsAvailable: { $gte: tickets } },
      { $inc: { seatsAvailable: -tickets } },
      { new: true }
    );
    return doc ? toEventRecord(doc) : null;
  }
}
