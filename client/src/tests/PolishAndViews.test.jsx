import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '../components/ui/ToastProvider.jsx';
import { AppRoutes } from '../App.jsx';
import { moviesApi } from '../api/moviesApi.js';

vi.mock('../api/moviesApi.js', () => ({
  moviesApi: {
    list: vi.fn(),
    getById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
}));

function renderApp(initialEntries = ['/']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <ToastProvider>
        <AppRoutes />
      </ToastProvider>
    </MemoryRouter>
  );
}

describe('Watchlist, Watched, Favorites, Accessibility & Error States', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('supports quick status change on Watchlist page', async () => {
    const user = userEvent.setup();
    const plannedMovie = {
      id: 'w1',
      title: 'Dune: Part Two',
      releaseYear: 2024,
      genre: 'Sci-Fi',
      duration: 166,
      status: 'PLANNED',
      rating: null,
      isFavorite: false,
      posterUrl: null,
    };

    moviesApi.list.mockResolvedValue([plannedMovie]);
    moviesApi.update.mockResolvedValue({
      ...plannedMovie,
      status: 'WATCHED',
      watchedDate: '2026-12-16',
    });

    renderApp(['/watchlist']);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Dune: Part Two' })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /Mark Watched/i }));

    await waitFor(() => {
      expect(moviesApi.update).toHaveBeenCalledWith('w1', { status: 'WATCHED' });
    });
    expect(screen.queryByRole('heading', { name: 'Dune: Part Two' })).not.toBeInTheDocument();
  });

  it('shows watched date and rating on Watched page', async () => {
    moviesApi.list.mockResolvedValue([
      {
        id: 'wd1',
        title: 'Spirited Away',
        releaseYear: 2001,
        genre: 'Animation',
        duration: 125,
        status: 'WATCHED',
        rating: 9,
        review: 'Timeless.',
        isFavorite: true,
        posterUrl: null,
        watchedDate: '2026-12-10',
      },
    ]);

    renderApp(['/watched']);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Spirited Away' })).toBeInTheDocument();
    });
    expect(screen.getByText('Dec 10, 2026')).toBeInTheDocument();
    expect(screen.getByText('Rated 9/10')).toBeInTheDocument();
  });

  it('supports one-click unfavorite on Favorites page', async () => {
    const user = userEvent.setup();
    const favMovie = {
      id: 'f1',
      title: 'Arrival',
      releaseYear: 2016,
      genre: 'Sci-Fi',
      duration: 116,
      status: 'WATCHED',
      rating: 9,
      isFavorite: true,
      posterUrl: null,
    };

    moviesApi.list.mockResolvedValue([favMovie]);
    moviesApi.update.mockResolvedValue({ ...favMovie, isFavorite: false });

    renderApp(['/favorites']);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Arrival' })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /Remove from favorites/i }));

    await waitFor(() => {
      expect(moviesApi.update).toHaveBeenCalledWith('f1', { isFavorite: false });
    });
    expect(screen.queryByRole('heading', { name: 'Arrival' })).not.toBeInTheDocument();
  });

  it('shows error state with retry action when API fails', async () => {
    const user = userEvent.setup();
    moviesApi.list.mockRejectedValueOnce(new Error('Network down')).mockResolvedValueOnce([]);

    renderApp(['/movies']);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /Try again/i }));

    await waitFor(() => {
      expect(screen.getByText(/Your movie catalog is empty/i)).toBeInTheDocument();
    });
    expect(moviesApi.list).toHaveBeenCalledTimes(2);
  });

  it('falls back to placeholder artwork when poster image fails to load', async () => {
    moviesApi.list.mockResolvedValue([
      {
        id: 'p1',
        title: 'Broken Poster Film',
        releaseYear: 2022,
        genre: 'Drama',
        status: 'PLANNED',
        isFavorite: false,
        posterUrl: 'https://example.com/broken.jpg',
      },
    ]);

    renderApp(['/movies']);

    const img = await screen.findByAltText('Broken Poster Film poster');
    expect(screen.getAllByText('2022')).toHaveLength(1);
    fireEvent.error(img);

    expect(screen.queryByAltText('Broken Poster Film poster')).not.toBeInTheDocument();
    expect(screen.getAllByText('2022')).toHaveLength(2);
  });

  it('restores filter state from URL query params on load', async () => {
    moviesApi.list.mockResolvedValue([]);

    renderApp(['/movies?genre=Drama&favorite=true&sort=rating&order=asc']);

    await waitFor(() => {
      expect(moviesApi.list).toHaveBeenCalledWith(
        expect.objectContaining({
          genre: 'Drama',
          favorite: 'true',
          sort: 'rating',
          order: 'asc',
        })
      );
    });
    expect(screen.getByLabelText(/Genre/i)).toHaveValue('Drama');
    expect(screen.getByRole('button', { name: 'Favorites' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });

  it('opens and closes the accessible mobile navigation drawer via Escape', async () => {
    const user = userEvent.setup();
    moviesApi.list.mockResolvedValue([]);

    renderApp(['/movies']);

    const menuBtn = screen.getByRole('button', { name: /Open navigation menu/i });
    expect(menuBtn).toHaveAttribute('aria-expanded', 'false');

    await user.click(menuBtn);
    expect(menuBtn).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('dialog', { name: /Navigation menu/i })).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: /Navigation menu/i })).not.toBeInTheDocument();
  });
});
