import { useEffect, useState } from 'react';
import {
  addSeatsToEvent,
  createEvent,
  deleteEvent,
  fetchUpcomingEvents,
  updateEvent,
} from '../api/eventApi';
import { fetchAllBookings } from '../api/bookingApi';
import { useAuth } from '../context/AuthContext';
import { BookingItem, EventItem } from '../types';
import { EventFormModal } from '../components/EventFormModal';
import { AddSeatsModal } from '../components/AddSeatsModal';
import { CustomSelect } from '../components/CustomSelect';
import { ChangePasswordModal } from '../components/ChangePasswordModal';

type AdminTab = 'overview' | 'create' | 'events' | 'bookings' | 'account';

export function AdminDashboardPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [events, setEvents] = useState<EventItem[]>([]);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  // Modals for Manage Events & Account
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [seatsEvent, setSeatsEvent] = useState<EventItem | null>(null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [eventFilter, setEventFilter] = useState('');

  // Inline Create Event form state
  const [eventCode, setEventCode] = useState('');
  const [name, setName] = useState('');
  const [venue, setVenue] = useState('');
  const [category, setCategory] = useState('concert');
  const [dateTime, setDateTime] = useState('');
  const [ticketPrice, setTicketPrice] = useState(499);
  const [seatsAvailable, setSeatsAvailable] = useState(100);
  const [creating, setCreating] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [eventsList, bookingsList] = await Promise.all([
        fetchUpcomingEvents(),
        fetchAllBookings(),
      ]);
      setEvents(eventsList);
      setBookings(bookingsList);
    } catch {
      setError('Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const showSuccess = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setCreating(true);
    try {
      await createEvent({
        eventCode,
        name,
        venue,
        category,
        dateTime: new Date(dateTime).toISOString(),
        ticketPrice: Number(ticketPrice),
        seatsAvailable: Number(seatsAvailable),
      });
      setEventCode('');
      setName('');
      setVenue('');
      setDateTime('');
      setTicketPrice(499);
      setSeatsAvailable(100);
      showSuccess('Event created successfully!');
      await loadData();
      setActiveTab('events');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Failed to create event.';
      setError(msg);
    } finally {
      setCreating(false);
    }
  };

  const handleUpdateEvent = async (payload: {
    eventCode: string;
    name: string;
    venue: string;
    category: string;
    dateTime: string;
    ticketPrice: number;
    seatsAvailable: number;
  }) => {
    if (!editingEvent) return;
    await updateEvent(editingEvent.id, payload);
    showSuccess('Event updated successfully!');
    await loadData();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;
    try {
      await deleteEvent(id);
      showSuccess('Event deleted.');
      await loadData();
    } catch {
      setError('Failed to delete event.');
    }
  };

  const handleAddSeats = async (eventId: string, seats: number) => {
    await addSeatsToEvent(eventId, seats);
    showSuccess(`Added ${seats} seats!`);
    await loadData();
  };

  const totalSeats = events.reduce((sum, e) => sum + e.seatsAvailable, 0);
  const confirmedBookings = bookings.filter((b) => b.status === 'confirmed');
  const totalTicketsBooked = confirmedBookings.reduce(
    (sum, b) => sum + b.tickets,
    0
  );
  const bookedEventsCount = new Set(
    confirmedBookings.map((b) => b.eventId)
  ).size;
  const totalRevenue = confirmedBookings.reduce(
    (sum, b) => sum + b.totalPrice,
    0
  );

  const filteredEvents = events.filter(
    (e) =>
      e.name.toLowerCase().includes(eventFilter.toLowerCase()) ||
      e.eventCode.toLowerCase().includes(eventFilter.toLowerCase()) ||
      e.venue.toLowerCase().includes(eventFilter.toLowerCase())
  );

  const menuItems: { id: AdminTab; label: string; icon: string }[] = [
    { id: 'overview', label: 'Dashboard Overview', icon: '📊' },
    { id: 'create', label: 'Create Event', icon: '➕' },
    { id: 'events', label: 'Manage Events', icon: '🎫' },
    { id: 'bookings', label: 'All Bookings', icon: '🧾' },
    { id: 'account', label: 'Account Info', icon: '👤' },
  ];

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl border border-[#2A2D2B] bg-[#0B0D0C] text-[#F7F5EF] placeholder-[#92938D]/60 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8BD59]';

  return (
    <div className="min-h-screen bg-[#0B0D0C] flex flex-col">
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex-1 flex flex-col lg:flex-row gap-6">
        {/* Left Narrow Sidebar Menu */}
        <aside className="w-full lg:w-64 shrink-0">
          <div className="bg-[#171A18] border border-[#2A2D2B] rounded-2xl p-4 space-y-2 sticky top-24">
            <div className="px-3 py-2 border-b border-[#2A2D2B] mb-2">
              <p className="text-[11px] uppercase tracking-wider text-[#E8BD59] font-semibold">
                Admin Workspace
              </p>
              <p className="text-sm font-bold text-[#F7F5EF] mt-0.5 truncate">
                {user?.name}
              </p>
            </div>

            {menuItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setError('');
                    setActiveTab(item.id);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition text-left ${
                    isActive
                      ? 'bg-[#E8BD59] text-[#0B0D0C] font-semibold shadow-sm'
                      : 'text-[#92938D] hover:text-[#F7F5EF] hover:bg-[#0B0D0C]/60'
                  }`}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Wider Content Area */}
        <main className="flex-1 min-w-0 space-y-6">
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

          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-[#F7F5EF]">
                    Admin Dashboard Overview
                  </h1>
                  <p className="mt-1 text-sm text-[#92938D]">
                    Real-time summary of running events, seats, and bookings.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('create')}
                  className="px-5 py-2.5 rounded-full bg-[#E8BD59] hover:bg-[#F5D477] text-[#0B0D0C] text-sm font-semibold"
                >
                  + Create Event
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-[#171A18] border border-[#2A2D2B] rounded-2xl p-5">
                  <div className="text-xs font-semibold text-[#92938D] uppercase">
                    Running Events
                  </div>
                  <div className="mt-1.5 text-3xl font-bold text-[#F7F5EF]">
                    {events.length}
                  </div>
                </div>
                <div className="bg-[#171A18] border border-[#2A2D2B] rounded-2xl p-5">
                  <div className="text-xs font-semibold text-[#92938D] uppercase">
                    Available Seats
                  </div>
                  <div className="mt-1.5 text-3xl font-bold text-[#E8BD59]">
                    {totalSeats}
                  </div>
                </div>
                <div className="bg-[#171A18] border border-[#2A2D2B] rounded-2xl p-5">
                  <div className="text-xs font-semibold text-[#92938D] uppercase">
                    Tickets Booked
                  </div>
                  <div className="mt-1.5 text-3xl font-bold text-emerald-300">
                    {totalTicketsBooked}
                  </div>
                  <div className="mt-1 text-xs text-[#92938D]">
                    across {bookedEventsCount}{' '}
                    {bookedEventsCount === 1 ? 'event' : 'events'}
                  </div>
                </div>
                <div className="bg-[#171A18] border border-[#2A2D2B] rounded-2xl p-5">
                  <div className="text-xs font-semibold text-[#92938D] uppercase">
                    Total Revenue
                  </div>
                  <div className="mt-1.5 text-3xl font-bold text-[#F5D477]">
                    ₹{totalRevenue}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-[#171A18] border border-[#2A2D2B] rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-[#F7F5EF]">
                      Upcoming Events
                    </h2>
                    <button
                      onClick={() => setActiveTab('events')}
                      className="text-xs text-[#E8BD59] hover:underline"
                    >
                      Manage all →
                    </button>
                  </div>
                  {events.length === 0 ? (
                    <p className="text-sm text-[#92938D]">No events yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {events.slice(0, 4).map((evt) => (
                        <div
                          key={evt.id}
                          className="flex items-center justify-between p-3 rounded-xl bg-[#0B0D0C] border border-[#2A2D2B]"
                        >
                          <div>
                            <div className="text-sm font-semibold text-[#F7F5EF]">
                              {evt.name}
                            </div>
                            <div className="text-xs text-[#92938D]">
                              {evt.eventCode} · {evt.venue}
                            </div>
                          </div>
                          <span className="text-xs font-semibold text-[#E8BD59]">
                            {evt.seatsAvailable} seats
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-[#171A18] border border-[#2A2D2B] rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-[#F7F5EF]">
                      Recent Bookings
                    </h2>
                    <button
                      onClick={() => setActiveTab('bookings')}
                      className="text-xs text-[#E8BD59] hover:underline"
                    >
                      View all →
                    </button>
                  </div>
                  {bookings.length === 0 ? (
                    <p className="text-sm text-[#92938D]">No bookings yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {bookings.slice(0, 4).map((b) => (
                        <div
                          key={b.id}
                          className="flex items-center justify-between p-3 rounded-xl bg-[#0B0D0C] border border-[#2A2D2B]"
                        >
                          <div>
                            <div className="text-sm font-semibold text-[#F7F5EF]">
                              {b.event?.name || b.eventId}
                            </div>
                            <div className="text-xs text-[#92938D]">
                              {b.user?.name || b.userId} · {b.tickets} ticket(s)
                            </div>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize ${
                              b.status === 'confirmed'
                                ? 'bg-emerald-500/15 text-emerald-300'
                                : 'bg-[#2A2D2B] text-[#92938D]'
                            }`}
                          >
                            {b.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CREATE EVENT */}
          {activeTab === 'create' && (
            <div className="bg-[#171A18] border border-[#2A2D2B] rounded-2xl p-6 sm:p-8 max-w-2xl">
              <h1 className="text-2xl font-bold text-[#F7F5EF]">
                Create New Event
              </h1>
              <p className="mt-1 text-sm text-[#92938D] mb-6">
                Add a new upcoming event with a unique event code.
              </p>

              <form onSubmit={handleCreateEvent} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#92938D] mb-1">
                      Event Code (Unique)
                    </label>
                    <input
                      required
                      value={eventCode}
                      onChange={(e) => setEventCode(e.target.value)}
                      placeholder="e.g. CONC-2027"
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
                    placeholder="e.g. Midnight Synth Live"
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
                    placeholder="e.g. Phoenix Arena, Mumbai"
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
                      onChange={(e) =>
                        setSeatsAvailable(Number(e.target.value))
                      }
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={creating}
                    className="px-6 py-2.5 rounded-full bg-[#E8BD59] hover:bg-[#F5D477] text-[#0B0D0C] text-sm font-semibold disabled:opacity-60"
                  >
                    {creating ? 'Creating...' : 'Create Event'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 3: MANAGE EVENTS */}
          {activeTab === 'events' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-bold text-[#F7F5EF]">
                    Manage Events
                  </h1>
                  <p className="text-sm text-[#92938D]">
                    Edit event details, add seats, or delete events.
                  </p>
                </div>
                <input
                  type="text"
                  value={eventFilter}
                  onChange={(e) => setEventFilter(e.target.value)}
                  placeholder="Filter by code, name, venue..."
                  className="px-4 py-2 rounded-full bg-[#171A18] border border-[#2A2D2B] text-[#F7F5EF] placeholder-[#92938D] text-xs focus:outline-none focus:ring-1 focus:ring-[#E8BD59] w-full sm:w-64"
                />
              </div>

              <div className="bg-[#171A18] border border-[#2A2D2B] rounded-2xl overflow-x-auto">
                {loading ? (
                  <div className="p-8 text-center text-sm text-[#92938D]">
                    Loading events...
                  </div>
                ) : filteredEvents.length === 0 ? (
                  <div className="p-10 text-center text-sm text-[#92938D]">
                    No events found.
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
                      {filteredEvents.map((evt) => (
                        <tr key={evt.id} className="hover:bg-[#0B0D0C]/40">
                          <td className="px-5 py-4 font-mono text-xs text-[#E8BD59]">
                            {evt.eventCode}
                          </td>
                          <td className="px-5 py-4">
                            <div className="font-semibold text-[#F7F5EF]">
                              {evt.name}
                            </div>
                            <div className="text-xs text-[#92938D]">
                              {evt.venue}
                            </div>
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
                              onClick={() => setEditingEvent(evt)}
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
            </div>
          )}

          {/* TAB 4: ALL BOOKINGS */}
          {activeTab === 'bookings' && (
            <div className="space-y-4">
              <div>
                <h1 className="text-2xl font-bold text-[#F7F5EF]">
                  All Bookings
                </h1>
                <p className="text-sm text-[#92938D]">
                  Track all ticket reservations and cancellations across events.
                </p>
              </div>

              <div className="bg-[#171A18] border border-[#2A2D2B] rounded-2xl overflow-x-auto">
                {loading ? (
                  <div className="p-8 text-center text-sm text-[#92938D]">
                    Loading bookings...
                  </div>
                ) : bookings.length === 0 ? (
                  <div className="p-10 text-center text-sm text-[#92938D]">
                    No bookings recorded yet.
                  </div>
                ) : (
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#0B0D0C] text-[#92938D] text-xs uppercase border-b border-[#2A2D2B]">
                      <tr>
                        <th className="px-5 py-3.5">Attendee</th>
                        <th className="px-5 py-3.5">Event</th>
                        <th className="px-5 py-3.5">Tickets</th>
                        <th className="px-5 py-3.5">Total Price</th>
                        <th className="px-5 py-3.5">Booked At</th>
                        <th className="px-5 py-3.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#2A2D2B]">
                      {bookings.map((b) => (
                        <tr key={b.id} className="hover:bg-[#0B0D0C]/40">
                          <td className="px-5 py-4">
                            <div className="font-semibold text-[#F7F5EF]">
                              {b.user?.name || 'User'}
                            </div>
                            <div className="text-xs text-[#92938D]">
                              {b.user?.email || b.userId}
                            </div>
                          </td>
                          <td className="px-5 py-4">
                            <div className="font-semibold text-[#F7F5EF]">
                              {b.event?.name || b.eventId}
                            </div>
                            {b.event?.eventCode && (
                              <div className="text-xs font-mono text-[#E8BD59]">
                                {b.event.eventCode}
                              </div>
                            )}
                          </td>
                          <td className="px-5 py-4 text-[#F7F5EF]">
                            {b.tickets}
                          </td>
                          <td className="px-5 py-4 font-semibold text-[#E8BD59]">
                            ₹{b.totalPrice}
                          </td>
                          <td className="px-5 py-4 text-xs text-[#92938D]">
                            {new Date(b.bookedAt).toLocaleString(undefined, {
                              dateStyle: 'medium',
                              timeStyle: 'short',
                            })}
                          </td>
                          <td className="px-5 py-4">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                                b.status === 'confirmed'
                                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                  : 'bg-[#2A2D2B] text-[#92938D]'
                              }`}
                            >
                              {b.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* TAB 5: ACCOUNT INFO */}
          {activeTab === 'account' && (
            <div className="bg-[#171A18] border border-[#2A2D2B] rounded-2xl p-6 sm:p-8 max-w-lg space-y-4">
              <h1 className="text-2xl font-bold text-[#F7F5EF]">
                Admin Account Info
              </h1>
              <div className="space-y-3 pt-2 text-sm">
                <div className="p-4 rounded-xl bg-[#0B0D0C] border border-[#2A2D2B]">
                  <div className="text-xs text-[#92938D]">Full Name</div>
                  <div className="font-semibold text-[#F7F5EF] mt-0.5">
                    {user?.name}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-[#0B0D0C] border border-[#2A2D2B]">
                  <div className="text-xs text-[#92938D]">Email</div>
                  <div className="font-semibold text-[#F7F5EF] mt-0.5">
                    {user?.email}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-[#0B0D0C] border border-[#2A2D2B]">
                  <div className="text-xs text-[#92938D]">Role</div>
                  <div className="font-semibold text-[#E8BD59] uppercase mt-0.5">
                    {user?.role}
                  </div>
                </div>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(true)}
                  className="px-5 py-2.5 rounded-full bg-[#E8BD59] hover:bg-[#F5D477] text-[#0B0D0C] text-sm font-semibold transition"
                >
                  Update Password
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      <footer className="border-t border-[#2A2D2B] py-5 text-center text-xs text-[#92938D]">
        © {new Date().getFullYear()} Tixora — Admin Console
      </footer>

      {editingEvent && (
        <EventFormModal
          initialEvent={editingEvent}
          onClose={() => setEditingEvent(null)}
          onSave={handleUpdateEvent}
        />
      )}

      {seatsEvent && (
        <AddSeatsModal
          event={seatsEvent}
          onClose={() => setSeatsEvent(null)}
          onConfirm={handleAddSeats}
        />
      )}

      {showPasswordModal && (
        <ChangePasswordModal onClose={() => setShowPasswordModal(false)} />
      )}
    </div>
  );
}
