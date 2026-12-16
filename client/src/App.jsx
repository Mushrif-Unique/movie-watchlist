import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './components/ui/ToastProvider.jsx';
import { AppLayout } from './components/layout/AppLayout.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { MoviesPage } from './pages/MoviesPage.jsx';
import { WatchlistPage } from './pages/WatchlistPage.jsx';
import { WatchedPage } from './pages/WatchedPage.jsx';
import { FavoritesPage } from './pages/FavoritesPage.jsx';
import { MovieDetailsPage } from './pages/MovieDetailsPage.jsx';
import { MovieFormPage } from './pages/MovieFormPage.jsx';
import { StatisticsPage } from './pages/StatisticsPage.jsx';
import { NotFoundPage } from './pages/NotFoundPage.jsx';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/movies" element={<MoviesPage />} />
        <Route path="/movies/new" element={<MovieFormPage />} />
        <Route path="/movies/:id" element={<MovieDetailsPage />} />
        <Route path="/movies/:id/edit" element={<MovieFormPage />} />
        <Route path="/watchlist" element={<WatchlistPage />} />
        <Route path="/watched" element={<WatchedPage />} />
        <Route path="/favorites" element={<FavoritesPage />} />
        <Route path="/statistics" element={<StatisticsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AppRoutes />
      </ToastProvider>
    </BrowserRouter>
  );
}
