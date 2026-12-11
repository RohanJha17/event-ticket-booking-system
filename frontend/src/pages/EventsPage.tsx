import { useEffect, useState } from 'react';
import { fetchUpcomingEvents, searchEvents } from '../api/eventApi';
import { bookTickets } from '../api/bookingApi';
import { EventItem } from '../types';
import { EventCard } from '../components/EventCard';
import { BookingModal } from '../components/BookingModal';

const CATEGORIES = ['all', 'concert', 'conference', 'sports', 'theatre'];

export function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);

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
    <div className="min-h-screen bg-emerald-50/40">
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Hero & Search */}
        <section className="bg-gradient-to-r from-emerald-800 to-teal-700 text-white rounded-2xl p-6 sm:p-8 shadow-sm">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Discover Upcoming Events
          </h1>
          <p className="mt-1.5 text-sm text-emerald-100 max-w-2xl">
            Browse live concerts, conferences, sports, and theatre shows—reserve your seats with instant confirmation.
          </p>

          <form
            onSubmit={(e) => void handleSearch(e)}
            className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3"
          >
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Event name..."
              className="px-3.5 py-2.5 rounded-xl bg-white text-slate-900 text-sm focus:outline-none lg:col-span-2"
            />
            <input
              type="text"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="Venue..."
              className="px-3.5 py-2.5 rounded-xl bg-white text-slate-900 text-sm focus:outline-none"
            />
            <input
              type="number"
              min={0}
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="Min ₹"
              className="px-3.5 py-2.5 rounded-xl bg-white text-slate-900 text-sm focus:outline-none"
            />
            <input
              type="number"
              min={0}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Max ₹"
              className="px-3.5 py-2.5 rounded-xl bg-white text-slate-900 text-sm focus:outline-none"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-emerald-950 hover:bg-emerald-900 text-white font-semibold text-sm transition"
            >
              Search
            </button>
          </form>

          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-emerald-100">
            <label className="flex items-center gap-1.5">
              <span>From:</span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="px-2.5 py-1 rounded-lg bg-white/95 text-slate-900"
              />
            </label>
            <label className="flex items-center gap-1.5">
              <span>To:</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="px-2.5 py-1 rounded-lg bg-white/95 text-slate-900"
              />
            </label>
            <button
              type="button"
              onClick={() => void handleClearFilters()}
              className="underline hover:text-white ml-auto"
            >
              Reset Filters
            </button>
          </div>
        </section>

        {/* Category Pills */}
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
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-white border border-emerald-200 text-emerald-900 hover:bg-emerald-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {toast && (
          <div className="bg-emerald-600 text-white text-sm font-medium px-4 py-3 rounded-xl shadow-sm">
            {toast}
          </div>
        )}

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm px-4 py-3 rounded-xl">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-56 bg-white rounded-2xl border border-emerald-100 animate-pulse"
              />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="bg-white border border-emerald-100 rounded-2xl p-12 text-center">
            <h3 className="text-lg font-semibold text-slate-800">
              No upcoming events found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Try adjusting your search filters or check back later.
            </p>
          </div>
        ) : (
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((evt) => (
              <EventCard
                key={evt.id}
                event={evt}
                onBookClick={(e) => setSelectedEvent(e)}
              />
            ))}
          </section>
        )}
      </main>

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
