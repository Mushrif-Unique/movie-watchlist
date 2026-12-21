import crypto from 'node:crypto';
import { MOVIE_STATUSES } from '../../../shared/movieConstants.js';
import { movieRepository } from '../repositories/movieRepository.js';
import { NotFoundError } from '../utils/errors.js';
import { getTodayDateString } from '../utils/dateUtils.js';
import {
  validateCreateMovie,
  validateListQuery,
  validateUpdateMovie,
} from '../validators/movieValidator.js';

function compareMovies(a, b, sort, order) {
  const valA = a[sort];
  const valB = b[sort];

  // Keep null/empty values at the end regardless of sort direction.
  if (valA == null && valB == null) {
    return b.addedDate.localeCompare(a.addedDate);
  }
  if (valA == null) return 1;
  if (valB == null) return -1;

  let diff = 0;
  if (sort === 'title') {
    diff = valA.localeCompare(valB, undefined, { sensitivity: 'base' });
  } else if (typeof valA === 'number' && typeof valB === 'number') {
    diff = valA - valB;
  } else {
    diff = String(valA).localeCompare(String(valB));
  }

  if (diff === 0) {
    return b.addedDate.localeCompare(a.addedDate);
  }
  return order === 'asc' ? diff : -diff;
}

function getLast12MonthsWindow() {
  const now = new Date();
  const months = [];
  const formatter = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' });

  for (let offset = 11; offset >= 0; offset -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    months.push({
      month: `${year}-${month}`,
      label: formatter.format(date),
      count: 0,
    });
  }
  return months;
}

