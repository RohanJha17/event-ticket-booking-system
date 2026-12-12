import { useEffect, useState } from 'react';
import {
  addSeatsToEvent,
  createEvent,
  deleteEvent,
  fetchUpcomingEvents,
  updateEvent,
} from '../api/eventApi';
import { EventItem } from '../types';
import { EventFormModal } from '../components/EventFormModal';
import { AddSeatsModal } from '../components/AddSeatsModal';

export function AdminDashboardPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [seatsEvent, setSeatsEvent] = useState<EventItem | null>(null);

  const loadEvents = async () => {
    setLoading(true);
    setError('');
    try {
      const list = await fetchUpcomingEvents();
      setEvents(list);
    } catch {
      setError('Failed to load events.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadEvents();
  }, []);

  const handleSaveEvent = async (payload: {
    eventCode: string;
    name: string;
    venue: string;
    category: string;
    dateTime: string;
    ticketPrice: number;
    seatsAvailable: number;
  }) => {
    if (editingEvent) {
      await updateEvent(editingEvent.id, payload);
    } else {
      await createEvent(payload);
    }
    await loadEvents();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;
    try {
      await deleteEvent(id);
      await loadEvents();
    } catch {
      setError('Failed to delete event.');
    }
  };

  const handleAddSeats = async (eventId: string, seats: number) => {
    await addSeatsToEvent(eventId, seats);
    await loadEvents();
  };

  const totalSeats = events.reduce((sum, e) => sum + e.seatsAvailable, 0);

  return (
    <div className="min-h-screen bg-[#0B0D0C]">
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#F7F5EF]">Admin Console</h1>
            <p className="mt-1 text-sm text-[#92938D]">
              Create, update, delete events, and manage seat inventory.
            </p>
          </div>
          <button
            onClick={() => {
              setEditingEvent(null);
              setShowFormModal(true);
            }}
            className="px-5 py-2.5 rounded-full bg-[#E8BD59] hover:bg-[#F5D477] text-[#0B0D0C] text-sm font-semibold shadow-sm"
          >
            + Add Event
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-[#171A18] border border-[#2A2D2B] rounded-2xl p-5">
            <div className="text-xs font-semibold text-[#92938D] uppercase">
              Upcoming Events
            </div>
            <div className="mt-1 text-3xl font-bold text-[#F7F5EF]">
              {events.length}
            </div>
          </div>
          <div className="bg-[#171A18] border border-[#2A2D2B] rounded-2xl p-5">
            <div className="text-xs font-semibold text-[#92938D] uppercase">
              Total Available Seats
            </div>
            <div className="mt-1 text-3xl font-bold text-[#E8BD59]">
              {totalSeats}
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-rose-500/15 border border-rose-500/30 text-rose-300 text-sm px-4 py-3 rounded-xl">
            {error}
          </div>
        )}

        <div className="bg-[#171A18] border border-[#2A2D2B] rounded-2xl overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-sm text-[#92938D]">
              Loading events...
            </div>
          ) : events.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#92938D]">
              No upcoming events yet. Click &ldquo;+ Add Event&rdquo; to create one.
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-[#0B0D0C] text-[#92938D] text-xs uppercase border-b border-[#2A2D2B]">
                <tr>
                  <th className="px-5 py-3.5">Code</th>
                  <th className="px-5 py-3.5">Event</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5">Price</th>
                  <th className="px-5 py-3.5">Seats</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2A2D2B]">
                {events.map((evt) => (
                  <tr key={evt.id} className="hover:bg-[#0B0D0C]/40">
                    <td className="px-5 py-4 font-mono text-xs text-[#E8BD59]">
                      {evt.eventCode}
                    </td>
                    <td className="px-5 py-4">
                      <div className="font-semibold text-[#F7F5EF]">
                        {evt.name}
                      </div>
                      <div className="text-xs text-[#92938D]">{evt.venue}</div>
                    </td>
                    <td className="px-5 py-4 capitalize text-[#F7F5EF]">
                      {evt.category}
                    </td>
                    <td className="px-5 py-4 text-xs text-[#92938D]">
                      {new Date(evt.dateTime).toLocaleString(undefined, {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </td>
                    <td className="px-5 py-4 font-semibold text-[#F7F5EF]">
                      ₹{evt.ticketPrice}
                    </td>
                    <td className="px-5 py-4 font-semibold text-[#E8BD59]">
                      {evt.seatsAvailable}
                    </td>
                    <td className="px-5 py-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => setSeatsEvent(evt)}
                        className="px-3 py-1 rounded-full bg-[#E8BD59]/15 text-[#E8BD59] hover:bg-[#E8BD59]/25 text-xs font-semibold"
                      >
                        + Seats
                      </button>
                      <button
                        onClick={() => {
                          setEditingEvent(evt);
                          setShowFormModal(true);
                        }}
                        className="px-3 py-1 rounded-full bg-[#2A2D2B] text-[#F7F5EF] hover:bg-[#3A3E3B] text-xs font-semibold"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => void handleDelete(evt.id)}
                        className="px-3 py-1 rounded-full bg-rose-500/15 text-rose-300 hover:bg-rose-500/25 text-xs font-semibold"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>

      {showFormModal && (
        <EventFormModal
          initialEvent={editingEvent}
          onClose={() => setShowFormModal(false)}
          onSave={handleSaveEvent}
        />
      )}

      {seatsEvent && (
        <AddSeatsModal
          event={seatsEvent}
          onClose={() => setSeatsEvent(null)}
          onConfirm={handleAddSeats}
        />
      )}
    </div>
  );
}
