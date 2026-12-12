import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { TixoraLogo } from './TixoraLogo';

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
      ? 'px-3.5 py-1.5 rounded-full bg-[#E8BD59] text-[#0B0D0C] font-semibold transition'
      : 'px-3.5 py-1.5 rounded-full text-[#92938D] hover:text-[#F7F5EF] transition';

  return (
    <nav className="bg-[#0B0D0C]/95 backdrop-blur border-b border-[#2A2D2B] sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-24">
          <Link to="/events" className="flex items-center -ml-5">
            <TixoraLogo size="sm" />
          </Link>

          <div className="hidden md:flex items-center gap-2 bg-[#171A18] border border-[#2A2D2B] rounded-full p-1 text-xs">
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

        <div className="hidden md:flex items-center gap-3">
          <div className="text-xs bg-[#171A18] border border-[#2A2D2B] px-3.5 py-1.5 rounded-full text-[#F7F5EF]">
            <span className="font-medium">{user?.name}</span>
            <span className="mx-1.5 text-[#92938D]">·</span>
            <span className="uppercase tracking-wider text-[#E8BD59] font-semibold">
              {user?.role}
            </span>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-1.5 rounded-full text-xs font-semibold bg-[#171A18] hover:bg-[#2A2D2B] border border-[#2A2D2B] text-[#F7F5EF] transition"
          >
            Logout
          </button>
        </div>

        <button
          onClick={() => setMenuOpen((prev) => !prev)}
          className="md:hidden p-2 rounded-lg text-[#E8BD59] hover:bg-[#171A18]"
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
        <div className="md:hidden px-4 pb-4 space-y-2 border-t border-[#2A2D2B] pt-3 text-sm bg-[#0B0D0C]">
          <Link
            to="/events"
            onClick={() => setMenuOpen(false)}
            className="block py-1.5 text-[#F7F5EF] hover:text-[#E8BD59]"
          >
            Events
          </Link>
          <Link
            to="/bookings"
            onClick={() => setMenuOpen(false)}
            className="block py-1.5 text-[#F7F5EF] hover:text-[#E8BD59]"
          >
            My Bookings
          </Link>
          {isAdmin && (
            <Link
              to="/admin"
              onClick={() => setMenuOpen(false)}
              className="block py-1.5 text-[#E8BD59] font-medium"
            >
              Admin Console
            </Link>
          )}
          <div className="pt-2 border-t border-[#2A2D2B] flex items-center justify-between">
            <span className="text-xs text-[#92938D]">
              {user?.name} ({user?.role})
            </span>
            <button
              onClick={handleLogout}
              className="px-3 py-1 rounded-full bg-[#171A18] border border-[#2A2D2B] text-xs font-medium text-[#F7F5EF]"
            >
              Logout
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
