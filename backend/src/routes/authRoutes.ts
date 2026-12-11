import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { MongooseUserRepository } from '../repositories/MongooseUserRepository';
import { AuthService } from '../services/AuthService';

const userRepository = new MongooseUserRepository();
const authService = new AuthService(userRepository);
const authController = new AuthController(authService);

const router = Router();

router.post('/register', authController.register);
router.post('/login', authController.login);

export { router as authRoutes };
