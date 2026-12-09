import { useState } from "react";
import { Link } from "react-router-dom";
import { useEvents } from "../context/EventsContext";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../api/client";
import { formatDate } from "../utils/format-date";
import Status from "../components/layout/Status";

function AdminPage() {
  const { events, loading, error, deleteEvent } = useEvents();
  const { user } = useAuth();
  const [deleteError, setDeleteError] = useState("");
  const [deletingId, setDeletingId] = useState("");

  // Önce onay, sonra API (await), başarılıysa state'ten çıkar (context yapar)
  async function handleDelete(id: string, title: string) {
    if (!window.confirm(`"${title}" silinsin mi?`)) return;
    setDeletingId(id);
    setDeleteError("");
    try {
      await deleteEvent(id);
    } catch (err) {
      // Düğme gizli olsa da backend son sözü söyler: 403 → "Bu etkinlik size ait değil."
      setDeleteError(getErrorMessage(err));
    } finally {
      setDeletingId("");
    }
  }

  return (
    <>
      <p>
        <Link className="buton" to="/admin/new">
          + Yeni etkinlik
        </Link>
      </p>

      {deleteError && (
        <p className="mesaj mesaj-hata" role="alert">
          {deleteError}
        </p>
      )}

      {loading || error ? (
        <Status loading={loading} error={error} />
      ) : events.length === 0 ? (
        <p className="sonuc">Henüz etkinlik yok.</p>
      ) : (
        <table className="tablo">
          <thead>
            <tr>
              <th>Etkinlik</th>
              <th>Tarih</th>
              <th>Kategori</th>
              <th>İşlemler</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event) => (
              <tr key={event._id}>
                <td data-baslik="Etkinlik">{event.title}</td>
                <td data-baslik="Tarih">{formatDate(event.date)}</td>
                <td data-baslik="Kategori">{event.category}</td>
                <td className="islemler">
                  {/* Düzenle ve Sil yalnızca sahibine: owner === giriş yapanın _id'si */}
                  {user && event.owner === user._id ? (
                    <>
                      <Link className="buton" to={`/admin/${event._id}/edit`}>
                        Düzenle
                      </Link>
                      <button
                        type="button"
                        className="buton buton-sil"
                        disabled={deletingId === event._id}
                        onClick={() => handleDelete(event._id, event.title)}
                      >
                        {deletingId === event._id ? "Siliniyor…" : "Sil"}
                      </button>
                    </>
                  ) : (
                    <span className="baskasina-ait">Başkasına ait</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}

export default AdminPage;
