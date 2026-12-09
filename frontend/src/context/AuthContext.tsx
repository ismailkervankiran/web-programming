import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "../types/user";
import * as authService from "../api/auth-service";
import { getStatus, TOKEN_KEY } from "../api/client";

interface AuthContextValue {
  user: User | null; // giriş yapan kullanıcı ya da null
  loading: boolean; // sayfa açılırken token kontrol ediliyor mu?
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  // Token varsa /auth/me yanıtı gelene kadar karar verilmez
  const [loading, setLoading] = useState(() => localStorage.getItem(TOKEN_KEY) !== null);

  // Sayfa yenilenince state sıfırlanır ama token localStorage'da durur: /auth/me'ye sorulur
  useEffect(() => {
    if (localStorage.getItem(TOKEN_KEY) === null) return; // token yoksa yapacak bir şey yok
    let ignore = false;
    authService
      .getCurrentUser()
      .then((me) => {
        if (!ignore) setUser(me);
      })
      .catch((err) => {
        // 401: token'ın süresi dolmuş ya da geçersiz → silinir
        if (!ignore && getStatus(err) === 401) localStorage.removeItem(TOKEN_KEY);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  async function login(email: string, password: string) {
    const { token, user } = await authService.login(email, password);
    localStorage.setItem(TOKEN_KEY, token); // yenilemede oturum kaybolmasın
    setUser(user);
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }

  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const value = useContext(AuthContext);
  if (value === null) throw new Error("useAuth, AuthProvider içinde kullanılmalı.");
  return value;
}
