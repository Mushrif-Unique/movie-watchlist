import {
  MOVIE_GENRES,
  MOVIE_STATUSES,
  MIN_RELEASE_YEAR,
  MAX_TITLE_LENGTH,
  MAX_DESCRIPTION_LENGTH,
  MAX_REVIEW_LENGTH,
  MIN_RATING,
  MAX_RATING,
  getMaxReleaseYear,
} from '../../../shared/movieConstants.js';
import { ValidationError } from '../utils/errors.js';
import { getTodayDateString, isValidCalendarDate } from '../utils/dateUtils.js';

const ALLOWED_SORT_FIELDS = [
  'addedDate',
  'title',
  'releaseYear',
  'rating',
  'watchedDate',
  'duration',
];

const ALLOWED_SORT_ORDERS = ['asc', 'desc'];

const MAX_DIRECTOR_LENGTH = 200;
const MAX_POSTER_URL_LENGTH = 2048;

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function validateOptionalString(value, field, maxLength, errors) {
  if (value === null || value === '') {
    return null;
  }
  if (typeof value !== 'string') {
    errors.push({ field, message: 'Must be a string or null' });
    return undefined;
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }
  if (trimmed.length > maxLength) {
    errors.push({ field, message: `Must be at most ${maxLength} characters` });
    return undefined;
  }
  return trimmed;
}

function validateOptionalInt(value, field, min, max, errors, rangeMessage) {
  if (value === null || value === '') {
    return null;
  }
  if (typeof value !== 'number' || !Number.isInteger(value)) {
    errors.push({ field, message: rangeMessage });
    return undefined;
  }
  if (value < min || (max !== null && value > max)) {
    errors.push({ field, message: rangeMessage });
    return undefined;
  }
  return value;
}

function validateMovieFields(payload, { isUpdate }) {
  if (!isPlainObject(payload)) {
    throw new ValidationError([{ field: 'body', message: 'Request body must be a JSON object' }]);
  }

  const errors = [];
  const data = {};
  const maxYear = getMaxReleaseYear();

  // title
  if (!isUpdate || Object.hasOwn(payload, 'title')) {
    const rawTitle = payload.title;
    if (typeof rawTitle !== 'string' || !rawTitle.trim()) {
      errors.push({ field: 'title', message: 'Title is required' });
    } else {
      const trimmed = rawTitle.trim();
      if (trimmed.length > MAX_TITLE_LENGTH) {
        errors.push({
          field: 'title',
          message: `Title must be at most ${MAX_TITLE_LENGTH} characters`,
        });
      } else {
        data.title = trimmed;
      }
    }
  }

  // releaseYear
  if (Object.hasOwn(payload, 'releaseYear') && payload.releaseYear !== undefined) {
    const val = validateOptionalInt(
      payload.releaseYear,
      'releaseYear',
      MIN_RELEASE_YEAR,
      maxYear,
      errors,
      `Must be an integer between ${MIN_RELEASE_YEAR} and ${maxYear}`
    );
    if (val !== undefined) data.releaseYear = val;
  }

  // genre
  if (Object.hasOwn(payload, 'genre') && payload.genre !== undefined) {
    const rawGenre = payload.genre;
    if (rawGenre === null || rawGenre === '') {
      data.genre = null;
    } else if (typeof rawGenre !== 'string' || !MOVIE_GENRES.includes(rawGenre.trim())) {
      errors.push({
        field: 'genre',
        message: `Must be one of: ${MOVIE_GENRES.join(', ')}`,
      });
    } else {
      data.genre = rawGenre.trim();
    }
  }

  // duration
  if (Object.hasOwn(payload, 'duration') && payload.duration !== undefined) {
    const val = validateOptionalInt(
      payload.duration,
      'duration',
      1,
      null,
      errors,
      'Must be a positive integer in minutes'
    );
    if (val !== undefined) data.duration = val;
  }

  // director
  if (Object.hasOwn(payload, 'director') && payload.director !== undefined) {
    const val = validateOptionalString(payload.director, 'director', MAX_DIRECTOR_LENGTH, errors);
    if (val !== undefined) data.director = val;
  }

  // posterUrl
  if (Object.hasOwn(payload, 'posterUrl') && payload.posterUrl !== undefined) {
    const val = validateOptionalString(
      payload.posterUrl,
      'posterUrl',
      MAX_POSTER_URL_LENGTH,
      errors
    );
    if (val !== undefined) {
      if (val !== null && !isValidHttpUrl(val)) {
        errors.push({ field: 'posterUrl', message: 'Must be a valid http or https URL' });
      } else {
        data.posterUrl = val;
      }
    }
  }

  // description
  if (Object.hasOwn(payload, 'description') && payload.description !== undefined) {
    const val = validateOptionalString(
      payload.description,
      'description',
      MAX_DESCRIPTION_LENGTH,
      errors
    );
    if (val !== undefined) data.description = val;
  }

  // status
  if (Object.hasOwn(payload, 'status') && payload.status !== undefined) {
    if (typeof payload.status !== 'string' || !MOVIE_STATUSES.includes(payload.status)) {
      errors.push({
        field: 'status',
        message: `Must be one of: ${MOVIE_STATUSES.join(', ')}`,
      });
    } else {
      data.status = payload.status;
    }
  } else if (!isUpdate) {
    data.status = 'PLANNED';
  }

  // rating
  if (Object.hasOwn(payload, 'rating') && payload.rating !== undefined) {
    const val = validateOptionalInt(
      payload.rating,
      'rating',
      MIN_RATING,
      MAX_RATING,
      errors,
      `Must be an integer from ${MIN_RATING} to ${MAX_RATING}`
    );
    if (val !== undefined) data.rating = val;
  }

  // review
  if (Object.hasOwn(payload, 'review') && payload.review !== undefined) {
    const val = validateOptionalString(payload.review, 'review', MAX_REVIEW_LENGTH, errors);
    if (val !== undefined) data.review = val;
  }

  // isFavorite
  if (Object.hasOwn(payload, 'isFavorite') && payload.isFavorite !== undefined) {
    if (typeof payload.isFavorite !== 'boolean') {
      errors.push({ field: 'isFavorite', message: 'Must be a boolean' });
    } else {
      data.isFavorite = payload.isFavorite;
    }
  } else if (!isUpdate) {
    data.isFavorite = false;
  }

  // watchedDate
  if (Object.hasOwn(payload, 'watchedDate') && payload.watchedDate !== undefined) {
    const rawDate = payload.watchedDate;
    if (rawDate === null || rawDate === '') {
      data.watchedDate = null;
    } else if (!isValidCalendarDate(rawDate)) {
      errors.push({ field: 'watchedDate', message: 'Must be a valid date in YYYY-MM-DD format' });
    } else if (rawDate > getTodayDateString()) {
      errors.push({ field: 'watchedDate', message: 'Watched date cannot be in the future' });
    } else {
      data.watchedDate = rawDate;
    }
  }

  if (errors.length > 0) {
    throw new ValidationError(errors);
  }

  return data;
}

