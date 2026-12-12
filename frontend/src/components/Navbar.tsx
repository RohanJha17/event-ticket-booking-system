import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { TixoraLogo } from './TixoraLogo';
import { ChangePasswordModal } from './ChangePasswordModal';

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const onAuthPage =
    location.pathname === '/login' || location.pathname === '/register';
  if (onAuthPage) return null;

  if (!isAuthenticated) {
    return (
      <nav className="bg-[#0B0D0C]/95 backdrop-blur border-b border-[#2A2D2B] sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/events" className="flex items-center -ml-5">
            <TixoraLogo size="sm" />
          </Link>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="px-4 py-1.5 rounded-full text-xs font-semibold bg-[#171A18] hover:bg-[#2A2D2B] border border-[#2A2D2B] text-[#F7F5EF] transition"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-5 py-1.5 rounded-full text-xs font-semibold bg-gradient-to-r from-[#E8BD59] to-[#F5D477] hover:brightness-105 text-[#0B0D0C] transition shadow-sm"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>
    );
  }

  const handleLogout = () => {
    setDropdownOpen(false);
    logout();
    navigate('/login');
  };

  const navLinkClass = (path: string) =>
    location.pathname === path
      ? 'px-3.5 py-1.5 rounded-full bg-[#E8BD59] text-[#0B0D0C] font-semibold transition'
      : 'px-3.5 py-1.5 rounded-full text-[#92938D] hover:text-[#F7F5EF] transition';

  const onAdminRoute = location.pathname.startsWith('/admin');

  return (
    <>
      <nav className="bg-[#0B0D0C]/95 backdrop-blur border-b border-[#2A2D2B] sticky top-0 z-40">
      <div
        className={`${
          onAdminRoute ? 'max-w-7xl' : 'max-w-6xl'
        } mx-auto px-4 sm:px-6 h-16 flex items-center justify-between`}
      >
        <div className="flex items-center gap-24">
          <Link
            to={isAdmin ? '/admin' : '/events'}
            className="flex items-center -ml-5"
          >
            <TixoraLogo size="sm" />
          </Link>

          {/* User Navbar Links (hidden for Admin so Admin Navbar stays clean with Logo + Account Dropdown + Logout) */}
          {!isAdmin && (
            <div className="hidden md:flex items-center gap-2 bg-[#171A18] border border-[#2A2D2B] rounded-full p-1 text-xs">
              <Link to="/events" className={navLinkClass('/events')}>
                Events
              </Link>
              <Link to="/bookings" className={navLinkClass('/bookings')}>
                My Bookings
              </Link>
            </div>
          )}
        </div>

        {/* Right Side: Account Dropdown + Logout */}
        <div className="hidden md:flex items-center gap-3" ref={dropdownRef}>
          <div className="relative">
            <button
              type="button"
              onClick={() => setDropdownOpen((prev) => !prev)}
              className="flex items-center gap-2.5 text-xs bg-[#171A18] hover:border-[#E8BD59]/60 border border-[#2A2D2B] px-3.5 py-1.5 rounded-full text-[#F7F5EF] transition"
            >
              <span className="w-5 h-5 rounded-full bg-[#E8BD59] text-[#0B0D0C] font-bold flex items-center justify-center text-[11px]">
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </span>
              <span className="font-medium">{user?.name}</span>
              <span className="uppercase tracking-wider text-[#E8BD59] font-semibold text-[10px]">
                {user?.role}
              </span>
              <svg
                className={`w-3.5 h-3.5 text-[#92938D] transition-transform ${
                  dropdownOpen ? 'rotate-180' : ''
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-[#171A18] border border-[#2A2D2B] rounded-2xl shadow-2xl p-4 z-50 space-y-3">
                <div className="pb-3 border-b border-[#2A2D2B]">
                  <p className="text-xs uppercase tracking-wider text-[#92938D] font-semibold">
                    Account Info
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#F7F5EF]">
                    {user?.name}
                  </p>
                  <p className="text-xs text-[#92938D] truncate">
                    {user?.email}
                  </p>
                  <span className="mt-2 inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-[#E8BD59]/15 text-[#E8BD59] border border-[#E8BD59]/30">
                    Role: {user?.role}
                  </span>
                </div>

                <div className="space-y-1 text-xs">
                  {!isAdmin && (
                    <>
                      <Link
                        to="/events"
                        onClick={() => setDropdownOpen(false)}
                        className="block px-3 py-2 rounded-xl text-[#F7F5EF] hover:bg-[#0B0D0C] transition"
                      >
                        Browse Events
                      </Link>
                      <Link
                        to="/bookings"
                        onClick={() => setDropdownOpen(false)}
                        className="block px-3 py-2 rounded-xl text-[#F7F5EF] hover:bg-[#0B0D0C] transition"
                      >
                        My Bookings
                      </Link>
                    </>
                  )}
                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setDropdownOpen(false)}
                      className="block px-3 py-2 rounded-xl text-[#F7F5EF] hover:bg-[#0B0D0C] transition"
                    >
                      Admin Dashboard
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setDropdownOpen(false);
                      setShowPasswordModal(true);
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl text-[#E8BD59] hover:bg-[#0B0D0C] font-medium transition"
                  >
                    Update Password
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full text-left px-3 py-2 rounded-xl text-rose-300 hover:bg-rose-500/15 font-semibold transition"
                  >
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            onClick={handleLogout}
            className="px-4 py-1.5 rounded-full text-xs font-semibold bg-[#E8BD59] hover:bg-[#F5D477] text-[#0B0D0C] transition shadow-sm"
          >
            Logout
          </button>
        </div>

        <button
          onClick={() => setMenuOpen((prev) => !prev)}
          className="md:hidden p-2 rounded-lg text-[#E8BD59] hover:bg-[#171A18]"
          aria-label="Toggle Menu"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d={
                menuOpen
                  ? 'M6 18L18 6M6 6l12 12'
                  : 'M4 6h16M4 12h16M4 18h16'
              }
            />
          </svg>
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden px-4 pb-4 space-y-2 border-t border-[#2A2D2B] pt-3 text-sm bg-[#0B0D0C]">
          {isAdmin ? (
            <>
              <Link
                to="/admin"
                onClick={() => setMenuOpen(false)}
                className="block py-1.5 text-[#E8BD59] font-medium"
              >
                Admin Panel
              </Link>
              <Link
                to="/events"
                onClick={() => setMenuOpen(false)}
                className="block py-1.5 text-[#F7F5EF]"
              >
                Public Events View
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/events"
                onClick={() => setMenuOpen(false)}
                className="block py-1.5 text-[#F7F5EF]"
              >
                Events
              </Link>
              <Link
                to="/bookings"
                onClick={() => setMenuOpen(false)}
                className="block py-1.5 text-[#F7F5EF]"
              >
                My Bookings
              </Link>
            </>
          )}
          <div className="pt-2 border-t border-[#2A2D2B] flex items-center justify-between">
            <div className="text-xs text-[#92938D]">
              <div className="text-[#F7F5EF] font-semibold">{user?.name}</div>
              <div>{user?.email}</div>
            </div>
            <button
              onClick={handleLogout}
              className="px-3 py-1 rounded-full bg-[#171A18] border border-[#2A2D2B] text-xs font-medium text-rose-300"
            >
              Logout
            </button>
          </div>
        </div>
      )}
      </nav>
      {showPasswordModal && (
        <ChangePasswordModal onClose={() => setShowPasswordModal(false)} />
      )}
    </>
  );
}
