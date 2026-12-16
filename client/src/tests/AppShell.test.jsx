import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { ToastProvider } from '../components/ui/ToastProvider.jsx';
import { AppRoutes } from '../App.jsx';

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
  it('renders every defined route and the 404 fallback', () => {
    const cases = [
      { path: '/', heading: /Dashboard/i },
      { path: '/movies', heading: /All Movies/i },
      { path: '/watchlist', heading: /Watchlist/i },
      { path: '/watched', heading: /Watched/i },
      { path: '/favorites', heading: /Favorites/i },
      { path: '/movies/new', heading: /Movie Form/i },
      { path: '/movies/abc-123', heading: /Movie Details/i },
      { path: '/movies/abc-123/edit', heading: /Movie Form/i },
      { path: '/statistics', heading: /Statistics/i },
      { path: '/unknown-route', heading: /Page not found/i },
    ];

    for (const testCase of cases) {
      const { unmount } = renderAt(testCase.path);
      expect(screen.getByRole('heading', { name: testCase.heading })).toBeInTheDocument();
      unmount();
    }
  });
});
