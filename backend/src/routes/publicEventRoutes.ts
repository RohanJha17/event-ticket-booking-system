import { Router } from 'express';
import { EventController } from '../controllers/EventController';
import { MongooseEventRepository } from '../repositories/MongooseEventRepository';
import { EventService } from '../services/EventService';

const eventRepository = new MongooseEventRepository();
const eventService = new EventService(eventRepository);
const eventController = new EventController(eventService);

const router = Router();

router.get('/', eventController.getUpcoming);
router.get('/search', eventController.search);

export { router as publicEventRoutes };
