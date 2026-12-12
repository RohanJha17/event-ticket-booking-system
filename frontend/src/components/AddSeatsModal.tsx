import { useState } from 'react';
import { EventItem } from '../types';

interface AddSeatsModalProps {
  event: EventItem;
  onClose: () => void;
  onConfirm: (eventId: string, seats: number) => Promise<void>;
}

export function AddSeatsModal({
  event,
  onClose,
  onConfirm,
}: AddSeatsModalProps) {
  const [seats, setSeats] = useState(25);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await onConfirm(event.id, seats);
      onClose();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Failed to add seats.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="bg-[#171A18] rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-[#2A2D2B]">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-[#F7F5EF]">Add Seats</h2>
          <button
            onClick={onClose}
            className="text-[#92938D] hover:text-[#F7F5EF] text-2xl leading-none"
          >
            &times;
          </button>
        </div>
        <p className="text-sm text-[#92938D] mb-4">
          {event.name} (Current:{' '}
          <strong className="text-[#E8BD59]">{event.seatsAvailable}</strong> seats)
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#92938D] mb-1">
              Additional Seats
            </label>
            <input
              required
              type="number"
              min={1}
              value={seats}
              onChange={(e) => setSeats(Number(e.target.value))}
              className="w-full px-3.5 py-2 rounded-xl border border-[#2A2D2B] bg-[#0B0D0C] text-[#F7F5EF] text-sm focus:outline-none focus:ring-2 focus:ring-[#E8BD59]"
            />
          </div>

          {error && (
            <div className="text-sm text-rose-300 bg-rose-500/15 border border-rose-500/30 rounded-xl px-3 py-2">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-2">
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
              className="px-5 py-2 rounded-full bg-[#E8BD59] hover:bg-[#F5D477] text-[#0B0D0C] text-sm font-semibold disabled:opacity-60"
            >
              {loading ? 'Adding...' : 'Add Seats'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
