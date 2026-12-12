import { apiClient } from './client';
import { BookingItem } from '../types';

export async function bookTickets(
  eventId: string,
  tickets: number
): Promise<BookingItem> {
  const { data } = await apiClient.post<{ booking: BookingItem }>(
    `/events/${eventId}/book`,
    { tickets }
  );
  return data.booking;
}

export async function fetchMyBookings(): Promise<BookingItem[]> {
  const { data } = await apiClient.get<{ bookings: BookingItem[] }>(
    '/bookings/me'
  );
  return data.bookings;
}

export async function fetchAllBookings(): Promise<BookingItem[]> {
  const { data } = await apiClient.get<{ bookings: BookingItem[] }>('/bookings');
  return data.bookings;
}

export async function cancelBooking(
  bookingId: string,
  tickets?: number
): Promise<BookingItem> {
  const { data } = await apiClient.post<{ booking: BookingItem }>(
    `/bookings/${bookingId}/cancel`,
    tickets !== undefined ? { tickets } : {}
  );
  return data.booking;
}
