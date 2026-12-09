import { useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { register } from "../api/auth-service";
import { getErrorMessage, getStatus } from "../api/client";

interface RegisterErrors {
  name?: string;
  email?: string;
  password?: string;
  password2?: string;
}

function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [serverError, setServerError] = useState("");
  const [sending, setSending] = useState(false);
  const sendingRef = useRef(false); // aynı anda iki kayıt isteği gitmesin

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sendingRef.current) return;

    // 1. Alan kontrolleri
    const found: RegisterErrors = {};
    if (name.trim().length < 3) found.name = "Ad soyad en az 3 karakter olmalı.";
    if (!email.includes("@")) found.email = "Geçerli bir e-posta girin.";
    if (password.length < 6) found.password = "Şifre en az 6 karakter olmalı.";
    if (password2 !== password) found.password2 = "Şifreler aynı değil.";
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    sendingRef.current = true;
    setSending(true);
    setServerError("");
    try {
      // 2. Servisteki register, 3. başarılıysa aynı bilgilerle login → yönetim sayfası
      await register(name.trim(), email.trim(), password);
      await login(email.trim(), password);
      navigate("/admin");
    } catch (err) {
      // 4. Aynı e-posta → 409
      setServerError(getStatus(err) === 409 ? "Bu e-posta zaten kayıtlı." : getErrorMessage(err));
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
          <label htmlFor="name">Ad Soyad</label>
          <input
            type="text"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={errors.name ? true : undefined}
          />
          <span className="hata-metni">{errors.name}</span>
        </p>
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
        <p className="alan">
          <label htmlFor="password2">Şifre (tekrar)</label>
          <input
            type="password"
            id="password2"
            value={password2}
            onChange={(e) => setPassword2(e.target.value)}
            aria-invalid={errors.password2 ? true : undefined}
          />
          <span className="hata-metni">{errors.password2}</span>
        </p>
        <p className="form-butonlar">
          <button type="submit" className="buton" disabled={sending}>
            {sending ? "Kayıt yapılıyor…" : "Kayıt ol"}
          </button>
        </p>
      </form>

      <p className="form-baglantilar">
        <Link to="/login">Zaten hesabın var mı? Giriş yap</Link>
      </p>
    </>
  );
}

export default RegisterPage;
