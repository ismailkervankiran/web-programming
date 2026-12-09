import axios, { AxiosError } from "axios";

// Token localStorage'da bu anahtarla durur
export const TOKEN_KEY = "token";

// API adresi yalnızca .env'den gelir; kodda sabit adres ya da yedek değer yok
const baseURL = import.meta.env.VITE_API_BASE_URL;
if (!baseURL) {
  console.error("VITE_API_BASE_URL tanımlı değil: frontend/.env dosyasına ekleyin (.env.example'a bakın)");
}

// Bütün istekler bu tek istemciden geçer: adres ve token burada bir kez ayarlanır
export const client = axios.create({ baseURL });

// Request interceptor: her istekten hemen önce çalışır, token varsa başlığa yazar
client.interceptors.request.use((config) => {
  // Adres yoksa istek hiç gitmez; sayfa "Sunucuya ulaşılamadı." gösterir
  if (!baseURL) throw new AxiosError("VITE_API_BASE_URL tanımlı değil", AxiosError.ERR_BAD_REQUEST, config);

  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Yakalanan hatayı kullanıcıya gösterilecek tek bir cümleye çevirir
export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    // response yoksa sunucuya hiç ulaşılamamıştır (backend kapalı, CORS, adres yok)
    if (!err.response) return "Sunucuya ulaşılamadı.";

    switch (err.response.status) {
      case 401:
        return "Giriş yapmalısınız.";
      case 403:
        return "Bu etkinlik size ait değil.";
      case 404:
        return "Kayıt bulunamadı.";
    }

    // Diğerleri: backend'in { error: { message } } metni
    const message = err.response.data?.error?.message;
    if (typeof message === "string" && message) return message;
  }
  return "Beklenmeyen bir hata oluştu.";
}

// catch içinde durum koduna ulaşmak için (yanıt yoksa undefined)
export function getStatus(err: unknown): number | undefined {
  return axios.isAxiosError(err) ? err.response?.status : undefined;
}
