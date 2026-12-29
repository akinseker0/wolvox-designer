import { NotFoundCard } from "@/components/not-found-card";

// Eşleşmeyen her adres (uygulama menüsü olmadan, giriş sayfası düzeninde)
export default function NotFound() {
  return <div className="login-wrap"><NotFoundCard className="card login" /></div>;
}
