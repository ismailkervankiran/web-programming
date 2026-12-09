// import.meta.env.VITE_API_BASE_URL'in tipi (değer frontend/.env'den gelir)
interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
