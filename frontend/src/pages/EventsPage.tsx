import { useEffect, useState } from "react";
import { categories, type CampusEvent, type Category } from "../types/campus-event";
import { useEvents } from "../context/EventsContext";
import { getEvents } from "../api/event-service";
import { getErrorMessage } from "../api/client";
import EventFilter from "../components/events/EventFilter";
import EventList from "../components/events/EventList";

function EventsPage() {
  const all = useEvents();
  // Arama ve kategori sadece bu sayfanın işi: state burada
  const [searchText, setSearchText] = useState("");
  const [category, setCategory] = useState<Category | "">("");
  // Süzülmüş sonuç backend'den gelir; tarayıcıda filter ile süzülmez
  const [results, setResults] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const search = searchText.trim();
  const filtering = search !== "" || category !== "";

  // Arama ya da kategori değişince GET /events?search=...&category=... yeniden çağrılır
  useEffect(() => {
    if (!filtering) return; // süzme yoksa context'teki tam liste gösterilir
    let ignore = false; // eski isteğin geç gelen yanıtı yenisinin üstüne yazılmasın
    setLoading(true);
    setError("");
    // Her tuşta değil, yazma 300 ms durunca istek atılır
    const timer = setTimeout(() => {
      getEvents({ search, category })
        .then((list) => {
          if (!ignore) setResults(list);
        })
        .catch((err) => {
          if (!ignore) setError(getErrorMessage(err));
        })
        .finally(() => {
          if (!ignore) setLoading(false);
        });
    }, 300);
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [filtering, search, category]);

  const shown = filtering ? { events: results, loading, error } : all;

  return (
    <>
      <EventFilter
        searchText={searchText}
        category={category}
        categories={categories}
        onSearchChange={setSearchText}
        onCategoryChange={setCategory}
      />
      {!shown.loading && !shown.error && shown.events.length > 0 && (
        <p className="sonuc">{shown.events.length} etkinlik listeleniyor.</p>
      )}
      <EventList
        events={shown.events}
        loading={shown.loading}
        error={shown.error}
        emptyText={filtering ? "Aramanıza uygun etkinlik bulunamadı." : "Henüz etkinlik yok."}
      />
    </>
  );
}

export default EventsPage;
