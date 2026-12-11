import { EventItem } from '../types';

interface EventCardProps {
  event: EventItem;
  onBookClick: (event: EventItem) => void;
}

export function EventCard({ event, onBookClick }: EventCardProps) {
  const isPast = new Date(event.dateTime).getTime() <= Date.now();
  const isSoldOut = event.seatsAvailable <= 0;
  const isDisabled = isPast || isSoldOut;

  const formattedDate = new Date(event.dateTime).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <div className="bg-white border border-emerald-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold uppercase tracking-wide bg-emerald-50 text-emerald-700 border border-emerald-200">
            {event.category}
          </span>
          <span className="text-xs font-mono text-slate-500">
            {event.eventCode}
          </span>
        </div>

        <h3 className="mt-4 text-lg font-bold text-slate-900 leading-snug">
          {event.name}
        </h3>

        <div className="mt-2 space-y-1 text-sm text-slate-600">
          <p className="flex items-center gap-1.5">
            <span className="text-emerald-600">📍</span>
            <span>{event.venue}</span>
          </p>
          <p className="flex items-center gap-1.5 text-xs text-slate-500">
            <span>🗓</span>
            <span>{formattedDate}</span>
          </p>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
        <div>
          <div className="text-xl font-bold text-slate-900">
            ₹{event.ticketPrice}
          </div>
          <div className="mt-1">
            {isPast ? (
              <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-500">
                Event Started
              </span>
            ) : isSoldOut ? (
              <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-50 text-rose-700">
                Sold Out
              </span>
            ) : event.seatsAvailable < 10 ? (
              <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700">
                Only {event.seatsAvailable} left
              </span>
            ) : (
              <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">
                {event.seatsAvailable} seats left
              </span>
            )}
          </div>
        </div>

        <button
          disabled={isDisabled}
          onClick={() => onBookClick(event)}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
            isDisabled
              ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
              : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
          }`}
        >
          {isPast ? 'Started' : isSoldOut ? 'Sold Out' : 'Book'}
        </button>
      </div>
    </div>
  );
}
