import Link from "next/link";
export default function Yetkisiz() {
  return (
    <div className="card">
      <h1>Bu sayfaya yetkiniz yok</h1>
      <p className="muted">Rolünüzde bu ekranın yetkisi kapalı. Yöneticiniz Personel → Yetkiler ekranından açabilir.</p>
      <Link className="btn" href="/">Ana sayfa</Link>
    </div>
  );
}
