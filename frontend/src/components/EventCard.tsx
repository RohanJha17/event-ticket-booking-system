import { EventItem } from '../types';

interface EventCardProps {
  event: EventItem;
  onBookClick: (event: EventItem) => void;
}

export function EventCard({ event, onBookClick }: EventCardProps) {
  const isPast = new Date(event.dateTime).getTime() <= Date.now();
  const isSoldOut = event.seatsAvailable <= 0;
  const isDisabled = isPast || isSoldOut;

  const totalSeats = event.totalSeats ?? event.seatsAvailable;
  const bookedPercent =
    totalSeats > 0
      ? ((totalSeats - event.seatsAvailable) / totalSeats) * 100
      : 0;
  const isFewSeatsLeft =
    !isPast && !isSoldOut && (bookedPercent >= 90 || event.seatsAvailable < 10);

  const formattedDate = new Date(event.dateTime).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-[#2A2D2B] hover:border-[#E8BD59]/80 bg-[#171A18] p-6 transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between shadow-lg">
      <div
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          background:
            'linear-gradient(180deg, rgba(232,189,89,0.55) 0%, rgba(232,189,89,0.16) 42%, rgba(23,26,24,0) 85%)',
        }}
      />
      <div className="relative z-10">
        <div className="flex items-center justify-between gap-2">
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-[#0B0D0C]/70 text-[#E8BD59] border border-[#E8BD59]/30">
            {event.category}
          </span>
          <span className="text-xs font-mono text-[#92938D]">
            {event.eventCode}
          </span>
        </div>

        <h3 className="mt-4 text-lg font-bold text-[#F7F5EF] leading-snug">
          {event.name}
        </h3>

        <div className="mt-3 text-3xl font-extrabold text-[#F7F5EF]">
          ₹{event.ticketPrice}
          <span className="text-xs font-normal text-[#92938D] ml-1.5">
            / ticket
          </span>
        </div>

        {isFewSeatsLeft && (
          <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/40 text-[#F5D477] text-[11px] font-semibold">
            <span>🔥</span>
            <span>Only a few seats available!</span>
          </div>
        )}

        <ul className="mt-5 pt-4 border-t border-[#2A2D2B]/80 space-y-2.5 text-sm text-[#92938D]">
          <li className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#E8BD59]/15 text-[#E8BD59] text-xs">
              ✓
            </span>
            <span className="text-[#F7F5EF]/90">{event.venue}</span>
          </li>
          <li className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#E8BD59]/15 text-[#E8BD59] text-xs">
              ✓
            </span>
            <span>{formattedDate}</span>
          </li>
          <li className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#E8BD59]/15 text-[#E8BD59] text-xs">
              ✓
            </span>
            {isPast ? (
              <span className="text-[#92938D]">Event already started</span>
            ) : isSoldOut ? (
              <span className="text-rose-300 font-medium">Sold Out</span>
            ) : isFewSeatsLeft ? (
              <span className="text-[#F5D477] font-medium">
                Only {event.seatsAvailable} seats left
              </span>
            ) : (
              <span className="text-emerald-300 font-medium">
                {event.seatsAvailable} seats available
              </span>
            )}
          </li>
        </ul>
      </div>

      <button
        disabled={isDisabled}
        onClick={() => onBookClick(event)}
        className={`relative z-10 mt-6 w-full py-2.5 rounded-full text-sm font-semibold transition ${
          isDisabled
            ? 'bg-[#2A2D2B] text-[#92938D] cursor-not-allowed opacity-60'
            : 'bg-gradient-to-r from-[#E8BD59] to-[#F5D477] hover:brightness-105 text-[#0B0D0C] shadow-md'
        }`}
      >
        {isPast ? 'Event Started' : isSoldOut ? 'Sold Out' : 'Book Tickets'}
      </button>
    </div>
  );
}
