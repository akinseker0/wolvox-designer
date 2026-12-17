import { requireUser } from "@/lib/auth";
import { ILLER } from "@/lib/iller";
import { OfflineApp } from "./offline-app";

// İnternetsiz çalışma ekranı. İnternetliyken "Bekleyen işlemler" olarak açılır. İnternet yokken servis çalışanı
// (public/sw.js) bu sayfanın telefondaki kopyasını açılmak istenen her adresle açar; OfflineApp adrese göre
// iş emirleri, müşteriler, görevler, stok vb. görünümü telefondaki verilerle gösterir. Burada veritabanı okunmaz.
export default async function Cevrimdisi() {
  const me = await requireUser();
  return <OfflineApp userId={me.id} userName={me.name} impersonating={!!me.impersonatorId} iller={ILLER} />;
}
