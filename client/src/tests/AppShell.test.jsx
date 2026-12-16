import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '../components/ui/ToastProvider.jsx';
import { AppRoutes } from '../App.jsx';
import { moviesApi } from '../api/moviesApi.js';
import { statisticsApi } from '../api/statisticsApi.js';

vi.mock('../api/moviesApi.js', () => ({
  moviesApi: {
    list: vi.fn(),
    getById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
}));

vi.mock('../api/statisticsApi.js', () => ({
  statisticsApi: {
    get: vi.fn(),
  },
}));

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <ToastProvider>
        <AppRoutes />
      </ToastProvider>
    </MemoryRouter>
  );
}

describe('App Shell routing', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    moviesApi.list.mockResolvedValue([]);
    moviesApi.getById.mockResolvedValue({
      id: 'abc-123',
      title: 'Sample Movie',
      releaseYear: 2020,
      genre: 'Drama',
      duration: 110,
      director: null,
      posterUrl: null,
      description: null,
      status: 'PLANNED',
      rating: null,
      review: null,
      isFavorite: false,
      addedDate: '2026-12-16T00:00:00.000Z',
      watchedDate: null,
    });
    statisticsApi.get.mockResolvedValue({
      totalMovies: 0,
      statusCounts: { PLANNED: 0, WATCHING: 0, WATCHED: 0 },
      favoriteCount: 0,
      ratedCount: 0,
      averageRating: null,
      genreDistribution: [],
      watchedPerMonth: [],
      totalWatchTimeMinutes: 0,
      watchedWithDurationCount: 0,
      averageDurationMinutes: null,
      completionRate: 0,
      topGenre: null,
      ratingDistribution: [],
    });
  });

  it('renders every defined route and the 404 fallback', async () => {
    const cases = [
      { path: '/', heading: /Dashboard/i },
      { path: '/movies', heading: /All Movies/i },
      { path: '/watchlist', heading: /Watchlist/i },
      { path: '/watched', heading: /Watched/i },
      { path: '/favorites', heading: /Favorites/i },
      { path: '/movies/new', heading: /Add Movie/i },
      { path: '/movies/abc-123', heading: /Sample Movie/i },
      { path: '/movies/abc-123/edit', heading: /Edit Movie/i },
      { path: '/statistics', heading: /Statistics/i },
      { path: '/unknown-route', heading: /Page not found/i },
    ];

    for (const testCase of cases) {
      const { unmount } = renderAt(testCase.path);
      await waitFor(() => {
        expect(screen.getByRole('heading', { name: testCase.heading })).toBeInTheDocument();
      });
      unmount();
    }
  });
});
