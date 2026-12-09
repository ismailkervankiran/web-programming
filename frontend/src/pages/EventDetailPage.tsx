import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { CampusEvent } from "../types/campus-event";
import { getEventById } from "../api/event-service";
import { getErrorMessage } from "../api/client";
import EventDetail from "../components/events/EventDetail";
import Status from "../components/layout/Status";

// Detay listeden bulunmaz: adres doğrudan açılabilir, sayfa kendi verisini ister
function EventDetailPage() {
  const { id = "" } = useParams();
  // Son yanıt hangi id için geldi: adres değişince loading kendiliğinden true olur
  const [result, setResult] = useState<{ id: string; event?: CampusEvent; error?: string } | null>(null);
  const loading = result?.id !== id;
  const event = loading ? null : (result?.event ?? null);
  const error = loading ? "" : (result?.error ?? "");

  // id değişince yeniden: GET /events/:id (yoksa backend 404 → "Kayıt bulunamadı.")
  useEffect(() => {
    let ignore = false;
    getEventById(id)
      .then((found) => {
        if (!ignore) setResult({ id, event: found });
      })
      .catch((err) => {
        if (!ignore) setResult({ id, error: getErrorMessage(err) });
      });
    return () => {
      ignore = true;
    };
  }, [id]);

  if (loading || error || !event) {
    return (
      <>
        <Status loading={loading} error={error} />
        {!loading && (
          <p>
            <Link className="buton" to="/events">
              ← Listeye dön
            </Link>
          </p>
        )}
      </>
    );
  }

  return <EventDetail event={event} />;
}

export default EventDetailPage;
