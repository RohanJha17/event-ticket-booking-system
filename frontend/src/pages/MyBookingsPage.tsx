import { useEffect, useState } from 'react';
import { cancelBooking, fetchMyBookings } from '../api/bookingApi';
import { BookingItem } from '../types';

export function MyBookingsPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const loadBookings = async () => {
    setLoading(true);
    setError('');
    try {
      const list = await fetchMyBookings();
      setBookings(list);
    } catch {
      setError('Failed to load your bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadBookings();
  }, []);

  const handleCancel = async (bookingId: string) => {
    setCancellingId(bookingId);
    setError('');
    try {
      await cancelBooking(bookingId);
      await loadBookings();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Unable to cancel booking.';
      setError(msg);
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-emerald-50/40">
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Bookings</h1>
          <p className="mt-1 text-sm text-slate-600">
            View your ticket reservations and cancel eligible upcoming bookings.
          </p>
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm px-4 py-3 rounded-xl">
            {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="h-32 bg-white rounded-2xl border border-emerald-100 animate-pulse"
              />
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="bg-white border border-emerald-100 rounded-2xl p-12 text-center">
            <h3 className="text-lg font-semibold text-slate-800">
              No bookings yet
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Head over to Events to reserve your first ticket!
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((b) => {
              const eventDate = b.event?.dateTime
                ? new Date(b.event.dateTime)
                : null;
              const eventStarted = eventDate
                ? eventDate.getTime() <= Date.now()
                : false;
              const canCancel = b.status === 'confirmed' && !eventStarted;

              return (
                <div
                  key={b.id}
                  className="bg-white border border-emerald-100 rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                          b.status === 'confirmed'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}
                      >
                        {b.status}
                      </span>
                      {b.event?.eventCode && (
                        <span className="text-xs font-mono text-slate-500">
                          {b.event.eventCode}
                        </span>
                      )}
                    </div>

                    <h3 className="text-lg font-bold text-slate-900">
                      {b.event?.name || `Event #${b.eventId}`}
                    </h3>
                    {b.event && (
                      <p className="text-sm text-slate-600">
                        {b.event.venue} ·{' '}
                        {new Date(b.event.dateTime).toLocaleString(undefined, {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </p>
                    )}
                    <p className="text-xs text-slate-500">
                      Booked on{' '}
                      {new Date(b.bookedAt).toLocaleString(undefined, {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </p>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3">
                    <div className="text-right">
                      <div className="text-lg font-bold text-slate-900">
                        ₹{b.totalPrice}
                      </div>
                      <div className="text-xs text-slate-500">
                        {b.tickets} {b.tickets === 1 ? 'ticket' : 'tickets'}
                      </div>
                    </div>

                    {canCancel && (
                      <button
                        disabled={cancellingId === b.id}
                        onClick={() => void handleCancel(b.id)}
                        className="px-4 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold transition disabled:opacity-50"
                      >
                        {cancellingId === b.id ? 'Cancelling...' : 'Cancel Booking'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
