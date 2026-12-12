import { useEffect, useState } from 'react';
import { cancelBooking, fetchMyBookings } from '../api/bookingApi';
import { BookingItem } from '../types';
import { CancelBookingModal } from '../components/CancelBookingModal';

export function MyBookingsPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [bookingToCancel, setBookingToCancel] = useState<BookingItem | null>(
    null
  );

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

  const handleDirectCancel = async (bookingId: string) => {
    setCancellingId(bookingId);
    setError('');
    try {
      await cancelBooking(bookingId);
      setToast('Booking cancelled and seat returned to event.');
      setTimeout(() => setToast(''), 4000);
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

  const handlePartialCancelConfirm = async (
    bookingId: string,
    ticketsToCancel: number
  ) => {
    await cancelBooking(bookingId, ticketsToCancel);
    setToast(
      `Cancelled ${ticketsToCancel} ticket(s) and returned seats to the event.`
    );
    setTimeout(() => setToast(''), 4000);
    await loadBookings();
  };

  return (
    <div className="min-h-screen bg-[#0B0D0C] flex flex-col">
      <main className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6 flex-1">
        <div>
          <h1 className="text-2xl font-bold text-[#F7F5EF]">My Bookings</h1>
          <p className="mt-1 text-sm text-[#92938D]">
            View your ticket reservations and cancel full or partial upcoming bookings.
          </p>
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
          <div className="space-y-4">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="h-32 bg-[#171A18] rounded-2xl border border-[#2A2D2B] animate-pulse"
              />
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="bg-[#171A18] border border-[#2A2D2B] rounded-2xl p-12 text-center">
            <h3 className="text-lg font-semibold text-[#F7F5EF]">
              No bookings yet
            </h3>
            <p className="mt-1 text-sm text-[#92938D]">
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
                  className="bg-[#171A18] border border-[#2A2D2B] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                          b.status === 'confirmed'
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : 'bg-[#2A2D2B] text-[#92938D]'
                        }`}
                      >
                        {b.status}
                      </span>
                      {b.event?.eventCode && (
                        <span className="text-xs font-mono text-[#E8BD59]">
                          {b.event.eventCode}
                        </span>
                      )}
                    </div>

                    <h3 className="text-lg font-bold text-[#F7F5EF]">
                      {b.event?.name || `Event #${b.eventId}`}
                    </h3>
                    {b.event && (
                      <p className="text-sm text-[#92938D]">
                        {b.event.venue} ·{' '}
                        {new Date(b.event.dateTime).toLocaleString(undefined, {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </p>
                    )}
                    <p className="text-xs text-[#92938D]">
                      Booked on{' '}
                      {new Date(b.bookedAt).toLocaleString(undefined, {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </p>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3">
                    <div className="text-right">
                      <div className="text-lg font-bold text-[#E8BD59]">
                        ₹{b.totalPrice}
                      </div>
                      <div className="text-xs text-[#92938D]">
                        {b.tickets} {b.tickets === 1 ? 'ticket' : 'tickets'}
                      </div>
                    </div>

                    {canCancel && (
                      <button
                        disabled={cancellingId === b.id}
                        onClick={() => {
                          if (b.tickets > 1) {
                            setBookingToCancel(b);
                          } else {
                            void handleDirectCancel(b.id);
                          }
                        }}
                        className="px-4 py-2 rounded-full border border-rose-500/40 text-rose-300 hover:bg-rose-500/15 text-xs font-semibold transition disabled:opacity-50"
                      >
                        {cancellingId === b.id
                          ? 'Cancelling...'
                          : b.tickets > 1
                          ? 'Cancel Tickets'
                          : 'Cancel Booking'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <footer className="border-t border-[#2A2D2B] py-6 text-center text-xs text-[#92938D]">
        © {new Date().getFullYear()} Tixora — Event Ticket Booking System
      </footer>

      {bookingToCancel && (
        <CancelBookingModal
          booking={bookingToCancel}
          onClose={() => setBookingToCancel(null)}
          onConfirm={handlePartialCancelConfirm}
        />
      )}
    </div>
  );
}
