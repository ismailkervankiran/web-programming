import { client } from "./client";
import type { CampusEvent, Category, EventInput } from "../types/campus-event";

export interface EventQuery {
  search?: string;
  category?: Category | "";
}

// GET /events?search=...&category=...  (süzmeyi backend yapar; boş değerler gönderilmez)
export async function getEvents(query: EventQuery = {}): Promise<CampusEvent[]> {
  const params: Record<string, string> = {};
  if (query.search) params.search = query.search;
  if (query.category) params.category = query.category;
  const { data } = await client.get<CampusEvent[]>("/events", { params });
  return data;
}

// GET /events/upcoming  (bugün ve sonrası, en yakın önce)
export async function getUpcomingEvents(): Promise<CampusEvent[]> {
  const { data } = await client.get<CampusEvent[]>("/events/upcoming");
  return data;
}

// GET /events/:id
export async function getEventById(id: string): Promise<CampusEvent> {
  const { data } = await client.get<CampusEvent>(`/events/${encodeURIComponent(id)}`);
  return data;
}

// POST /events  (token interceptor'dan gelir)
export async function createEvent(input: EventInput): Promise<CampusEvent> {
  const { data } = await client.post<CampusEvent>("/events", input);
  return data;
}

// PATCH /events/:id
export async function updateEvent(id: string, input: EventInput): Promise<CampusEvent> {
  const { data } = await client.patch<CampusEvent>(`/events/${encodeURIComponent(id)}`, input);
  return data;
}

// DELETE /events/:id  (204, gövde yok)
export async function deleteEvent(id: string): Promise<void> {
  await client.delete(`/events/${encodeURIComponent(id)}`);
}
