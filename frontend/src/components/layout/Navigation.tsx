import { startTransition } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

// Menü useAuth ile user'a bakıp karar verir
function Navigation() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  const menu = [
    { to: "/", label: "Ana Sayfa" },
    { to: "/events", label: "Etkinlikler" },
    // Giriş yapılmışsa Yönetim; yapılmamışsa Giriş ve Kayıt (token kontrolü sürerken ikisi de yok)
    ...(loading
      ? []
      : user
        ? [{ to: "/admin", label: "Yönetim" }]
        : [
            { to: "/login", label: "Giriş" },
            { to: "/register", label: "Kayıt" }
          ])
  ];

  // Çıkış: token silinir, ad kaybolur, ana sayfaya dönülür.
  // İkisi aynı geçişte: yoksa korumalı sayfa user'ı null görüp önce /login'e atar.
  function handleLogout() {
    startTransition(() => {
      logout();
      navigate("/");
    });
  }

  return (
    <nav className="menu">
      <ul>
        {menu.map((item) => (
          <li key={item.to}>
            {/* end: "/" sadece ana sayfada aktif olsun */}
            <NavLink to={item.to} end={item.to === "/"}>
              {item.label}
            </NavLink>
          </li>
        ))}
        {user && (
          <li className="menu-kullanici">
            <span className="menu-ad">{user.name}</span>
            <button type="button" className="menu-cikis" onClick={handleLogout}>
              Çıkış
            </button>
          </li>
        )}
      </ul>
    </nav>
  );
}

export default Navigation;
