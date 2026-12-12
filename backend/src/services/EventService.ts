import {
  EventRecord,
  EventSearchFilters,
  IEventRepository,
} from '../repositories/IEventRepository';
import { AppError } from '../utils/AppError';

export interface CreateEventDto {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string | Date;
  ticketPrice: number;
  seatsAvailable: number;
}

export interface UpdateEventDto {
  eventCode?: string;
  name?: string;
  venue?: string;
  category?: string;
  dateTime?: string | Date;
  ticketPrice?: number;
  seatsAvailable?: number;
}

export class EventService {
  constructor(private readonly eventRepository: IEventRepository) {}

  async createEvent(dto: CreateEventDto): Promise<EventRecord> {
    if (
      !dto.eventCode ||
      !dto.name ||
      !dto.venue ||
      !dto.category ||
      !dto.dateTime ||
      dto.ticketPrice === undefined ||
      dto.seatsAvailable === undefined
    ) {
      throw new AppError('All event fields are required', 400);
    }

    if (dto.ticketPrice < 0) {
      throw new AppError('Ticket price cannot be negative', 400);
    }

    if (!Number.isInteger(dto.seatsAvailable) || dto.seatsAvailable < 0) {
      throw new AppError('Seats available must be a non-negative integer', 400);
    }

    const parsedDate = new Date(dto.dateTime);
    if (Number.isNaN(parsedDate.getTime())) {
      throw new AppError('Invalid event date and time', 400);
    }

    const normalizedCode = dto.eventCode.trim().toUpperCase();
    const existing = await this.eventRepository.findByEventCode(normalizedCode);
    if (existing) {
      throw new AppError(`Event code "${normalizedCode}" already exists`, 409);
    }

    return this.eventRepository.create({
      eventCode: normalizedCode,
      name: dto.name.trim(),
      venue: dto.venue.trim(),
      category: dto.category.trim().toLowerCase(),
      dateTime: parsedDate,
      ticketPrice: dto.ticketPrice,
      seatsAvailable: dto.seatsAvailable,
    });
  }

  async getUpcomingEvents(): Promise<EventRecord[]> {
    return this.eventRepository.findUpcoming(new Date());
  }

  async searchEvents(filters: EventSearchFilters): Promise<EventRecord[]> {
    return this.eventRepository.search(filters);
  }

  async updateEvent(id: string, dto: UpdateEventDto): Promise<EventRecord> {
    const existing = await this.eventRepository.findById(id);
    if (!existing) {
      throw new AppError('Event not found', 404);
    }

    if (dto.eventCode) {
      const normalizedCode = dto.eventCode.trim().toUpperCase();
      const conflict =
        await this.eventRepository.findByEventCode(normalizedCode);
      if (conflict && conflict.id !== id) {
        throw new AppError(
          `Event code "${normalizedCode}" already exists`,
          409
        );
      }
    }

    if (dto.ticketPrice !== undefined && dto.ticketPrice < 0) {
      throw new AppError('Ticket price cannot be negative', 400);
    }

    if (
      dto.seatsAvailable !== undefined &&
      (!Number.isInteger(dto.seatsAvailable) || dto.seatsAvailable < 0)
    ) {
      throw new AppError('Seats available must be a non-negative integer', 400);
    }

    const updatePayload = {
      ...dto,
      dateTime: dto.dateTime ? new Date(dto.dateTime) : undefined,
    };

    const updated = await this.eventRepository.updateById(id, updatePayload);
    if (!updated) {
      throw new AppError('Event not found', 404);
    }
    return updated;
  }

  async deleteEvent(id: string): Promise<void> {
    const deleted = await this.eventRepository.deleteById(id);
    if (!deleted) {
      throw new AppError('Event not found', 404);
    }
  }

  async addSeats(id: string, seats: number): Promise<EventRecord> {
    if (!Number.isInteger(seats) || seats < 1) {
      throw new AppError('Seats to add must be a whole number of at least 1', 400);
    }

    const updated = await this.eventRepository.incrementSeats(id, seats, true);
    if (!updated) {
      throw new AppError('Event not found', 404);
    }
    return updated;
  }
}
