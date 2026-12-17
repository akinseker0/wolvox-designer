import { requireUser } from "@/lib/auth";
import { ILLER } from "@/lib/iller";
import { OfflineApp } from "./offline-app";

// İnternetsiz çalışma ekranı. İnternetliyken "Bekleyen işlemler" olarak açılır. İnternet yokken servis çalışanı
// (public/sw.js) bu sayfanın telefondaki kopyasını açılmak istenen her adresle açar; OfflineApp adrese göre
// iş emirleri, müşteriler, görevler, stok vb. görünümü telefondaki verilerle gösterir. Burada veritabanı okunmaz.
export default async function Cevrimdisi({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const me = await requireUser();
  // Bu çizimin adresi: başka adresle açıldığında ilk çizim bununla yapılır (lib/ssr-url.ts)
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(await searchParams)) for (const x of [v ?? []].flat()) sp.append(k, x);
  const ssr = `/cevrimdisi${sp.size ? `?${sp}` : ""}`;
  return <OfflineApp ssr={ssr} userId={me.id} userName={me.name} impersonating={!!me.impersonatorId} iller={ILLER} />;
}
