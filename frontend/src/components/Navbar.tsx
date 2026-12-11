import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  if (!isAuthenticated) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinkClass = (path: string) =>
    location.pathname === path
      ? 'text-emerald-300 font-semibold border-b-2 border-emerald-400 pb-0.5'
      : 'text-emerald-100/85 hover:text-white transition';

  return (
    <nav className="bg-emerald-950 text-white border-b border-emerald-900 sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link
            to="/events"
            className="text-xl font-bold tracking-tight text-emerald-400 flex items-center gap-2"
          >
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-400" />
            EventBook
          </Link>

          <div className="hidden md:flex items-center gap-6 text-sm">
            <Link to="/events" className={navLinkClass('/events')}>
              Events
            </Link>
            <Link to="/bookings" className={navLinkClass('/bookings')}>
              My Bookings
            </Link>
            {isAdmin && (
              <Link to="/admin" className={navLinkClass('/admin')}>
                Admin Console
              </Link>
            )}
          </div>
        </div>

        <div className="hidden md:flex items-center gap-4">
          <div className="text-xs bg-emerald-900/80 border border-emerald-800 px-3 py-1.5 rounded-full text-emerald-100">
            <span className="font-medium">{user?.name}</span>
            <span className="mx-1.5 text-emerald-500">·</span>
            <span className="uppercase tracking-wider text-emerald-300 font-semibold">
              {user?.role}
            </span>
          </div>
          <button
            onClick={handleLogout}
            className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-emerald-900 hover:bg-emerald-800 border border-emerald-700 text-emerald-50 transition"
          >
            Logout
          </button>
        </div>

        <button
          onClick={() => setMenuOpen((prev) => !prev)}
          className="md:hidden p-2 rounded-lg text-emerald-200 hover:bg-emerald-900"
          aria-label="Toggle Menu"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d={menuOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'}
            />
          </svg>
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden px-4 pb-4 space-y-2 border-t border-emerald-900 pt-3 text-sm">
          <Link
            to="/events"
            onClick={() => setMenuOpen(false)}
            className="block py-1.5 text-emerald-100 hover:text-white"
          >
            Events
          </Link>
          <Link
            to="/bookings"
            onClick={() => setMenuOpen(false)}
            className="block py-1.5 text-emerald-100 hover:text-white"
          >
            My Bookings
          </Link>
          {isAdmin && (
            <Link
              to="/admin"
              onClick={() => setMenuOpen(false)}
              className="block py-1.5 text-emerald-300 font-medium"
            >
              Admin Console
            </Link>
          )}
          <div className="pt-2 border-t border-emerald-900 flex items-center justify-between">
            <span className="text-xs text-emerald-200">
              {user?.name} ({user?.role})
            </span>
            <button
              onClick={handleLogout}
              className="px-3 py-1 rounded-md bg-emerald-800 text-xs font-medium"
            >
              Logout
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
