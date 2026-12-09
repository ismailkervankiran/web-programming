// Backend'in döndürdüğü kullanıcı (passwordHash yanıta hiç girmez)
export interface User {
  _id: string;
  name: string;
  email: string;
}

// POST /auth/login yanıtı
export interface LoginResponse {
  token: string;
  user: User;
}
