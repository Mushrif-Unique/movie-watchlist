import express from 'express';
import cors from 'cors';
import movieRoutes from './routes/movieRoutes.js';
import statisticsRoutes from './routes/statisticsRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();
  const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

  app.use(cors({ origin: clientOrigin }));
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  app.use('/api/movies', movieRoutes);
  app.use('/api/statistics', statisticsRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
