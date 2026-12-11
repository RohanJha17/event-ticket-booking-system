import { Request, Response, NextFunction } from 'express';
import { EventService } from '../services/EventService';
import { EventSearchFilters } from '../repositories/IEventRepository';

export class EventController {
  constructor(private readonly eventService: EventService) {}

  create = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const event = await this.eventService.createEvent(req.body);
      res.status(201).json({ event });
    } catch (err) {
      next(err);
    }
  };

  getUpcoming = async (
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const events = await this.eventService.getUpcomingEvents();
      res.status(200).json({ events });
    } catch (err) {
      next(err);
    }
  };

  search = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { name, venue, category, startDate, endDate, minPrice, maxPrice } =
        req.query;

      const filters: EventSearchFilters = {};
      if (typeof name === 'string' && name.trim()) filters.name = name.trim();
      if (typeof venue === 'string' && venue.trim())
        filters.venue = venue.trim();
      if (typeof category === 'string' && category.trim())
        filters.category = category.trim();
      if (typeof startDate === 'string' && startDate.trim()) {
        filters.startDate = new Date(startDate);
      }
      if (typeof endDate === 'string' && endDate.trim()) {
        filters.endDate = new Date(endDate);
      }
      if (typeof minPrice === 'string' && minPrice !== '') {
        filters.minPrice = Number(minPrice);
      }
      if (typeof maxPrice === 'string' && maxPrice !== '') {
        filters.maxPrice = Number(maxPrice);
      }

      const events = await this.eventService.searchEvents(filters);
      res.status(200).json({ events });
    } catch (err) {
      next(err);
    }
  };

  update = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const event = await this.eventService.updateEvent(
        String(req.params.id),
        req.body
      );
      res.status(200).json({ event });
    } catch (err) {
      next(err);
    }
  };

  remove = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      await this.eventService.deleteEvent(String(req.params.id));
      res.status(200).json({ message: 'Event deleted successfully' });
    } catch (err) {
      next(err);
    }
  };

  addSeats = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const event = await this.eventService.addSeats(
        String(req.params.id),
        req.body?.seats
      );
      res.status(200).json({ event });
    } catch (err) {
      next(err);
    }
  };
}
