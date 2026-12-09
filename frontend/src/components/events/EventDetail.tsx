import { Link } from "react-router-dom";
import type { CampusEvent } from "../../types/campus-event";
import { useAuth } from "../../context/AuthContext";
import { apiDateToInput, formatDate } from "../../utils/format-date";

interface EventDetailProps {
  event: CampusEvent;
}

function EventDetail({ event }: EventDetailProps) {
  const { user } = useAuth();
  // Güncelle bağlantısı yalnızca sahibine (asıl kontrol backend'de: 403)
  const isOwner = user !== null && user._id === event.owner;

  return (
    <article className="detay">
      <div className="detay-ust">
        <section className="kunye">
          <h2>Etkinlik Künyesi</h2>
          <dl>
            <dt>Tarih</dt>
            <dd>
              <time dateTime={`${apiDateToInput(event.date)}T${event.time}`}>
                {formatDate(event.date)}, {event.time}
              </time>
            </dd>
            <dt>Yer</dt>
            <dd>{event.location}</dd>
            <dt>Kategori</dt>
            <dd>{event.category}</dd>
            <dt>Kontenjan</dt>
            <dd>{event.capacity} kişi</dd>
          </dl>
        </section>
      </div>

      <h2>Açıklama</h2>
      <p>{event.description}</p>
      <p className="form-butonlar">
        <Link className="buton" to="/events">
          ← Listeye dön
        </Link>
        {isOwner && (
          <Link className="buton" to={`/admin/${event._id}/edit`}>
            Bu etkinliği güncelle
          </Link>
        )}
      </p>
    </article>
  );
}

export default EventDetail;
