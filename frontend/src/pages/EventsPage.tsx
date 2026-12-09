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
  const [result, setResult] = useState<{ key: string; events: CampusEvent[]; error: string } | null>(null);

  const search = searchText.trim();
  const filtering = search !== "" || category !== "";
  // Son yanıt bu arama için değilse yükleniyor
  const key = `${search}|${category}`;
  const loading = filtering && result?.key !== key;

  // Arama ya da kategori değişince GET /events?search=...&category=... yeniden çağrılır
  useEffect(() => {
    if (!filtering) return; // süzme yoksa context'teki tam liste gösterilir
    let ignore = false; // eski isteğin geç gelen yanıtı yenisinin üstüne yazılmasın
    // Her tuşta değil, yazma 300 ms durunca istek atılır
    const timer = setTimeout(() => {
      getEvents({ search, category })
        .then((list) => {
          if (!ignore) setResult({ key, events: list, error: "" });
        })
        .catch((err) => {
          if (!ignore) setResult({ key, events: [], error: getErrorMessage(err) });
        });
    }, 300);
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [filtering, key, search, category]);

  const shown = filtering
    ? { events: loading ? [] : (result?.events ?? []), loading, error: loading ? "" : (result?.error ?? "") }
    : all;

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
