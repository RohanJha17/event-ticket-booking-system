import { EventService } from '../src/services/EventService';
import { IEventRepository, EventRecord } from '../src/repositories/IEventRepository';
import { AppError } from '../src/utils/AppError';

describe('EventService (Unit)', () => {
  let mockEventRepo: jest.Mocked<IEventRepository>;
  let eventService: EventService;

  const sampleEvent: EventRecord = {
    id: 'evt-1',
    eventCode: 'CONF-2026',
    name: 'Tech Conference',
    venue: 'Main Auditorium',
    category: 'conference',
    dateTime: new Date(Date.now() + 86400000),
    ticketPrice: 100,
    seatsAvailable: 50,
    createdAt: new Date(),
  };

  beforeEach(() => {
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
    eventService = new EventService(mockEventRepo);
  });

  describe('createEvent', () => {
    it('creates an event when eventCode is unique', async () => {
      mockEventRepo.findByEventCode.mockResolvedValue(null);
      mockEventRepo.create.mockResolvedValue(sampleEvent);

      const result = await eventService.createEvent({
        eventCode: 'CONF-2026',
        name: 'Tech Conference',
        venue: 'Main Auditorium',
        category: 'conference',
        dateTime: sampleEvent.dateTime.toISOString(),
        ticketPrice: 100,
        seatsAvailable: 50,
      });

      expect(mockEventRepo.findByEventCode).toHaveBeenCalledWith('CONF-2026');
      expect(mockEventRepo.create).toHaveBeenCalledTimes(1);
      expect(result.eventCode).toBe('CONF-2026');
    });

    it('throws 409 AppError when eventCode already exists', async () => {
      mockEventRepo.findByEventCode.mockResolvedValue(sampleEvent);

      await expect(
        eventService.createEvent({
          eventCode: 'CONF-2026',
          name: 'Duplicate',
          venue: 'Hall B',
          category: 'conference',
          dateTime: sampleEvent.dateTime.toISOString(),
          ticketPrice: 100,
          seatsAvailable: 50,
        })
      ).rejects.toMatchObject({ statusCode: 409 });
    });

    it('throws 400 AppError for negative ticketPrice or seatsAvailable', async () => {
      await expect(
        eventService.createEvent({
          eventCode: 'CONF-2027',
          name: 'Bad Event',
          venue: 'Hall B',
          category: 'conference',
          dateTime: sampleEvent.dateTime.toISOString(),
          ticketPrice: -10,
          seatsAvailable: 50,
        })
      ).rejects.toThrow(AppError);
    });
  });

  describe('getUpcomingEvents', () => {
    it('returns upcoming events from repository', async () => {
      mockEventRepo.findUpcoming.mockResolvedValue([sampleEvent]);

      const result = await eventService.getUpcomingEvents();

      expect(mockEventRepo.findUpcoming).toHaveBeenCalledTimes(1);
      expect(result).toHaveLength(1);
    });
  });

  describe('searchEvents', () => {
    it('forwards search filters to repository', async () => {
      mockEventRepo.search.mockResolvedValue([sampleEvent]);

      const result = await eventService.searchEvents({
        category: 'conference',
        minPrice: 50,
        maxPrice: 150,
      });

      expect(mockEventRepo.search).toHaveBeenCalledWith({
        category: 'conference',
        minPrice: 50,
        maxPrice: 150,
      });
      expect(result).toHaveLength(1);
    });
  });

  describe('updateEvent', () => {
    it('updates event when eventCode is not conflicting', async () => {
      mockEventRepo.findById.mockResolvedValue(sampleEvent);
      mockEventRepo.findByEventCode.mockResolvedValue(sampleEvent);
      mockEventRepo.updateById.mockResolvedValue({
        ...sampleEvent,
        name: 'Updated Conference',
      });

      const result = await eventService.updateEvent('evt-1', {
        name: 'Updated Conference',
        eventCode: 'CONF-2026',
      });

      expect(result.name).toBe('Updated Conference');
    });

    it('throws 409 when updating to an eventCode owned by another event', async () => {
      mockEventRepo.findById.mockResolvedValue(sampleEvent);
      mockEventRepo.findByEventCode.mockResolvedValue({
        ...sampleEvent,
        id: 'evt-other',
      });

      await expect(
        eventService.updateEvent('evt-1', { eventCode: 'OTHER-CODE' })
      ).rejects.toMatchObject({ statusCode: 409 });
    });

    it('throws 404 when event does not exist', async () => {
      mockEventRepo.findById.mockResolvedValue(null);

      await expect(
        eventService.updateEvent('missing', { name: 'X' })
      ).rejects.toMatchObject({ statusCode: 404 });
    });
  });

  describe('deleteEvent', () => {
    it('deletes an existing event', async () => {
      mockEventRepo.deleteById.mockResolvedValue(true);

      await expect(eventService.deleteEvent('evt-1')).resolves.toBeUndefined();
    });

    it('throws 404 when event to delete does not exist', async () => {
      mockEventRepo.deleteById.mockResolvedValue(false);

      await expect(eventService.deleteEvent('missing')).rejects.toMatchObject({
        statusCode: 404,
      });
    });
  });

  describe('addSeats', () => {
    it('adds a positive whole number of seats', async () => {
      mockEventRepo.incrementSeats.mockResolvedValue({
        ...sampleEvent,
        seatsAvailable: 100,
      });

      const result = await eventService.addSeats('evt-1', 50);

      expect(mockEventRepo.incrementSeats).toHaveBeenCalledWith(
        'evt-1',
        50,
        true
      );
      expect(result.seatsAvailable).toBe(100);
    });

    it('throws 400 when seats is not a positive whole number', async () => {
      await expect(eventService.addSeats('evt-1', 0)).rejects.toMatchObject({
        statusCode: 400,
      });
      await expect(eventService.addSeats('evt-1', 2.5)).rejects.toMatchObject({
        statusCode: 400,
      });
    });
  });
});
