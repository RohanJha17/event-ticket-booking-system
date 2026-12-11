import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import { errorHandler } from './middlewares/errorHandler';

export function createApp(): Application {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (_req: Request, res: Response) => {
    res.status(200).json({ status: 'ok', message: 'API is running' });
  });

  // Feature routes will be mounted here via TDD:
  // app.use('/api/auth', authRoutes);
  // app.use('/api/events', eventRoutes);
  // app.use('/api/bookings', bookingRoutes);

  app.use(errorHandler);

  return app;
}
