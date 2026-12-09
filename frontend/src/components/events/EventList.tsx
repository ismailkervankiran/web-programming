import type { CampusEvent } from "../../types/campus-event";
import EventCard from "./EventCard";
import Status from "../layout/Status";

interface EventListProps {
  events: CampusEvent[];
  loading?: boolean;
  error?: string;
  emptyText?: string;
}

// Üç durum sırayla: yükleniyor → hata → boş → kartlar
function EventList({ events, loading = false, error = "", emptyText = "Henüz etkinlik yok." }: EventListProps) {
  if (loading) return <Status loading />;
  if (error) return <Status error={error} />;
  if (events.length === 0) return <p className="sonuc">{emptyText}</p>;

  return (
    <section className="etkinlik-listesi" aria-label="Etkinlikler">
      {events.map((event) => (
        <EventCard key={event._id} event={event} />
      ))}
    </section>
  );
}

export default EventList;
