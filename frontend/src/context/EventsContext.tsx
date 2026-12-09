import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { CampusEvent, Category, EventFormData, EventInput } from "../types/campus-event";
import * as eventService from "../api/event-service";
import { getErrorMessage } from "../api/client";
import { inputDateToApi } from "../utils/format-date";

interface EventsContextValue {
  events: CampusEvent[];
  loading: boolean;
  error: string;
  addEvent: (data: EventFormData) => Promise<CampusEvent>;
  updateEvent: (id: string, data: EventFormData) => Promise<CampusEvent>;
  deleteEvent: (id: string) => Promise<void>;
}

const EventsContext = createContext<EventsContextValue | null>(null);

// Form verisini API'nin beklediği gövdeye çevirir: kontenjan sayı, tarih GG-AA-YYYY, owner yok
function toInput(data: EventFormData): EventInput {
  return {
    title: data.title.trim(),
    category: data.category as Category,
    date: inputDateToApi(data.date),
    time: data.time,
    location: data.location.trim(),
    description: data.description.trim(),
    capacity: Number(data.capacity)
  };
}

// Backend'deki sıra: tarihe göre, aynı gün saate göre
function byDate(a: CampusEvent, b: CampusEvent): number {
  const key = (e: CampusEvent) => `${e.date.split("-").reverse().join("")}${e.time}`;
  return key(a).localeCompare(key(b));
}

export function EventsProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<CampusEvent[]>([]); // sahte liste değil, boş dizi
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Bileşen ilk açıldığında bir kez: bağımlılık dizisi [] (yoksa istek sonsuz döngüde tekrar eder)
  useEffect(() => {
    let ignore = false; // StrictMode'daki ikinci çalıştırmada eski yanıt yazılmasın
    eventService
      .getEvents()
      .then((list) => {
        if (!ignore) setEvents(list);
      })
      .catch((err) => {
        if (!ignore) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  // Önce API, sonra state: istek başarısızsa ekran yalan söylemez.
  // State'e form verisi değil backend'in yanıtı (_id ve owner içinde) yazılır.
  async function addEvent(data: EventFormData) {
    const created = await eventService.createEvent(toInput(data));
    setEvents((prev) => [...prev, created].sort(byDate));
    return created;
  }

  async function updateEvent(id: string, data: EventFormData) {
    const updated = await eventService.updateEvent(id, toInput(data));
    setEvents((prev) => prev.map((e) => (e._id === id ? updated : e)).sort(byDate));
    return updated;
  }

  async function deleteEvent(id: string) {
    await eventService.deleteEvent(id);
    setEvents((prev) => prev.filter((e) => e._id !== id));
  }

  return (
    <EventsContext.Provider value={{ events, loading, error, addEvent, updateEvent, deleteEvent }}>
      {children}
    </EventsContext.Provider>
  );
}

// Kendi hook'umuz: useContext'i kısaltır
// eslint-disable-next-line react-refresh/only-export-components
export function useEvents() {
  const value = useContext(EventsContext);
  if (value === null) throw new Error("useEvents, EventsProvider içinde kullanılmalı.");
  return value;
}
