import { useState } from 'react';
import { EventItem } from '../types';

interface BookingModalProps {
  event: EventItem;
  onClose: () => void;
  onConfirm: (eventId: string, tickets: number) => Promise<void>;
}

export function BookingModal({ event, onClose, onConfirm }: BookingModalProps) {
  const [tickets, setTickets] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const maxSeats = event.seatsAvailable;
  const totalPrice = tickets * event.ticketPrice;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!Number.isInteger(tickets) || tickets < 1 || tickets > maxSeats) {
      setError(`Please select between 1 and ${maxSeats} tickets.`);
      return;
    }

    setLoading(true);
    try {
      await onConfirm(event.id, tickets);
      onClose();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Booking failed. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-emerald-100">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-xs font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
              {event.eventCode}
            </span>
            <h2 className="mt-2 text-xl font-bold text-slate-900">
              {event.name}
            </h2>
            <p className="text-sm text-slate-600">{event.venue}</p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 text-xl leading-none"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Number of Tickets ({maxSeats} available)
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setTickets((t) => Math.max(1, t - 1))}
                className="w-10 h-10 rounded-xl border border-slate-200 text-lg font-semibold hover:bg-slate-50"
              >
                -
              </button>
              <input
                type="number"
                min={1}
                max={maxSeats}
                value={tickets}
                onChange={(e) => setTickets(Number(e.target.value))}
                className="w-24 text-center py-2 rounded-xl border border-slate-200 font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <button
                type="button"
                onClick={() => setTickets((t) => Math.min(maxSeats, t + 1))}
                className="w-10 h-10 rounded-xl border border-slate-200 text-lg font-semibold hover:bg-slate-50"
              >
                +
              </button>
            </div>
          </div>

          <div className="bg-emerald-50/70 border border-emerald-100 rounded-xl p-4 flex items-center justify-between">
            <span className="text-sm text-slate-700">Total Price</span>
            <span className="text-2xl font-bold text-emerald-700">
              ₹{Number.isNaN(totalPrice) ? 0 : totalPrice}
            </span>
          </div>

          {error && (
            <div className="text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold disabled:opacity-60"
            >
              {loading ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