export function validateCreateMovie(payload) {
  return validateMovieFields(payload, { isUpdate: false });
}

export function validateUpdateMovie(payload) {
  return validateMovieFields(payload, { isUpdate: true });
}

export function validateListQuery(query = {}) {
  const errors = [];
  const filters = {
    search: '',
    genre: null,
    year: null,
    statuses: null,
    minRating: null,
    favorite: null,
    sort: 'addedDate',
    order: 'desc',
  };

  if (typeof query.search === 'string' && query.search.trim()) {
    filters.search = query.search.trim();
  }

  if (query.genre !== undefined && query.genre !== '') {
    if (typeof query.genre !== 'string' || !MOVIE_GENRES.includes(query.genre.trim())) {
      errors.push({ field: 'genre', message: `Must be one of: ${MOVIE_GENRES.join(', ')}` });
    } else {
      filters.genre = query.genre.trim();
    }
  }

  if (query.year !== undefined && query.year !== '') {
    const parsedYear = Number(query.year);
    const maxYear = getMaxReleaseYear();
    if (!Number.isInteger(parsedYear) || parsedYear < MIN_RELEASE_YEAR || parsedYear > maxYear) {
      errors.push({
        field: 'year',
        message: `Must be an integer between ${MIN_RELEASE_YEAR} and ${maxYear}`,
      });
    } else {
      filters.year = parsedYear;
    }
  }

  if (query.status !== undefined && query.status !== '') {
    if (typeof query.status !== 'string') {
      errors.push({ field: 'status', message: 'Must be a comma-separated list of statuses' });
    } else {
      const parts = query.status
        .split(',')
        .map((part) => part.trim())
        .filter(Boolean);
      const invalid = parts.filter((part) => !MOVIE_STATUSES.includes(part));
      if (invalid.length > 0 || parts.length === 0) {
        errors.push({
          field: 'status',
          message: `Statuses must be from: ${MOVIE_STATUSES.join(', ')}`,
        });
      } else {
        filters.statuses = parts;
      }
    }
  }

  if (query.minRating !== undefined && query.minRating !== '') {
    const parsedMinRating = Number(query.minRating);
    if (
      !Number.isInteger(parsedMinRating) ||
      parsedMinRating < MIN_RATING ||
      parsedMinRating > MAX_RATING
    ) {
      errors.push({
        field: 'minRating',
        message: `Must be an integer from ${MIN_RATING} to ${MAX_RATING}`,
      });
    } else {
      filters.minRating = parsedMinRating;
    }
  }

  if (query.favorite !== undefined && query.favorite !== '') {
    if (query.favorite === 'true') {
      filters.favorite = true;
    } else if (query.favorite === 'false') {
      filters.favorite = false;
    } else {
      errors.push({ field: 'favorite', message: 'Must be "true" or "false"' });
    }
  }

  if (query.sort !== undefined && query.sort !== '') {
    if (typeof query.sort !== 'string' || !ALLOWED_SORT_FIELDS.includes(query.sort)) {
      errors.push({
        field: 'sort',
        message: `Must be one of: ${ALLOWED_SORT_FIELDS.join(', ')}`,
      });
    } else {
      filters.sort = query.sort;
    }
  }

  if (query.order !== undefined && query.order !== '') {
    if (typeof query.order !== 'string' || !ALLOWED_SORT_ORDERS.includes(query.order)) {
      errors.push({ field: 'order', message: 'Must be "asc" or "desc"' });
    } else {
      filters.order = query.order;
    }
  }

  if (errors.length > 0) {
    throw new ValidationError(errors, 'Invalid query parameters');
  }

  return filters;
}
