import { useCallback, useEffect, useState } from 'react';
import { moviesApi } from '../api/moviesApi.js';
import { getApiError } from '../api/client.js';
import { useToast } from './useToast.js';
import { STATUS_CONFIG } from '../utils/formatters.js';

export function useMoviesCollection(queryParams) {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updatingIds, setUpdatingIds] = useState({});
  const { showToast } = useToast();

  const serializedParams = JSON.stringify(queryParams || {});

  const fetchMovies = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const parsed = JSON.parse(serializedParams);
      const data = await moviesApi.list(parsed);
      setMovies(data);
    } catch (err) {
      setError(getApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [serializedParams]);

  useEffect(() => {
    fetchMovies();
  }, [fetchMovies]);

  const setMovieUpdating = useCallback((id, value) => {
    setUpdatingIds((prev) => {
      if (value) return { ...prev, [id]: true };
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  }, []);

  const toggleFavorite = useCallback(
    async (movie, { removeOnUnfavorite = false } = {}) => {
      const nextFavorite = !movie.isFavorite;
      setMovieUpdating(movie.id, true);
      try {
        const updated = await moviesApi.update(movie.id, { isFavorite: nextFavorite });
        setMovies((prev) => {
          if (removeOnUnfavorite && !updated.isFavorite) {
            return prev.filter((item) => item.id !== movie.id);
          }
          return prev.map((item) => (item.id === movie.id ? updated : item));
        });
        showToast(
          nextFavorite
            ? `Added "${movie.title}" to favorites`
            : `Removed "${movie.title}" from favorites`,
          'success'
        );
      } catch (err) {
        showToast(getApiError(err).message, 'error');
      } finally {
        setMovieUpdating(movie.id, false);
      }
    },
    [setMovieUpdating, showToast]
  );

  const changeStatus = useCallback(
    async (movie, nextStatus, { allowedStatuses = null } = {}) => {
      setMovieUpdating(movie.id, true);
      try {
        const updated = await moviesApi.update(movie.id, { status: nextStatus });
        setMovies((prev) => {
          if (allowedStatuses && !allowedStatuses.includes(updated.status)) {
            return prev.filter((item) => item.id !== movie.id);
          }
          return prev.map((item) => (item.id === movie.id ? updated : item));
        });
        const label = STATUS_CONFIG[nextStatus]?.label || nextStatus;
        showToast(`Marked "${movie.title}" as ${label}`, 'success');
      } catch (err) {
        showToast(getApiError(err).message, 'error');
      } finally {
        setMovieUpdating(movie.id, false);
      }
    },
    [setMovieUpdating, showToast]
  );

  return {
    movies,
    loading,
    error,
    updatingIds,
    reload: fetchMovies,
    toggleFavorite,
    changeStatus,
  };
}
