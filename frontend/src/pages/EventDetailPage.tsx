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
  const [event, setEvent] = useState<CampusEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // id değişince yeniden: GET /events/:id (yoksa backend 404 → "Kayıt bulunamadı.")
  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError("");
    getEventById(id)
      .then((found) => {
        if (!ignore) setEvent(found);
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
