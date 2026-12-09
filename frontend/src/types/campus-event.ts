export type Category = "Seminer" | "Atölye" | "Söyleşi" | "Yarışma";

// Backend'in kabul ettiği kategoriler (schema'daki enum ile aynı)
export const categories: Category[] = ["Seminer", "Atölye", "Söyleşi", "Yarışma"];

// API'den gelen etkinlik: kimlik _id, tarih GG-AA-YYYY, owner sahibinin _id'si
export interface CampusEvent {
  _id: string;
  title: string;
  category: Category;
  date: string; // GG-AA-YYYY ("15-10-2026")
  time: string; // SS:DD
  location: string;
  description: string;
  capacity: number;
  owner: string;
  createdAt?: string;
  updatedAt?: string;
}

// API'ye giden gövde: _id ve owner yok (owner'ı backend token'dan belirler)
export type EventInput = Omit<CampusEvent, "_id" | "owner" | "createdAt" | "updatedAt">;

// Formdaki değerler: input hep metin verdiği için kontenjan string, tarih YYYY-AA-GG
export interface EventFormData {
  title: string;
  category: Category | "";
  date: string;
  time: string;
  location: string;
  capacity: string;
  description: string;
}

// Her alana en fazla bir hata mesajı
export type EventFormErrors = Partial<Record<keyof EventFormData, string>>;
