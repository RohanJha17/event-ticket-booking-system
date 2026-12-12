import { Link } from 'react-router-dom';
import { TixoraLogo } from './TixoraLogo';

export function Footer() {
  return (
    <footer className="bg-[#0B0D0C] border-t border-[#2A2D2B] mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand & About */}
          <div className="md:col-span-4 space-y-4">
            <Link to="/events" className="inline-flex items-center -ml-3">
              <TixoraLogo size="sm" />
            </Link>
            <p className="text-sm text-[#92938D] leading-relaxed max-w-sm">
              Your destination for curated concerts, conferences, sports, and
              theatre experiences—reserve seats in seconds with instant
              confirmation and flexible cancellation.
            </p>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-mono uppercase tracking-[0.14em] text-[#E8BD59] font-semibold">
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-sm text-[#92938D]">
              <li>
                <Link
                  to="/events"
                  className="hover:text-[#F7F5EF] transition"
                >
                  Upcoming Events
                </Link>
              </li>
              <li>
                <Link
                  to="/bookings"
                  className="hover:text-[#F7F5EF] transition"
                >
                  My Bookings
                </Link>
              </li>
              <li>
                <a
                  href="#how-it-works"
                  className="hover:text-[#F7F5EF] transition"
                >
                  How It Works
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-[#F7F5EF] transition">
                  FAQs
                </a>
              </li>
            </ul>
          </div>

          {/* Categories & Support */}
          <div className="md:col-span-5 space-y-3">
            <h4 className="text-xs font-mono uppercase tracking-[0.14em] text-[#E8BD59] font-semibold">
              Categories &amp; Support
            </h4>
            <div className="flex flex-wrap sm:flex-nowrap gap-1.5">
              {[
                { label: 'Concerts', icon: '🎵' },
                { label: 'Conferences', icon: '🎤' },
                { label: 'Sports', icon: '🏆' },
                { label: 'Theatre', icon: '🎭' },
              ].map((cat) => (
                <Link
                  key={cat.label}
                  to="/events"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#171A18] border border-[#E8BD59]/30 text-[11px] font-medium text-[#F7F5EF] hover:border-[#E8BD59] hover:bg-[#E8BD59]/15 hover:text-[#E8BD59] transition whitespace-nowrap"
                >
                  <span className="text-[11px]">{cat.icon}</span>
                  <span>{cat.label}</span>
                </Link>
              ))}
            </div>
            <p className="text-xs text-[#92938D] pt-2">
              Need help with a reservation?{' '}
              <span className="text-[#F7F5EF] font-medium">
                support@tixora.app
              </span>
            </p>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#2A2D2B] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#92938D]">
          <span>
            © {new Date().getFullYear()} Tixora. All rights reserved.
          </span>
          <span>Instant Digital Ticketing · Built with Clean Architecture</span>
        </div>
      </div>
    </footer>
  );
}
