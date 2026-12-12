import { useState } from 'react';
import { BookingItem } from '../types';

interface CancelBookingModalProps {
  booking: BookingItem;
  onClose: () => void;
  onConfirm: (bookingId: string, ticketsToCancel: number) => Promise<void>;
}

export function CancelBookingModal({
  booking,
  onClose,
  onConfirm,
}: CancelBookingModalProps) {
  const [ticketsToCancel, setTicketsToCancel] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const unitPrice = booking.totalPrice / booking.tickets;
  const refundAmount = Math.round(unitPrice * ticketsToCancel * 100) / 100;
  const remainingTickets = booking.tickets - ticketsToCancel;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (
      !Number.isInteger(ticketsToCancel) ||
      ticketsToCancel < 1 ||
      ticketsToCancel > booking.tickets
    ) {
      setError(`Please select between 1 and ${booking.tickets} tickets.`);
      return;
    }

    setLoading(true);
    try {
      await onConfirm(booking.id, ticketsToCancel);
      onClose();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Unable to cancel tickets.';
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
              {booking.event?.eventCode || 'BOOKING'}
            </span>
            <h2 className="mt-2.5 text-xl font-bold text-[#F7F5EF]">
              Cancel Tickets
            </h2>
            <p className="text-sm text-[#92938D]">
              {booking.event?.name || `Event #${booking.eventId}`}
            </p>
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
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-[#F7F5EF]">
                Tickets to Cancel ({booking.tickets} booked)
              </label>
              <button
                type="button"
                onClick={() => setTicketsToCancel(booking.tickets)}
                className="text-xs text-[#E8BD59] hover:underline font-semibold"
              >
                Select All ({booking.tickets})
              </button>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setTicketsToCancel((t) => Math.max(1, t - 1))}
                className="w-10 h-10 rounded-xl border border-[#2A2D2B] bg-[#0B0D0C] text-[#F7F5EF] text-lg font-semibold hover:border-[#E8BD59]"
              >
                -
              </button>
              <input
                type="number"
                min={1}
                max={booking.tickets}
                value={ticketsToCancel}
                onChange={(e) => setTicketsToCancel(Number(e.target.value))}
                className="w-24 text-center py-2 rounded-xl border border-[#2A2D2B] bg-[#0B0D0C] font-semibold text-[#F7F5EF] focus:outline-none focus:ring-2 focus:ring-[#E8BD59]"
              />
              <button
                type="button"
                onClick={() =>
                  setTicketsToCancel((t) => Math.min(booking.tickets, t + 1))
                }
                className="w-10 h-10 rounded-xl border border-[#2A2D2B] bg-[#0B0D0C] text-[#F7F5EF] text-lg font-semibold hover:border-[#E8BD59]"
              >
                +
              </button>
            </div>
          </div>

          <div className="bg-[#0B0D0C] border border-[#2A2D2B] rounded-xl p-4 space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-[#92938D]">Remaining Tickets</span>
              <span className="font-semibold text-[#F7F5EF]">
                {remainingTickets}{' '}
                {remainingTickets === 0 ? '(Full Cancellation)' : 'ticket(s)'}
              </span>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-[#2A2D2B]">
              <span className="text-[#92938D]">Cancelled Value</span>
              <span className="text-lg font-bold text-[#E8BD59]">
                ₹{Number.isNaN(refundAmount) ? 0 : refundAmount}
              </span>
            </div>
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
              Keep Tickets
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 rounded-full bg-rose-500 hover:bg-rose-400 text-white text-sm font-semibold disabled:opacity-60"
            >
              {loading
                ? 'Cancelling...'
                : remainingTickets === 0
                ? 'Cancel All Tickets'
                : `Cancel ${ticketsToCancel} Ticket(s)`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
