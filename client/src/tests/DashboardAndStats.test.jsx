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

function renderRoute(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <ToastProvider>
        <AppRoutes />
      </ToastProvider>
    </MemoryRouter>
  );
}

describe('Dashboard and Statistics pages', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('displays live summary metrics and recent movies on Dashboard', async () => {
    statisticsApi.get.mockResolvedValue({
      totalMovies: 5,
      statusCounts: { PLANNED: 2, WATCHING: 1, WATCHED: 2 },
      favoriteCount: 2,
      ratedCount: 2,
      averageRating: 8.5,
      genreDistribution: [{ genre: 'Sci-Fi', count: 3 }],
      watchedPerMonth: [],
      totalWatchTimeMinutes: 260,
      watchedWithDurationCount: 2,
      averageDurationMinutes: 130,
      completionRate: 40,
      topGenre: 'Sci-Fi',
      ratingDistribution: [],
    });

    moviesApi.list.mockResolvedValue([
      {
        id: 'm1',
        title: 'Inception',
        releaseYear: 2010,
        genre: 'Sci-Fi',
        duration: 148,
        status: 'WATCHED',
        rating: 9,
        isFavorite: true,
        posterUrl: null,
      },
    ]);

    renderRoute('/');

    await waitFor(() => {
      expect(screen.getByText('8.5/10')).toBeInTheDocument();
    });
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('2 planned · 1 watching')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Inception' })).toBeInTheDocument();
  });

  it('displays formatted watch time, insights, and charts on Statistics page', async () => {
    statisticsApi.get.mockResolvedValue({
      totalMovies: 4,
      statusCounts: { PLANNED: 1, WATCHING: 1, WATCHED: 2 },
      favoriteCount: 1,
      ratedCount: 2,
      averageRating: 9,
      genreDistribution: [
        { genre: 'Sci-Fi', count: 3 },
        { genre: 'Drama', count: 1 },
      ],
      watchedPerMonth: [
        { month: '2026-11', label: 'Nov 2026', count: 1 },
        { month: '2026-12', label: 'Dec 2026', count: 1 },
      ],
      totalWatchTimeMinutes: 275,
      watchedWithDurationCount: 2,
      averageDurationMinutes: 138,
      completionRate: 50,
      topGenre: 'Sci-Fi',
      ratingDistribution: [],
    });

    renderRoute('/statistics');

    await waitFor(() => {
      expect(screen.getByText('4h 35m')).toBeInTheDocument();
    });
    expect(screen.getByText('9/10')).toBeInTheDocument();
    expect(screen.getByText('Sci-Fi')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Genre Distribution' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Viewing Activity (Last 12 Months)' })
    ).toBeInTheDocument();
  });

  it('shows friendly empty state on Statistics when collection is empty', async () => {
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

    renderRoute('/statistics');

    await waitFor(() => {
      expect(screen.getByText('No statistics yet')).toBeInTheDocument();
    });
  });
});
