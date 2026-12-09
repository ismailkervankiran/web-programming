import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Status from "./Status";

// Giriş isteyen sayfaların sarmalayıcısı (asıl kontrol backend'de: 401)
function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();

  // Token kontrolü bitmeden karar verilmez; yoksa yenileyince girişe atılırdı
  if (loading) return <Status loading />;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default ProtectedRoute;
