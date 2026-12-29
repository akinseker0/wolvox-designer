import Link from "next/link";

/** Bulunamadı sayfası (Next.js'in İngilizce "This page could not be found." yazısının yerine). */
export function NotFoundCard({ className = "card" }: { className?: string }) {
  return (
    <div className={className}>
      <h1>Sayfa bulunamadı</h1>
      <p className="muted">Aradığınız sayfa yok ya da kaydı silinmiş. Adresi kontrol edin ya da ana sayfadan devam edin.</p>
      <Link className="btn" href="/">Ana sayfa</Link>
    </div>
  );
}
