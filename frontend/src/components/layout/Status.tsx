interface StatusProps {
  loading?: boolean;
  error?: string;
}

// Veri gösteren her sayfadaki ortak durum yazıları: "Yükleniyor…" ya da hata mesajı
function Status({ loading = false, error = "" }: StatusProps) {
  if (loading) {
    return (
      <p className="sonuc" role="status">
        Yükleniyor…
      </p>
    );
  }
  if (error) {
    return (
      <p className="mesaj mesaj-hata" role="alert">
        {error}
      </p>
    );
  }
  return null;
}

export default Status;
