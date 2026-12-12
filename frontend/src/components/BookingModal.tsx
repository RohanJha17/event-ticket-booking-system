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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="bg-[#171A18] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#2A2D2B]">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-xs font-mono text-[#E8BD59] bg-[#E8BD59]/15 border border-[#E8BD59]/30 px-2.5 py-0.5 rounded">
              {event.eventCode}
            </span>
            <h2 className="mt-2.5 text-xl font-bold text-[#F7F5EF]">
              {event.name}
            </h2>
            <p className="text-sm text-[#92938D]">{event.venue}</p>
          </div>
          <button
            onClick={onClose}
            className="text-[#92938D] hover:text-[#F7F5EF] text-2xl leading-none"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-[#F7F5EF] mb-2">
              Number of Tickets ({maxSeats} available)
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setTickets((t) => Math.max(1, t - 1))}
                className="w-10 h-10 rounded-xl border border-[#2A2D2B] bg-[#0B0D0C] text-[#F7F5EF] text-lg font-semibold hover:border-[#E8BD59]"
              >
                -
              </button>
              <input
                type="number"
                min={1}
                max={maxSeats}
                value={tickets}
                onChange={(e) => setTickets(Number(e.target.value))}
                className="w-24 text-center py-2 rounded-xl border border-[#2A2D2B] bg-[#0B0D0C] font-semibold text-[#F7F5EF] focus:outline-none focus:ring-2 focus:ring-[#E8BD59]"
              />
              <button
                type="button"
                onClick={() => setTickets((t) => Math.min(maxSeats, t + 1))}
                className="w-10 h-10 rounded-xl border border-[#2A2D2B] bg-[#0B0D0C] text-[#F7F5EF] text-lg font-semibold hover:border-[#E8BD59]"
              >
                +
              </button>
            </div>
          </div>

          <div className="bg-[#0B0D0C] border border-[#E8BD59]/30 rounded-xl p-4 flex items-center justify-between">
            <span className="text-sm text-[#92938D]">Total Price</span>
            <span className="text-2xl font-bold text-[#E8BD59]">
              ₹{Number.isNaN(totalPrice) ? 0 : totalPrice}
            </span>
          </div>

          {error && (
            <div className="text-sm text-rose-300 bg-rose-500/15 border border-rose-500/30 rounded-xl px-3.5 py-2.5">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full border border-[#2A2D2B] text-sm font-medium text-[#92938D] hover:text-[#F7F5EF]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 rounded-full bg-[#E8BD59] hover:bg-[#F5D477] text-[#0B0D0C] text-sm font-semibold disabled:opacity-60"
            >
              {loading ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