export const movieService = {
  async listMovies(query) {
    const filters = validateListQuery(query);
    const movies = await movieRepository.findAll();

    const searchLower = filters.search.toLowerCase();

    const filtered = movies.filter((movie) => {
      if (searchLower && !movie.title.toLowerCase().includes(searchLower)) {
        return false;
      }
      if (filters.genre !== null && movie.genre !== filters.genre) {
        return false;
      }
      if (filters.year !== null && movie.releaseYear !== filters.year) {
        return false;
      }
      if (filters.statuses !== null && !filters.statuses.includes(movie.status)) {
        return false;
      }
      if (
        filters.minRating !== null &&
        (movie.rating === null || movie.rating < filters.minRating)
      ) {
        return false;
      }
      if (filters.favorite !== null && movie.isFavorite !== filters.favorite) {
        return false;
      }
      return true;
    });

    filtered.sort((a, b) => compareMovies(a, b, filters.sort, filters.order));
    return filtered;
  },

  async getMovieById(id) {
    const movie = await movieRepository.findById(id);
    if (!movie) {
      throw new NotFoundError(`Movie with id "${id}" was not found`);
    }
    return movie;
  },

  async createMovie(payload) {
    const validated = validateCreateMovie(payload);
    const status = validated.status;

    let watchedDate = null;
    if (status === 'WATCHED') {
      watchedDate =
        validated.watchedDate === undefined ? getTodayDateString() : validated.watchedDate;
    }

    const newMovie = {
      id: crypto.randomUUID(),
      title: validated.title,
      releaseYear: validated.releaseYear ?? null,
      genre: validated.genre ?? null,
      duration: validated.duration ?? null,
      director: validated.director ?? null,
      posterUrl: validated.posterUrl ?? null,
      description: validated.description ?? null,
      status,
      rating: validated.rating ?? null,
      review: validated.review ?? null,
      isFavorite: validated.isFavorite,
      addedDate: new Date().toISOString(),
      watchedDate,
    };

    return movieRepository.transact((movies) => {
      const nextMovies = [...movies, newMovie];
      return { movies: nextMovies, result: newMovie, changed: true };
    });
  },

  async updateMovie(id, payload) {
    const validated = validateUpdateMovie(payload);

    return movieRepository.transact((movies) => {
      const index = movies.findIndex((movie) => movie.id === id);
      if (index === -1) {
        throw new NotFoundError(`Movie with id "${id}" was not found`);
      }

      const existing = movies[index];
      const nextStatus = validated.status !== undefined ? validated.status : existing.status;

      let nextWatchedDate = existing.watchedDate;
      if (nextStatus !== 'WATCHED') {
        nextWatchedDate = null;
      } else if (existing.status !== 'WATCHED') {
        nextWatchedDate =
          validated.watchedDate === undefined ? getTodayDateString() : validated.watchedDate;
      } else if (validated.watchedDate !== undefined) {
        nextWatchedDate = validated.watchedDate;
      }

      const updatedMovie = {
        ...existing,
        ...validated,
        id: existing.id,
        addedDate: existing.addedDate,
        status: nextStatus,
        watchedDate: nextWatchedDate,
      };

      const nextMovies = [...movies];
      nextMovies[index] = updatedMovie;
      return { movies: nextMovies, result: updatedMovie, changed: true };
    });
  },

  async deleteMovie(id) {
    return movieRepository.transact((movies) => {
      const exists = movies.some((movie) => movie.id === id);
      if (!exists) {
        throw new NotFoundError(`Movie with id "${id}" was not found`);
      }
      const nextMovies = movies.filter((movie) => movie.id !== id);
      return { movies: nextMovies, result: undefined, changed: true };
    });
  },

  async getStatistics() {
    const movies = await movieRepository.findAll();

    const statusCounts = Object.fromEntries(MOVIE_STATUSES.map((status) => [status, 0]));
    let favoriteCount = 0;
    let ratingSum = 0;
    let ratedCount = 0;
    let totalWatchTimeMinutes = 0;
    let watchedWithDurationCount = 0;

    const genreCounts = new Map();
    const monthlyBuckets = getLast12MonthsWindow();
    const monthIndex = new Map(monthlyBuckets.map((item, idx) => [item.month, idx]));
    const ratingCounts = Array.from({ length: 10 }, (_, idx) => ({
      rating: idx + 1,
      count: 0,
    }));

    for (const movie of movies) {
      if (Object.hasOwn(statusCounts, movie.status)) {
        statusCounts[movie.status] += 1;
      }

      if (movie.isFavorite) {
        favoriteCount += 1;
      }

      if (typeof movie.rating === 'number') {
        ratingSum += movie.rating;
        ratedCount += 1;
        if (movie.rating >= 1 && movie.rating <= 10) {
          ratingCounts[movie.rating - 1].count += 1;
        }
      }

      const genreKey = movie.genre || 'Unspecified';
      genreCounts.set(genreKey, (genreCounts.get(genreKey) || 0) + 1);

      if (movie.status === 'WATCHED') {
        if (typeof movie.duration === 'number') {
          totalWatchTimeMinutes += movie.duration;
          watchedWithDurationCount += 1;
        }
        if (typeof movie.watchedDate === 'string' && movie.watchedDate.length >= 7) {
          const monthKey = movie.watchedDate.slice(0, 7);
          const idx = monthIndex.get(monthKey);
          if (idx !== undefined) {
            monthlyBuckets[idx].count += 1;
          }
        }
      }
    }

    const genreDistribution = Array.from(genreCounts.entries())
      .map(([genre, count]) => ({ genre, count }))
      .sort((a, b) => b.count - a.count || a.genre.localeCompare(b.genre));

    const averageRating = ratedCount > 0 ? Math.round((ratingSum / ratedCount) * 10) / 10 : null;
    const averageDurationMinutes =
      watchedWithDurationCount > 0
        ? Math.round(totalWatchTimeMinutes / watchedWithDurationCount)
        : null;
    const completionRate =
      movies.length > 0 ? Math.round((statusCounts.WATCHED / movies.length) * 100) : 0;

    const assignedGenres = genreDistribution.filter((entry) => entry.genre !== 'Unspecified');
    const topGenre = assignedGenres.length > 0 ? assignedGenres[0].genre : null;

    return {
      totalMovies: movies.length,
      statusCounts,
      favoriteCount,
      ratedCount,
      averageRating,
      genreDistribution,
      watchedPerMonth: monthlyBuckets,
      totalWatchTimeMinutes,
      watchedWithDurationCount,
      averageDurationMinutes,
      completionRate,
      topGenre,
      ratingDistribution: ratingCounts,
    };
  },
};
