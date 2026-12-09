import { useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage, getStatus } from "../api/client";

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [serverError, setServerError] = useState("");
  const [sending, setSending] = useState(false);
  const sendingRef = useRef(false); // aynı anda iki istek gitmesin

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sendingRef.current) return;

    // 1. Vizedeki alan kontrolleri
    const found: { email?: string; password?: string } = {};
    if (!email.includes("@")) found.email = "Geçerli bir e-posta girin.";
    if (password.length < 6) found.password = "Şifre en az 6 karakter olmalı.";
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    // 2. Geçtiyse context'teki login; istek sürerken düğme kilitli
    sendingRef.current = true;
    setSending(true);
    setServerError("");
    try {
      await login(email.trim(), password);
      navigate("/admin"); // 3. Başarılıysa yönetim sayfasına
    } catch (err) {
      // 4. Hata formun üstünde; yazılanlar silinmez. Hangisinin yanlış olduğu söylenmez.
      setServerError(getStatus(err) === 401 ? "E-posta ya da şifre hatalı." : getErrorMessage(err));
      sendingRef.current = false;
      setSending(false);
    }
  }

  return (
    <>
      {serverError && (
        <p className="mesaj mesaj-hata" role="alert">
          {serverError}
        </p>
      )}

      <form className="form" noValidate onSubmit={handleSubmit}>
        <p className="alan">
          <label htmlFor="email">E-posta</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={errors.email ? true : undefined}
          />
          <span className="hata-metni">{errors.email}</span>
        </p>
        <p className="alan">
          <label htmlFor="password">Şifre</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={errors.password ? true : undefined}
          />
          <span className="hata-metni">{errors.password}</span>
        </p>
        <p className="form-butonlar">
          <button type="submit" className="buton" disabled={sending}>
            {sending ? "Giriş yapılıyor…" : "Giriş yap"}
          </button>
        </p>
      </form>

      <p className="form-baglantilar">
        <Link to="/forgot-password">Şifremi unuttum</Link>
        <Link to="/register">Hesabın yok mu? Kayıt ol</Link>
      </p>
    </>
  );
}

export default LoginPage;
