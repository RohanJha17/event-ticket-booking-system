export interface EventRecord {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: Date;
  ticketPrice: number;
  seatsAvailable: number;
  totalSeats?: number;
  createdAt: Date;
}

export interface CreateEventInput {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: Date;
  ticketPrice: number;
  seatsAvailable: number;
}

export interface UpdateEventInput {
  eventCode?: string;
  name?: string;
  venue?: string;
  category?: string;
  dateTime?: Date;
  ticketPrice?: number;
  seatsAvailable?: number;
}

export interface EventSearchFilters {
  name?: string;
  venue?: string;
  category?: string;
  startDate?: Date;
  endDate?: Date;
  minPrice?: number;
  maxPrice?: number;
}

export interface IEventRepository {
  findById(id: string): Promise<EventRecord | null>;
  findByEventCode(eventCode: string): Promise<EventRecord | null>;
  findUpcoming(now: Date): Promise<EventRecord[]>;
  search(filters: EventSearchFilters): Promise<EventRecord[]>;
  create(data: CreateEventInput): Promise<EventRecord>;
  updateById(id: string, data: UpdateEventInput): Promise<EventRecord | null>;
  deleteById(id: string): Promise<boolean>;
  incrementSeats(
    id: string,
    seats: number,
    increaseTotal?: boolean
  ): Promise<EventRecord | null>;
  decrementSeatsIfAvailable(
    id: string,
    tickets: number
  ): Promise<EventRecord | null>;
}
