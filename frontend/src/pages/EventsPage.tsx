import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  fetchPublicUpcomingEvents,
  fetchUpcomingEvents,
  searchEvents,
  searchPublicEvents,
} from '../api/eventApi';
import { bookTickets } from '../api/bookingApi';
import { useAuth } from '../context/AuthContext';
import { EventItem } from '../types';
import { EventCard } from '../components/EventCard';
import { BookingModal } from '../components/BookingModal';
import { SectionHeader } from '../components/SectionHeader';
import { Footer } from '../components/Footer';

const CATEGORIES = ['all', 'concert', 'conference', 'sports', 'theatre'];

const FAQS = [
  {
    q: 'Can I cancel my booking after confirmation?',
    a: 'Yes! You can cancel any confirmed booking from the "My Bookings" page anytime before the event starts. Your seats are automatically returned to the event inventory.',
  },
  {
    q: 'Why is the "Book Tickets" button disabled on some events?',
    a: 'Booking is disabled automatically if an event is sold out (0 seats remaining) or if the event date and time have already passed.',
  },
  {
    q: 'Can I book multiple tickets in a single reservation?',
    a: 'Yes, you can choose any whole number of tickets from 1 up to the currently available seats for that event.',
  },
];

export function EventsPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Filters
  const [name, setName] = useState('');
  const [venue, setVenue] = useState('');
  const [category, setCategory] = useState('all');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const loadUpcoming = async () => {
    setLoading(true);
    setError('');
    try {
      const list = isAuthenticated
        ? await fetchUpcomingEvents()
        : await fetchPublicUpcomingEvents();
      setEvents(list);
    } catch {
      setError('Failed to load upcoming events.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadUpcoming();
  }, [isAuthenticated]);

  const handleSearch = async (e?: React.FormEvent, nextCategory?: string) => {
    e?.preventDefault();
    const activeCat = nextCategory ?? category;
    const hasFilter =
      name ||
      venue ||
      (activeCat && activeCat !== 'all') ||
      minPrice ||
      maxPrice ||
      startDate ||
      endDate;

    if (!hasFilter) {
      await loadUpcoming();
      return;
    }

    setLoading(true);
    setError('');
    try {
      const filterPayload = {
        name: name || undefined,
        venue: venue || undefined,
        category: activeCat !== 'all' ? activeCat : undefined,
        minPrice: minPrice || undefined,
        maxPrice: maxPrice || undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      };
      const list = isAuthenticated
        ? await searchEvents(filterPayload)
        : await searchPublicEvents(filterPayload);
      setEvents(list);
    } catch {
      setError('Failed to search events.');
    } finally {
      setLoading(false);
    }
  };

  const handleClearFilters = async () => {
    setName('');
    setVenue('');
    setCategory('all');
    setMinPrice('');
    setMaxPrice('');
    setStartDate('');
    setEndDate('');
    await loadUpcoming();
  };

  const handleConfirmBooking = async (eventId: string, tickets: number) => {
    await bookTickets(eventId, tickets);
    setToast(`Successfully booked ${tickets} ticket(s)!`);
    setTimeout(() => setToast(''), 4000);
    await handleSearch();
  };

  return (
    <div className="min-h-screen bg-[#0B0D0C]">
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-12">
        {/* Cinematic Hero Section */}
        <section className="relative overflow-hidden rounded-3xl border border-[#2A2D2B] bg-[#171A18] p-6 sm:p-10 lg:p-12">
          {/* Warm gold spotlight glow */}
          <div
            className="pointer-events-none absolute -bottom-24 -right-16 w-[480px] h-[480px] rounded-full opacity-35 blur-3xl"
            style={{
              background:
                'radial-gradient(circle, #E8BD59 0%, rgba(232,189,89,0) 70%)',
            }}
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0B0D0C]/80 border border-[#E8BD59]/30 text-[#E8BD59] text-[10px] font-mono uppercase tracking-[0.14em]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="w-3.5 h-3.5 text-[#E8BD59] sparkle-glow"
                  aria-hidden="true"
                >
                  <path
                    d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />
                  <circle cx="19" cy="5" r="1.2" fill="currentColor" />
                  <circle cx="5" cy="19" r="1.2" fill="currentColor" />
                </svg>
                <span>Live Experiences · Instant Confirmation</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold text-[#F7F5EF] leading-[1.12]">
                Your Front Row{' '}
                <span className="block mt-1">
                  To Every{' '}
                  <span
                    className="text-[#E8BD59] text-4xl sm:text-6xl font-bold tracking-normal ml-1"
                    style={{ fontFamily: "'Dancing Script', cursive" }}
                  >
                    Spotlight
                  </span>
                </span>
              </h1>

              <p className="text-sm sm:text-base text-[#92938D] max-w-xl leading-relaxed">
                Discover handpicked concerts, conferences, sports, and theatre
                shows. Reserve your seats instantly with flexible cancellation.
              </p>

              {/* Pill Search Bar */}
              <form
                onSubmit={(e) => void handleSearch(e)}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-[#0B0D0C] border border-[#2A2D2B] rounded-2xl sm:rounded-full p-1.5 max-w-xl"
              >
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Search by event name..."
                  className="flex-1 px-4 py-2 bg-transparent text-[#F7F5EF] placeholder-[#92938D]/70 text-sm focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl sm:rounded-full bg-gradient-to-r from-[#E8BD59] to-[#F5D477] hover:brightness-105 text-[#0B0D0C] font-semibold text-sm transition whitespace-nowrap"
                >
                  Explore Events
                </button>
              </form>
            </div>

            {/* Hero Concert & Floating Tickets Artwork */}
            <div className="lg:col-span-5 hidden sm:flex justify-center lg:justify-end">
              <img
                src="/hero-illustration.jpg"
                alt="Live Concert Crowd and VIP Tickets"
                className="w-full max-w-[400px] h-auto rounded-3xl mix-blend-screen brightness-110 contrast-110 select-none"
                style={{
                  WebkitMaskImage:
                    'radial-gradient(ellipse 76% 74% at 50% 52%, black 42%, transparent 98%)',
                  maskImage:
                    'radial-gradient(ellipse 76% 74% at 50% 52%, black 42%, transparent 98%)',
                }}
              />
            </div>
          </div>

          {/* Advanced Filters Row */}
          <div className="relative z-10 mt-8 pt-5 border-t border-[#2A2D2B] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-center">
            <input
              type="text"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="Filter by venue..."
              className="px-3.5 py-2 rounded-xl bg-[#0B0D0C] border border-[#2A2D2B] text-[#F7F5EF] placeholder-[#92938D]/70 text-xs focus:outline-none focus:ring-1 focus:ring-[#E8BD59]"
            />
            <input
              type="number"
              min={0}
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="Min Price (₹)"
              className="px-3.5 py-2 rounded-xl bg-[#0B0D0C] border border-[#2A2D2B] text-[#F7F5EF] placeholder-[#92938D]/70 text-xs focus:outline-none focus:ring-1 focus:ring-[#E8BD59]"
            />
            <input
              type="number"
              min={0}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Max Price (₹)"
              className="px-3.5 py-2 rounded-xl bg-[#0B0D0C] border border-[#2A2D2B] text-[#F7F5EF] placeholder-[#92938D]/70 text-xs focus:outline-none focus:ring-1 focus:ring-[#E8BD59]"
            />
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0B0D0C] border border-[#2A2D2B]">
              <span className="text-[11px] text-[#92938D] shrink-0">From</span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                aria-label="Start date"
                className="w-full bg-transparent text-[#F7F5EF] text-xs focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0B0D0C] border border-[#2A2D2B]">
              <span className="text-[11px] text-[#92938D] shrink-0">To</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                aria-label="End date"
                className="w-full bg-transparent text-[#F7F5EF] text-xs focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-2 justify-end">
              <button
                type="button"
                onClick={() => void handleSearch()}
                className="px-4 py-2 rounded-full border border-[#E8BD59]/50 text-[#E8BD59] hover:bg-[#E8BD59] hover:text-[#0B0D0C] text-xs font-semibold transition"
              >
                Apply
              </button>
              <button
                type="button"
                onClick={() => void handleClearFilters()}
                className="text-xs text-[#92938D] hover:text-[#F7F5EF] px-2 transition"
              >
                Reset
              </button>
            </div>
          </div>
        </section>

        {/* Category Pills + Events Header */}
        <section className="space-y-6">
          <SectionHeader
            badge="01 — Live Lineup"
            titleTop="Explore All"
            titleAccent="upcoming events"
            description="Curated concerts, conferences, sports, and theatre experiences ready to book."
          />

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  setCategory(cat);
                  void handleSearch(undefined, cat);
                }}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold capitalize transition ${
                  category === cat
                    ? 'bg-[#E8BD59] text-[#0B0D0C]'
                    : 'bg-[#171A18] border border-[#2A2D2B] text-[#92938D] hover:text-[#F7F5EF]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {toast && (
            <div className="bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-sm font-medium px-4 py-3 rounded-xl">
              {toast}
            </div>
          )}

          {error && (
            <div className="bg-rose-500/15 border border-rose-500/30 text-rose-300 text-sm px-4 py-3 rounded-xl">
              {error}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-64 bg-[#171A18] rounded-2xl border border-[#2A2D2B] animate-pulse"
                />
              ))}
            </div>
          ) : events.length === 0 ? (
            <div className="bg-[#171A18] border border-[#2A2D2B] rounded-2xl p-12 text-center">
              <h3 className="text-lg font-semibold text-[#F7F5EF]">
                No upcoming events found
              </h3>
              <p className="mt-1 text-sm text-[#92938D]">
                Try adjusting your search filters or check back later.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((evt) => (
                <EventCard
                  key={evt.id}
                  event={evt}
                  onBookClick={(e) => {
                    if (!isAuthenticated) {
                      navigate('/login', {
                        state: {
                          notice:
                            'Please sign in or create an account to book tickets.',
                        },
                      });
                      return;
                    }
                    setSelectedEvent(e);
                  }}
                />
              ))}
            </div>
          )}
        </section>

        <hr className="border-[#2A2D2B]" />

        {/* 3-Step How It Works */}
        <section id="how-it-works" className="space-y-6">
          <SectionHeader
            badge="02 — Booking Flow"
            titleTop="Simple Process"
            titleAccent="how it works"
            description="Reserve your seat in three effortless steps with instant confirmation."
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                step: '01',
                title: 'Discover & Filter',
                desc: 'Browse upcoming concerts, conferences, sports, and theatre shows by venue, date, or budget.',
              },
              {
                step: '02',
                title: 'Select Your Tickets',
                desc: 'Pick the exact number of seats with live price calculation and real-time availability.',
              },
              {
                step: '03',
                title: 'Instant Confirmation',
                desc: 'Get immediate booking confirmation and cancel anytime before the event starts.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="bg-[#171A18] border border-[#2A2D2B] hover:border-[#E8BD59] rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1.5"
              >
                <span className="inline-block px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-[#E8BD59]/15 text-[#E8BD59] border border-[#E8BD59]/30">
                  Step {item.step}
                </span>
                <h3 className="mt-4 text-lg font-bold text-[#F7F5EF]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm text-[#92938D] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        <hr className="border-[#2A2D2B]" />

        {/* Interactive FAQ Accordion */}
        <section id="faq" className="space-y-6">
          <SectionHeader
            badge="03 — Support"
            titleTop="Answers &"
            titleAccent="frequently asked"
            description="Everything you need to know about reservations, seat availability, and cancellations."
          />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-3">
              {FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={faq.q}
                    className="bg-[#171A18] border border-[#2A2D2B] rounded-2xl overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full px-6 py-4 flex items-center justify-between text-left gap-4"
                    >
                      <span className="text-sm font-semibold text-[#F7F5EF]">
                        {faq.q}
                      </span>
                      <span className="w-7 h-7 rounded-full bg-[#E8BD59] text-[#0B0D0C] font-bold flex items-center justify-center shrink-0 text-sm">
                        {isOpen ? '−' : '+'}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-4 text-sm text-[#92938D] leading-relaxed border-t border-[#2A2D2B]/60 pt-3">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Decorative Golden Question Mark Illustration */}
            <div className="lg:col-span-5 hidden lg:flex items-center justify-center relative">
              <div
                className="pointer-events-none absolute w-64 h-64 rounded-full opacity-20 blur-3xl"
                style={{
                  background:
                    'radial-gradient(circle, #E8BD59 0%, rgba(232,189,89,0) 70%)',
                }}
              />
              <img
                src="/faq-illustration.jpg"
                alt="Frequently Asked Questions Illustration"
                className="relative z-10 max-h-56 w-auto object-contain rounded-2xl mix-blend-lighten select-none"
              />
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {selectedEvent && (
        <BookingModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onConfirm={handleConfirmBooking}
        />
      )}
    </div>
  );
}
