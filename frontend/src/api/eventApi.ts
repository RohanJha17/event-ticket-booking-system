import { apiClient } from './client';
import { EventItem, EventSearchParams } from '../types';

export async function fetchUpcomingEvents(): Promise<EventItem[]> {
  const { data } = await apiClient.get<{ events: EventItem[] }>('/events');
  return data.events;
}

export async function fetchPublicUpcomingEvents(): Promise<EventItem[]> {
  const { data } = await apiClient.get<{ events: EventItem[] }>(
    '/public/events'
  );
  return data.events;
}

export async function searchEvents(
  params: EventSearchParams
): Promise<EventItem[]> {
  const cleanParams: Record<string, string> = {};
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== '') {
      cleanParams[key] = val;
    }
  });
  const { data } = await apiClient.get<{ events: EventItem[] }>(
    '/events/search',
    { params: cleanParams }
  );
  return data.events;
}

export async function searchPublicEvents(
  params: EventSearchParams
): Promise<EventItem[]> {
  const cleanParams: Record<string, string> = {};
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== '') {
      cleanParams[key] = val;
    }
  });
  const { data } = await apiClient.get<{ events: EventItem[] }>(
    '/public/events/search',
    { params: cleanParams }
  );
  return data.events;
}

export async function createEvent(payload: {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  seatsAvailable: number;
}): Promise<EventItem> {
  const { data } = await apiClient.post<{ event: EventItem }>(
    '/events',
    payload
  );
  return data.event;
}

export async function updateEvent(
  id: string,
  payload: Partial<{
    eventCode: string;
    name: string;
    venue: string;
    category: string;
    dateTime: string;
    ticketPrice: number;
    seatsAvailable: number;
  }>
): Promise<EventItem> {
  const { data } = await apiClient.put<{ event: EventItem }>(
    `/events/${id}`,
    payload
  );
  return data.event;
}

export async function deleteEvent(id: string): Promise<void> {
  await apiClient.delete(`/events/${id}`);
}

export async function addSeatsToEvent(
  id: string,
  seats: number
): Promise<EventItem> {
  const { data } = await apiClient.post<{ event: EventItem }>(
    `/events/${id}/add-seats`,
    { seats }
  );
  return data.event;
}
