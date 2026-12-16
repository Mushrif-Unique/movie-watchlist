import { movieService } from '../services/movieService.js';

export const movieController = {
  async list(req, res, next) {
    try {
      const movies = await movieService.listMovies(req.query);
      res.status(200).json(movies);
    } catch (err) {
      next(err);
    }
  },

  async getById(req, res, next) {
    try {
      const movie = await movieService.getMovieById(req.params.id);
      res.status(200).json(movie);
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const movie = await movieService.createMovie(req.body);
      res.status(201).json(movie);
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const movie = await movieService.updateMovie(req.params.id, req.body);
      res.status(200).json(movie);
    } catch (err) {
      next(err);
    }
  },

  async remove(req, res, next) {
    try {
      await movieService.deleteMovie(req.params.id);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },
};
