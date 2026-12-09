import type { EventFormData, EventFormErrors } from "../types/campus-event";

// Form verisini kontrol eder; hata yoksa boş nesne {} döner
export function validateEvent(data: EventFormData): EventFormErrors {
  const errors: EventFormErrors = {};

  const title = data.title.trim().length;
  if (title < 3) errors.title = "Etkinlik adı en az 3 karakter olmalı.";
  else if (title > 100) errors.title = "Etkinlik adı en fazla 100 karakter olabilir.";
  if (data.category === "") errors.category = "Bir kategori seçin.";
  if (data.date === "") errors.date = "Tarih seçin.";
  if (data.time === "") errors.time = "Saat seçin.";
  if (data.location.trim() === "") errors.location = "Yer boş olamaz.";

  const capacity = Number(data.capacity);
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 1000)
    errors.capacity = "Kontenjan 1 ile 1000 arasında bir tam sayı olmalı.";

  const description = data.description.trim().length;
  if (description < 10) errors.description = "Açıklama en az 10 karakter olmalı.";
  else if (description > 500) errors.description = "Açıklama en fazla 500 karakter olabilir.";

  return errors;
}
