import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middlewares/authMiddleware';
import { BookingService } from '../services/BookingService';
import { AppError } from '../utils/AppError';

export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  book = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }
      const booking = await this.bookingService.bookTickets(
        req.user.userId,
        String(req.params.id),
        req.body?.tickets
      );
      res.status(201).json({ booking });
    } catch (err) {
      next(err);
    }
  };

  getMyBookings = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }
      const bookings = await this.bookingService.getMyBookings(req.user.userId);
      res.status(200).json({ bookings });
    } catch (err) {
      next(err);
    }
  };

  getAllBookings = async (
    _req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const bookings = await this.bookingService.getAllBookings();
      res.status(200).json({ bookings });
    } catch (err) {
      next(err);
    }
  };

  cancel = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }
      const rawTickets = req.body?.tickets;
      const ticketsToCancel =
        rawTickets !== undefined ? Number(rawTickets) : undefined;
      const booking = await this.bookingService.cancelBooking(
        req.user.userId,
        String(req.params.id),
        ticketsToCancel
      );
      res.status(200).json({ booking });
    } catch (err) {
      next(err);
    }
  };
}
