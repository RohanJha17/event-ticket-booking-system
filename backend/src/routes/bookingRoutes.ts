import { Router } from 'express';
import { BookingController } from '../controllers/BookingController';
import { authenticate, requireAdmin } from '../middlewares/authMiddleware';
import { MongooseBookingRepository } from '../repositories/MongooseBookingRepository';
import { MongooseEventRepository } from '../repositories/MongooseEventRepository';
import { BookingService } from '../services/BookingService';

const bookingRepository = new MongooseBookingRepository();
const eventRepository = new MongooseEventRepository();
const bookingService = new BookingService(bookingRepository, eventRepository);
export const bookingController = new BookingController(bookingService);

const router = Router();

router.use(authenticate);

router.get('/', requireAdmin, bookingController.getAllBookings);
router.get('/me', bookingController.getMyBookings);
router.post('/:id/cancel', bookingController.cancel);

export { router as bookingRoutes };
