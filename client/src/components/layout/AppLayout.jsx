import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  BarChart3,
  Bookmark,
  CheckCircle2,
  Clapperboard,
  Film,
  Heart,
  LayoutDashboard,
  Menu,
  Plus,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/movies', label: 'All Movies', icon: Film },
  { to: '/watchlist', label: 'Watchlist', icon: Bookmark },
  { to: '/watched', label: 'Watched', icon: CheckCircle2 },
  { to: '/favorites', label: 'Favorites', icon: Heart },
  { to: '/statistics', label: 'Statistics', icon: BarChart3 },
];

const MOBILE_BOTTOM_ITEMS = [
  { to: '/', label: 'Home', icon: LayoutDashboard, end: true },
  { to: '/movies', label: 'Movies', icon: Film },
  { to: '/watchlist', label: 'Watchlist', icon: Bookmark },
  { to: '/statistics', label: 'Stats', icon: BarChart3 },
];

function NavLinksList({ onNavigate }) {
  return (
    <nav aria-label="Main navigation" className="flex flex-col gap-1">
      {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              isActive
                ? 'bg-primary text-text shadow-sm'
                : 'text-text/75 hover:bg-text/10 hover:text-text'
            }`
          }
        >
          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

export function AppLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeDrawerBtnRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    closeDrawerBtnRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [drawerOpen]);

  return (
    <div className="min-h-screen bg-background text-text overflow-x-hidden">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-text"
      >
        Skip to content
      </a>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-60 lg:w-64 md:flex-col md:fixed md:inset-y-0 bg-surface border-r border-text/10">
        <div className="flex items-center gap-2.5 px-5 py-5 border-b border-text/10">
          <div className="rounded-lg bg-primary p-2 text-text">
            <Clapperboard className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <Link to="/" className="text-lg font-bold tracking-tight text-text">
              CineLog
            </Link>
            <p className="text-xs text-text/60">Personal Watchlist</p>
          </div>
        </div>

        <div className="p-4">
          <Link
            to="/movies/new"
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-text hover:bg-primary/90 transition-colors shadow-sm"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Movie</span>
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto px-3 pb-4">
          <NavLinksList />
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between bg-surface/95 backdrop-blur-sm border-b border-text/10 px-4 py-3 md:hidden">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
            aria-controls="mobile-nav-drawer"
            className="rounded-lg p-2 text-text/80 hover:bg-text/10 hover:text-text"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <Link to="/" className="flex items-center gap-2">
            <span className="rounded-md bg-primary p-1.5 text-text">
              <Clapperboard className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-base font-bold tracking-tight">CineLog</span>
          </Link>
        </div>

        <Link
          to="/movies/new"
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-text hover:bg-primary/90 transition-colors"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add</span>
        </Link>
      </header>

      {/* Mobile Drawer */}
      {drawerOpen ? (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="fixed inset-0 bg-background/80 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <div
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            className="fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-surface border-r border-text/15 p-4 flex flex-col shadow-2xl"
          >
            <div className="flex items-center justify-between pb-4 border-b border-text/10">
              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-primary p-1.5 text-text">
                  <Clapperboard className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-lg font-bold">CineLog</span>
              </div>
              <button
                ref={closeDrawerBtnRef}
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-lg p-1.5 text-text/75 hover:bg-text/10 hover:text-text"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4">
              <Link
                to="/movies/new"
                onClick={() => setDrawerOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-text hover:bg-primary/90 transition-colors"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Movie</span>
              </Link>
            </div>

            <div className="mt-4 flex-1 overflow-y-auto">
              <NavLinksList onNavigate={() => setDrawerOpen(false)} />
            </div>
          </div>
        </div>
      ) : null}

      {/* Main Content */}
      <div className="md:pl-60 lg:pl-64">
        <main
          id="main-content"
          className="mx-auto max-w-7xl px-4 py-6 pb-24 sm:px-6 lg:px-8 md:pb-10"
        >
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile quick navigation"
        className="fixed bottom-0 inset-x-0 z-30 grid grid-cols-5 bg-surface/95 backdrop-blur-sm border-t border-text/10 md:hidden"
      >
        {MOBILE_BOTTOM_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-1 py-2 text-[11px] font-medium transition-colors ${
                isActive ? 'text-primary' : 'text-text/70 hover:text-text'
              }`
            }
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
        <NavLink
          to="/favorites"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-1 py-2 text-[11px] font-medium transition-colors ${
              isActive ? 'text-primary' : 'text-text/70 hover:text-text'
            }`
          }
        >
          <Heart className="h-4 w-4" aria-hidden="true" />
          <span>Favorites</span>
        </NavLink>
      </nav>
    </div>
  );
}
