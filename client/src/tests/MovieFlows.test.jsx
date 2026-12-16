import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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

describe('Movie frontend flows', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('validates form inputs inline before calling create API', async () => {
    const user = userEvent.setup();
    renderApp(['/movies/new']);

    await user.click(screen.getByRole('button', { name: /Add Movie/i }));
    expect(screen.getByText(/Title is required/i)).toBeInTheDocument();
    expect(moviesApi.create).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText(/Title/i), 'Inception');
    await user.type(screen.getByLabelText(/Poster URL/i), 'not-a-valid-url');
    await user.click(screen.getByRole('button', { name: /Add Movie/i }));

    expect(screen.getByText(/Poster URL must be a valid http or https URL/i)).toBeInTheDocument();
    expect(moviesApi.create).not.toHaveBeenCalled();
  });

  it('adds a new movie, disables submit while saving, and navigates to details', async () => {
    const user = userEvent.setup();
    let resolveCreate;
    moviesApi.create.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveCreate = resolve;
        })
    );
    moviesApi.getById.mockResolvedValue({
      id: 'movie-1',
      title: 'Arrival',
      releaseYear: 2016,
      genre: 'Sci-Fi',
      duration: 116,
      director: 'Denis Villeneuve',
      posterUrl: null,
      description: 'Linguist communicates with aliens.',
      status: 'PLANNED',
      rating: null,
      review: null,
      isFavorite: false,
      addedDate: '2026-12-16T09:00:00.000Z',
      watchedDate: null,
    });

    renderApp(['/movies/new']);

    await user.type(screen.getByLabelText(/Title/i), 'Arrival');
    await user.type(screen.getByLabelText(/Release Year/i), '2016');
    await user.selectOptions(screen.getByLabelText(/Genre/i), 'Sci-Fi');
    await user.type(screen.getByLabelText(/Duration/i), '116');

    await user.click(screen.getByRole('button', { name: /Add Movie/i }));

    const savingBtn = screen.getByRole('button', { name: /Saving/i });
    expect(savingBtn).toBeDisabled();

    resolveCreate({
      id: 'movie-1',
      title: 'Arrival',
      releaseYear: 2016,
      genre: 'Sci-Fi',
      duration: 116,
      status: 'PLANNED',
      isFavorite: false,
      addedDate: '2026-12-16T09:00:00.000Z',
      watchedDate: null,
    });

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Arrival' })).toBeInTheDocument();
    });
    expect(moviesApi.create).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Arrival',
        releaseYear: 2016,
        genre: 'Sci-Fi',
        duration: 116,
        status: 'PLANNED',
      })
    );
  });

  it('marks a movie as watched, rates it, and saves a review on the details page', async () => {
    const user = userEvent.setup();
    const baseMovie = {
      id: 'movie-2',
      title: 'Parasite',
      releaseYear: 2019,
      genre: 'Thriller',
      duration: 132,
      director: 'Bong Joon-ho',
      posterUrl: null,
      description: 'Class satire.',
      status: 'WATCHING',
      rating: null,
      review: null,
      isFavorite: false,
      addedDate: '2026-12-15T10:00:00.000Z',
      watchedDate: null,
    };

    moviesApi.getById.mockResolvedValue(baseMovie);
    moviesApi.update
      .mockResolvedValueOnce({
        ...baseMovie,
        status: 'WATCHED',
        watchedDate: '2026-12-16',
      })
      .mockResolvedValueOnce({
        ...baseMovie,
        status: 'WATCHED',
        watchedDate: '2026-12-16',
        rating: 9,
      })
      .mockResolvedValueOnce({
        ...baseMovie,
        status: 'WATCHED',
        watchedDate: '2026-12-16',
        rating: 9,
        review: 'Masterpiece.',
      });

    renderApp(['/movies/movie-2']);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Parasite' })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Watched' }));
    await waitFor(() => {
      expect(moviesApi.update).toHaveBeenCalledWith('movie-2', { status: 'WATCHED' });
    });
    expect(screen.getByLabelText(/Watched Date/i)).toHaveValue('2026-12-16');

    await user.click(screen.getByRole('radio', { name: 'Rate 9 out of 10' }));
    await waitFor(() => {
      expect(moviesApi.update).toHaveBeenCalledWith('movie-2', { rating: 9 });
    });

    await user.type(screen.getByLabelText(/Your Review/i), 'Masterpiece.');
    await user.click(screen.getByRole('button', { name: /Save Review/i }));
    await waitFor(() => {
      expect(moviesApi.update).toHaveBeenCalledWith('movie-2', { review: 'Masterpiece.' });
    });
  });

  it('requires confirmation before deleting a movie', async () => {
    const user = userEvent.setup();
    const movie = {
      id: 'movie-3',
      title: 'Dune',
      releaseYear: 2021,
      genre: 'Sci-Fi',
      duration: 155,
      director: 'Denis Villeneuve',
      posterUrl: null,
      description: null,
      status: 'PLANNED',
      rating: null,
      review: null,
      isFavorite: false,
      addedDate: '2026-12-16T08:00:00.000Z',
      watchedDate: null,
    };

    moviesApi.getById.mockResolvedValue(movie);
    moviesApi.remove.mockResolvedValue(undefined);
    moviesApi.list.mockResolvedValue([]);

    renderApp(['/movies/movie-3']);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Dune' })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /Delete/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    // Cancel leaves movie intact
    await user.click(screen.getByRole('button', { name: /Cancel/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(moviesApi.remove).not.toHaveBeenCalled();

    // Confirm deletes movie and redirects to /movies
    await user.click(screen.getByRole('button', { name: /Delete/i }));
    await user.click(screen.getByRole('button', { name: /Delete Movie/i }));

    await waitFor(() => {
      expect(moviesApi.remove).toHaveBeenCalledWith('movie-3');
    });
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /All Movies/i })).toBeInTheDocument();
    });
  });

  it('applies and clears filters on All Movies page', async () => {
    const user = userEvent.setup();
    moviesApi.list.mockResolvedValue([
      {
        id: 'm-1',
        title: 'The Matrix',
        releaseYear: 1999,
        genre: 'Sci-Fi',
        duration: 136,
        status: 'WATCHED',
        rating: 9,
        isFavorite: true,
        posterUrl: null,
      },
    ]);

    renderApp(['/movies']);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'The Matrix' })).toBeInTheDocument();
    });

    await user.selectOptions(screen.getByLabelText(/Genre/i), 'Sci-Fi');
    await waitFor(() => {
      expect(moviesApi.list).toHaveBeenLastCalledWith(
        expect.objectContaining({ genre: 'Sci-Fi' })
      );
    });

    await user.click(screen.getByRole('button', { name: /Clear filters/i }));
    await waitFor(() => {
      expect(moviesApi.list).toHaveBeenLastCalledWith(
        expect.objectContaining({ sort: 'addedDate', order: 'desc' })
      );
    });
  });
});
