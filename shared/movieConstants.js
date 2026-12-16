export const MOVIE_GENRES = [
  'Action',
  'Adventure',
  'Animation',
  'Comedy',
  'Crime',
  'Documentary',
  'Drama',
  'Fantasy',
  'Horror',
  'Mystery',
  'Romance',
  'Sci-Fi',
  'Thriller',
  'Western',
  'Other',
];

export const MOVIE_STATUSES = ['PLANNED', 'WATCHING', 'WATCHED'];

export const MIN_RELEASE_YEAR = 1888;
export const MAX_TITLE_LENGTH = 200;
export const MAX_DESCRIPTION_LENGTH = 2000;
export const MAX_REVIEW_LENGTH = 5000;
export const MIN_RATING = 1;
export const MAX_RATING = 10;

export function getMaxReleaseYear() {
  return new Date().getFullYear() + 5;
}
