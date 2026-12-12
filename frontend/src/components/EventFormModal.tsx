import { useState } from 'react';
import { EventItem } from '../types';
import { CustomSelect } from './CustomSelect';

interface EventFormModalProps {
  initialEvent?: EventItem | null;
  onClose: () => void;
  onSave: (payload: {
    eventCode: string;
    name: string;
    venue: string;
    category: string;
    dateTime: string;
    ticketPrice: number;
    seatsAvailable: number;
  }) => Promise<void>;
}

function toDatetimeLocalValue(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function EventFormModal({
  initialEvent,
  onClose,
  onSave,
}: EventFormModalProps) {
  const [eventCode, setEventCode] = useState(initialEvent?.eventCode || '');
  const [name, setName] = useState(initialEvent?.name || '');
  const [venue, setVenue] = useState(initialEvent?.venue || '');
  const [category, setCategory] = useState(
    initialEvent?.category || 'concert'
  );
  const [dateTime, setDateTime] = useState(
    toDatetimeLocalValue(initialEvent?.dateTime)
  );
  const [ticketPrice, setTicketPrice] = useState(
    initialEvent?.ticketPrice ?? 500
  );
  const [seatsAvailable, setSeatsAvailable] = useState(
    initialEvent?.seatsAvailable ?? 100
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await onSave({
        eventCode,
        name,
        venue,
        category,
        dateTime: new Date(dateTime).toISOString(),
        ticketPrice: Number(ticketPrice),
        seatsAvailable: Number(seatsAvailable),
      });
      onClose();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Failed to save event.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2 rounded-xl border border-[#2A2D2B] bg-[#0B0D0C] text-[#F7F5EF] text-sm focus:outline-none focus:ring-2 focus:ring-[#E8BD59]';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="bg-[#171A18] rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#2A2D2B] max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-[#F7F5EF]">
            {initialEvent ? 'Edit Event' : 'Create New Event'}
          </h2>
          <button
            onClick={onClose}
            className="text-[#92938D] hover:text-[#F7F5EF] text-2xl leading-none"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#92938D] mb-1">
                Event Code
              </label>
              <input
                required
                value={eventCode}
                onChange={(e) => setEventCode(e.target.value)}
                placeholder="e.g. CONF-2027"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#92938D] mb-1">
                Category
              </label>
              <CustomSelect
                value={category}
                onChange={setCategory}
                options={[
                  { value: 'concert', label: 'Concert' },
                  { value: 'conference', label: 'Conference' },
                  { value: 'sports', label: 'Sports' },
                  { value: 'theatre', label: 'Theatre' },
                ]}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#92938D] mb-1">
              Event Name
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Clean Code Summit"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#92938D] mb-1">
              Venue
            </label>
            <input
              required
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="e.g. Main Auditorium"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#92938D] mb-1">
              Date &amp; Time
            </label>
            <input
              required
              type="datetime-local"
              value={dateTime}
              onChange={(e) => setDateTime(e.target.value)}
              onClick={(e) => {
                try {
                  e.currentTarget.showPicker?.();
                } catch {
                  // Ignore if browser blocks showPicker
                }
              }}
              className={`${inputClass} cursor-pointer`}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#92938D] mb-1">
                Ticket Price (₹)
              </label>
              <input
                required
                type="number"
                min={0}
                value={ticketPrice}
                onChange={(e) => setTicketPrice(Number(e.target.value))}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#92938D] mb-1">
                Seats Available
              </label>
              <input
                required
                type="number"
                min={0}
                value={seatsAvailable}
                onChange={(e) => setSeatsAvailable(Number(e.target.value))}
                className={inputClass}
              />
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
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 rounded-full bg-[#E8BD59] hover:bg-[#F5D477] text-[#0B0D0C] text-sm font-semibold disabled:opacity-60"
            >
              {loading ? 'Saving...' : initialEvent ? 'Update Event' : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
