import { movieService } from '../services/movieService.js';

export const statisticsController = {
  async get(_req, res, next) {
    try {
      const stats = await movieService.getStatistics();
      res.status(200).json(stats);
    } catch (err) {
      next(err);
    }
  },
};
