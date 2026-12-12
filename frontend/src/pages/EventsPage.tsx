import { useEffect, useState } from 'react';
import { fetchUpcomingEvents, searchEvents } from '../api/eventApi';
import { bookTickets } from '../api/bookingApi';
import { EventItem } from '../types';
import { EventCard } from '../components/EventCard';
import { BookingModal } from '../components/BookingModal';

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
      const list = await fetchUpcomingEvents();
      setEvents(list);
    } catch {
      setError('Failed to load upcoming events.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadUpcoming();
  }, []);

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
      const list = await searchEvents({
        name: name || undefined,
        venue: venue || undefined,
        category: activeCat !== 'all' ? activeCat : undefined,
        minPrice: minPrice || undefined,
        maxPrice: maxPrice || undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      });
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
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E8BD59]/10 border border-[#E8BD59]/30 text-[#E8BD59] text-xs font-semibold">
                Live Experiences · Instant Confirmation
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold text-[#F7F5EF] leading-[1.12]">
                Your Ultimate Event{' '}
                <span className="block mt-1">
                  Book to <span className="text-[#E8BD59]">Enjoy</span>
                </span>
              </h1>

              <p className="text-sm sm:text-base text-[#92938D] max-w-xl leading-relaxed">
                Explore curated concerts, conferences, sports, and theatre
                shows. Discover unforgettable experiences and secure your
                tickets today with confidence.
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

            {/* Decorative Floating Tickets + Crowd Silhouette SVG */}
            <div className="lg:col-span-5 hidden sm:flex justify-center lg:justify-end">
              <svg
                viewBox="0 0 340 240"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full max-w-[320px] h-auto"
                aria-hidden="true"
              >
                {/* Sparkles */}
                <circle cx="70" cy="48" r="2.5" fill="#F5D477" opacity="0.8" />
                <circle cx="295" cy="42" r="3" fill="#E8BD59" opacity="0.9" />
                <circle cx="312" cy="112" r="2" fill="#F5D477" opacity="0.7" />
                <circle cx="48" cy="128" r="2" fill="#E8BD59" opacity="0.6" />

                {/* Back Gold Ticket */}
                <g transform="translate(86, 26) rotate(-14)">
                  <rect
                    x="0"
                    y="0"
                    width="170"
                    height="82"
                    rx="10"
                    fill="#E8BD59"
                  />
                  <circle cx="0" cy="41" r="9" fill="#171A18" />
                  <circle cx="170" cy="41" r="9" fill="#171A18" />
                  <rect
                    x="14"
                    y="10"
                    width="142"
                    height="62"
                    rx="6"
                    stroke="#0B0D0C"
                    strokeOpacity="0.25"
                    strokeDasharray="4 3"
                  />
                  <text
                    x="85"
                    y="48"
                    textAnchor="middle"
                    fill="#0B0D0C"
                    fontSize="18"
                    fontWeight="800"
                    letterSpacing="3"
                  >
                    VIP PASS
                  </text>
                </g>

                {/* Front Coral-Red Ticket */}
                <g transform="translate(115, 68) rotate(8)">
                  <rect
                    x="0"
                    y="0"
                    width="176"
                    height="86"
                    rx="10"
                    fill="#E14D43"
                  />
                  <circle cx="0" cy="43" r="9" fill="#171A18" />
                  <circle cx="176" cy="43" r="9" fill="#171A18" />
                  <rect
                    x="14"
                    y="10"
                    width="148"
                    height="66"
                    rx="6"
                    stroke="#FFFFFF"
                    strokeOpacity="0.35"
                    strokeDasharray="4 3"
                  />
                  <text
                    x="88"
                    y="50"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="20"
                    fontWeight="800"
                    letterSpacing="3"
                  >
                    TICKET
                  </text>
                </g>

                {/* Subtle Crowd Silhouette */}
                <path
                  d="M15 235 C35 200, 60 205, 78 235 C95 190, 125 195, 145 235 C168 180, 202 185, 224 235 C245 198, 275 202, 295 235 Z"
                  fill="#0B0D0C"
                  opacity="0.88"
                />
              </svg>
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
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              aria-label="Start date"
              className="px-3 py-2 rounded-xl bg-[#0B0D0C] border border-[#2A2D2B] text-[#F7F5EF] text-xs"
            />
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              aria-label="End date"
              className="px-3 py-2 rounded-xl bg-[#0B0D0C] border border-[#2A2D2B] text-[#F7F5EF] text-xs"
            />
            <div className="flex items-center gap-2 justify-end">
              <button
                type="button"
                onClick={() => void handleSearch()}
                className="px-4 py-2 rounded-xl bg-[#2A2D2B] hover:bg-[#3A3E3B] text-[#F7F5EF] text-xs font-semibold"
              >
                Apply
              </button>
              <button
                type="button"
                onClick={() => void handleClearFilters()}
                className="text-xs text-[#E8BD59] hover:underline px-2"
              >
                Reset
              </button>
            </div>
          </div>
        </section>

        {/* Category Pills + Events Header */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-2xl font-bold text-[#F7F5EF]">
              Upcoming Events
            </h2>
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
                  onBookClick={(e) => setSelectedEvent(e)}
                />
              ))}
            </div>
          )}
        </section>

        {/* 3-Step How It Works */}
        <section className="space-y-6">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-[#F7F5EF]">How It Works</h2>
            <p className="mt-1 text-sm text-[#92938D]">
              Reserve your seat in three simple steps.
            </p>
          </div>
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
                className="group relative overflow-hidden bg-[#171A18] border border-[#2A2D2B] hover:border-[#E8BD59]/70 rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1"
              >
                <div
                  className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(232,189,89,0.55) 0%, rgba(232,189,89,0.16) 42%, rgba(23,26,24,0) 85%)',
                  }}
                />
                <div className="relative z-10">
                  <span className="inline-block px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-[#E8BD59]/15 group-hover:bg-[#0B0D0C]/80 text-[#E8BD59] border border-[#E8BD59]/30 transition-colors">
                    Step {item.step}
                  </span>
                  <h3 className="mt-4 text-lg font-bold text-[#F7F5EF]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#92938D] group-hover:text-[#F7F5EF]/85 leading-relaxed transition-colors">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Interactive FAQ Accordion */}
        <section className="space-y-6">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-[#F7F5EF]">
              Frequently Asked Questions
            </h2>
          </div>
          <div className="max-w-3xl mx-auto space-y-3">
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
        </section>
      </main>

      <footer className="border-t border-[#2A2D2B] mt-12 py-6 text-center text-xs text-[#92938D]">
        © {new Date().getFullYear()} Tixora — Event Ticket Booking System
      </footer>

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
