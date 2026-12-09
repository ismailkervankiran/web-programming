// API → kutu: "15-10-2026" → "2026-10-15" (input type="date" YYYY-AA-GG ister)
export function apiDateToInput(date: string): string {
  return date.split("-").reverse().join("-");
}

// Kutu → API: "2026-10-15" → "15-10-2026" (backend GG-AA-YYYY bekler)
export function inputDateToApi(date: string): string {
  return date.split("-").reverse().join("-");
}

// Ekranda: "15-10-2026" → "15 Ekim 2026"
export function formatDate(date: string): string {
  return new Date(`${apiDateToInput(date)}T00:00`).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}
