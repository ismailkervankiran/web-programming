import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import type { CampusEvent } from "../types/campus-event";
import { useEvents } from "../context/EventsContext";
import { useAuth } from "../context/AuthContext";
import { getEventById } from "../api/event-service";
import { getErrorMessage } from "../api/client";
import { apiDateToInput } from "../utils/format-date";
import EventForm from "../components/forms/EventForm";
import Status from "../components/layout/Status";

function EditEventPage() {
  const { id = "" } = useParams();
  const { updateEvent } = useEvents();
  const { user } = useAuth();
  const navigate = useNavigate();
  // Son yanıt hangi id için geldi: adres değişince loading kendiliğinden true olur
  const [result, setResult] = useState<{ id: string; event?: CampusEvent; error?: string } | null>(null);
  const loading = result?.id !== id;
  const event = loading ? null : (result?.event ?? null);
  const error = loading ? "" : (result?.error ?? "");

  // Adres elle de açılabilir: etkinlik id ile API'den istenir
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

  // Sahibi değilse form yerine mesaj (asıl kontrol backend'de: 403)
  const notOwner = event !== null && user !== null && event.owner !== user._id;

  if (loading || error || !event || notOwner) {
    return (
      <>
        <Status loading={loading} error={notOwner ? "Bu etkinlik size ait değil." : error} />
        {!loading && (
          <p>
            <Link className="buton" to="/admin">
              ← Yönetime dön
            </Link>
          </p>
        )}
      </>
    );
  }

  return (
    <>
      <h2 className="bolum-baslik">Etkinlik Güncelle</h2>
      <EventForm
        // API'de tarih GG-AA-YYYY, kutuda YYYY-AA-GG; kontenjan etkinlikte sayı, formda metin
        initialData={{
          title: event.title,
          category: event.category,
          date: apiDateToInput(event.date),
          time: event.time,
          location: event.location,
          capacity: String(event.capacity),
          description: event.description
        }}
        submitText="Güncelle"
        onSubmit={async (data) => {
          await updateEvent(event._id, data); // state'teki eski etkinlik backend'in yanıtıyla değişir
          navigate("/admin");
        }}
      />
    </>
  );
}

export default EditEventPage;
