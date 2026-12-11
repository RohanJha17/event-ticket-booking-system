import { Router } from 'express';
import { EventController } from '../controllers/EventController';
import { authenticate, requireAdmin } from '../middlewares/authMiddleware';
import { MongooseEventRepository } from '../repositories/MongooseEventRepository';
import { EventService } from '../services/EventService';
import { bookingController } from './bookingRoutes';

const eventRepository = new MongooseEventRepository();
const eventService = new EventService(eventRepository);
const eventController = new EventController(eventService);

const router = Router();

router.use(authenticate);

router.get('/', eventController.getUpcoming);
router.get('/search', eventController.search);
router.post('/', requireAdmin, eventController.create);
router.put('/:id', requireAdmin, eventController.update);
router.delete('/:id', requireAdmin, eventController.remove);
router.post('/:id/add-seats', requireAdmin, eventController.addSeats);
router.post('/:id/book', bookingController.book);

export { router as eventRoutes };
