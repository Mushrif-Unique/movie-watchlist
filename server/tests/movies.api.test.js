import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { getTodayDateString } from '../src/utils/dateUtils.js';

describe('Movies & Statistics REST API', () => {
  let tempDir;
  let dataFile;
  let app;

  beforeEach(async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'movie-watchlist-api-'));
    dataFile = path.join(tempDir, 'movies.json');
    process.env.DATA_FILE = dataFile;
    app = createApp();
  });

  afterEach(async () => {
    delete process.env.DATA_FILE;
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  describe('CRUD endpoints', () => {
    it('creates, reads, updates, and deletes a movie', async () => {
      const createRes = await request(app).post('/api/movies').send({
        title: '  The Matrix  ',
        releaseYear: 1999,
        genre: 'Sci-Fi',
        duration: 136,
        director: 'The Wachowskis',
        posterUrl: 'https://example.com/matrix.jpg',
        description: 'A hacker discovers reality is a simulation.',
      });

      expect(createRes.status).toBe(201);
      expect(createRes.body.id).toBeTypeOf('string');
      expect(createRes.body.title).toBe('The Matrix');
      expect(createRes.body.status).toBe('PLANNED');
      expect(createRes.body.isFavorite).toBe(false);
      expect(createRes.body.watchedDate).toBeNull();
      expect(createRes.body.addedDate).toBeTypeOf('string');

      const movieId = createRes.body.id;

      const listRes = await request(app).get('/api/movies');
      expect(listRes.status).toBe(200);
      expect(listRes.body).toHaveLength(1);
      expect(listRes.body[0].id).toBe(movieId);

      const getRes = await request(app).get(`/api/movies/${movieId}`);
      expect(getRes.status).toBe(200);
      expect(getRes.body.title).toBe('The Matrix');

      const updateRes = await request(app).put(`/api/movies/${movieId}`).send({
        rating: 9,
        review: 'Iconic sci-fi.',
        isFavorite: true,
        director: null,
      });
      expect(updateRes.status).toBe(200);
      expect(updateRes.body.rating).toBe(9);
      expect(updateRes.body.review).toBe('Iconic sci-fi.');
      expect(updateRes.body.isFavorite).toBe(true);
      expect(updateRes.body.director).toBeNull();
      expect(updateRes.body.title).toBe('The Matrix');

      const deleteRes = await request(app).delete(`/api/movies/${movieId}`);
      expect(deleteRes.status).toBe(204);

      const getAfterDelete = await request(app).get(`/api/movies/${movieId}`);
      expect(getAfterDelete.status).toBe(404);
      expect(getAfterDelete.body.error.code).toBe('NOT_FOUND');
    });

    it('returns 404 on unknown movie ids for GET, PUT, and DELETE', async () => {
      const unknownId = 'non-existent-id';

      const getRes = await request(app).get(`/api/movies/${unknownId}`);
      expect(getRes.status).toBe(404);
      expect(getRes.body.error.code).toBe('NOT_FOUND');

      const putRes = await request(app).put(`/api/movies/${unknownId}`).send({ title: 'Updated' });
      expect(putRes.status).toBe(404);
      expect(putRes.body.error.code).toBe('NOT_FOUND');

      const delRes = await request(app).delete(`/api/movies/${unknownId}`);
      expect(delRes.status).toBe(404);
      expect(delRes.body.error.code).toBe('NOT_FOUND');
    });

    it('ignores client-supplied id and addedDate', async () => {
      const createRes = await request(app).post('/api/movies').send({
        id: 'custom-id',
        addedDate: '1999-01-01T00:00:00.000Z',
        title: 'Blade Runner',
      });

      expect(createRes.status).toBe(201);
      expect(createRes.body.id).not.toBe('custom-id');
      expect(createRes.body.addedDate).not.toBe('1999-01-01T00:00:00.000Z');

      const putRes = await request(app).put(`/api/movies/${createRes.body.id}`).send({
        id: 'hijacked-id',
        addedDate: '2000-01-01T00:00:00.000Z',
        title: 'Blade Runner: Final Cut',
      });

      expect(putRes.status).toBe(200);
      expect(putRes.body.id).toBe(createRes.body.id);
      expect(putRes.body.addedDate).toBe(createRes.body.addedDate);
      expect(putRes.body.title).toBe('Blade Runner: Final Cut');
    });
  });

  describe('Validation rules', () => {
    it('rejects missing or blank title with 400 VALIDATION_ERROR', async () => {
      const missingRes = await request(app).post('/api/movies').send({ genre: 'Drama' });
      expect(missingRes.status).toBe(400);
      expect(missingRes.body.error.code).toBe('VALIDATION_ERROR');
      expect(missingRes.body.error.details.some((d) => d.field === 'title')).toBe(true);

      const blankRes = await request(app).post('/api/movies').send({ title: '   ' });
      expect(blankRes.status).toBe(400);
      expect(blankRes.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('rejects ratings of 0, 11, and 7.5', async () => {
      for (const badRating of [0, 11, 7.5]) {
        const res = await request(app)
          .post('/api/movies')
          .send({ title: 'Test Movie', rating: badRating });

        expect(res.status).toBe(400);
        expect(res.body.error.code).toBe('VALIDATION_ERROR');
        expect(res.body.error.details.some((d) => d.field === 'rating')).toBe(true);
      }
    });

    it('rejects an invalid status', async () => {
      const res = await request(app)
        .post('/api/movies')
        .send({ title: 'Test Movie', status: 'DROPPED' });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
      expect(res.body.error.details.some((d) => d.field === 'status')).toBe(true);
    });

    it('rejects invalid releaseYear, duration, posterUrl, and future watchedDate', async () => {
      const res = await request(app).post('/api/movies').send({
        title: 'Test Movie',
        releaseYear: 1800,
        duration: -10,
        posterUrl: 'ftp://invalid.com/poster.jpg',
        watchedDate: '2099-12-31',
      });

      expect(res.status).toBe(400);
      const fields = res.body.error.details.map((d) => d.field);
      expect(fields).toEqual(
        expect.arrayContaining(['releaseYear', 'duration', 'posterUrl', 'watchedDate'])
      );
    });
  });

  describe('watchedDate status transitions', () => {
    it('defaults watchedDate to today when changing to WATCHED, allows clearing, and clears when changing away while keeping rating/review', async () => {
      const today = getTodayDateString();

      const createRes = await request(app).post('/api/movies').send({
        title: 'Interstellar',
        status: 'PLANNED',
      });
      const id = createRes.body.id;
      expect(createRes.body.watchedDate).toBeNull();

      // Transition PLANNED -> WATCHED without date -> defaults to today
      const toWatchedRes = await request(app).put(`/api/movies/${id}`).send({
        status: 'WATCHED',
        rating: 10,
        review: 'Emotional sci-fi epic.',
      });
      expect(toWatchedRes.status).toBe(200);
      expect(toWatchedRes.body.watchedDate).toBe(today);

      // User can clear watchedDate while keeping status WATCHED
      const clearedDateRes = await request(app).put(`/api/movies/${id}`).send({
        watchedDate: null,
      });
      expect(clearedDateRes.status).toBe(200);
      expect(clearedDateRes.body.watchedDate).toBeNull();

      // Set explicit past watchedDate
      const setDateRes = await request(app).put(`/api/movies/${id}`).send({
        watchedDate: '2024-05-10',
      });
      expect(setDateRes.status).toBe(200);
      expect(setDateRes.body.watchedDate).toBe('2024-05-10');

      // Transition WATCHED -> WATCHING -> watchedDate becomes null, rating & review preserved
      const awayRes = await request(app).put(`/api/movies/${id}`).send({
        status: 'WATCHING',
      });
      expect(awayRes.status).toBe(200);
      expect(awayRes.body.watchedDate).toBeNull();
      expect(awayRes.body.rating).toBe(10);
      expect(awayRes.body.review).toBe('Emotional sci-fi epic.');
    });
  });

  describe('Search, filtering, and sorting', () => {
    beforeEach(async () => {
      const fixtures = [
        {
          title: 'Dune',
          genre: 'Sci-Fi',
          releaseYear: 2021,
          status: 'WATCHED',
          rating: 9,
          isFavorite: true,
        },
        {
          title: 'Dune: Part Two',
          genre: 'Sci-Fi',
          releaseYear: 2024,
          status: 'PLANNED',
          rating: null,
          isFavorite: false,
        },
        {
          title: 'Whiplash',
          genre: 'Drama',
          releaseYear: 2014,
          status: 'WATCHED',
          rating: 10,
          isFavorite: true,
        },
        {
          title: 'The Holdovers',
          genre: 'Drama',
          releaseYear: 2023,
          status: 'WATCHING',
          rating: 7,
          isFavorite: false,
        },
      ];
      for (const movie of fixtures) {
        await request(app).post('/api/movies').send(movie);
      }
    });

    it('supports each filter individually', async () => {
      const searchRes = await request(app).get('/api/movies?search=dune');
      expect(searchRes.body.map((m) => m.title)).toHaveLength(2);

      const genreRes = await request(app).get('/api/movies?genre=Drama');
      expect(genreRes.body).toHaveLength(2);

      const yearRes = await request(app).get('/api/movies?year=2014');
      expect(yearRes.body.map((m) => m.title)).toEqual(['Whiplash']);

      const singleStatusRes = await request(app).get('/api/movies?status=WATCHING');
      expect(singleStatusRes.body.map((m) => m.title)).toEqual(['The Holdovers']);

      const multiStatusRes = await request(app).get('/api/movies?status=PLANNED,WATCHING');
      expect(multiStatusRes.body).toHaveLength(2);

      const ratingRes = await request(app).get('/api/movies?minRating=9');
      expect(ratingRes.body).toHaveLength(2);

      const favRes = await request(app).get('/api/movies?favorite=true');
      expect(favRes.body).toHaveLength(2);
    });

    it('combines multiple filters with AND logic and sorts results', async () => {
      const combinedRes = await request(app).get(
        '/api/movies?genre=Drama&status=WATCHED,WATCHING&minRating=8&favorite=true'
      );
      expect(combinedRes.status).toBe(200);
      expect(combinedRes.body.map((m) => m.title)).toEqual(['Whiplash']);

      const sortedRes = await request(app).get('/api/movies?sort=releaseYear&order=asc');
      expect(sortedRes.status).toBe(200);
      expect(sortedRes.body.map((m) => m.releaseYear)).toEqual([2014, 2021, 2023, 2024]);
    });

    it('returns 400 for invalid query parameters', async () => {
      const res = await request(app).get('/api/movies?status=UNKNOWN&minRating=15');
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('Statistics endpoint', () => {
    it('returns zeroed statistics and null averageRating on an empty collection', async () => {
      const res = await request(app).get('/api/statistics');
      expect(res.status).toBe(200);
      expect(res.body.totalMovies).toBe(0);
      expect(res.body.statusCounts).toEqual({ PLANNED: 0, WATCHING: 0, WATCHED: 0 });
      expect(res.body.favoriteCount).toBe(0);
      expect(res.body.averageRating).toBeNull();
      expect(res.body.genreDistribution).toEqual([]);
      expect(res.body.watchedPerMonth).toHaveLength(12);
      expect(res.body.watchedPerMonth.every((m) => m.count === 0)).toBe(true);
      expect(res.body.totalWatchTimeMinutes).toBe(0);
    });

    it('calculates statistics accurately when some ratings and durations are missing', async () => {
      const today = getTodayDateString();
      await request(app).post('/api/movies').send({
        title: 'Movie A',
        genre: 'Sci-Fi',
        status: 'WATCHED',
        rating: 9,
        duration: 120,
        isFavorite: true,
        watchedDate: today,
      });
      await request(app).post('/api/movies').send({
        title: 'Movie B',
        genre: 'Sci-Fi',
        status: 'WATCHED',
        rating: 8,
        duration: null,
        watchedDate: today,
      });
      await request(app).post('/api/movies').send({
        title: 'Movie C',
        genre: 'Drama',
        status: 'PLANNED',
        rating: null,
        duration: 150,
      });

      const res = await request(app).get('/api/statistics');
      expect(res.status).toBe(200);
      expect(res.body.totalMovies).toBe(3);
      expect(res.body.statusCounts).toEqual({ PLANNED: 1, WATCHING: 0, WATCHED: 2 });
      expect(res.body.favoriteCount).toBe(1);
      expect(res.body.averageRating).toBe(8.5);
      expect(res.body.totalWatchTimeMinutes).toBe(120);
      expect(res.body.genreDistribution).toEqual([
        { genre: 'Sci-Fi', count: 2 },
        { genre: 'Drama', count: 1 },
      ]);
      const currentMonthBucket = res.body.watchedPerMonth[res.body.watchedPerMonth.length - 1];
      expect(currentMonthBucket.count).toBe(2);
    });
  });
});
