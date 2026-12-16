import { requireUser, can } from "@/lib/auth";
import { PageHead } from "@/components/ui";
import { ILLER } from "@/lib/iller";
import { OfflineApp } from "./offline-app";

// İnternetsiz işlemler: veriler telefondan okunur, işlemler sıraya alınır ve internet gelince kaydedilir.
// Sayfa telefona kaydedilir (public/sw.js) ve internet yokken de açılır; bu yüzden burada veritabanı okunmaz.
export default async function Cevrimdisi() {
  const me = await requireUser();
  return (
    <>
      <PageHead title="İnternetsiz işlemler" sub="İnternet olmasa da işlem yapın; telefonda saklanır ve internet gelince kendiliğinden kaydedilir." />
      <OfflineApp userId={me.id} userName={me.name} isTech={can(me, "staff.technician") && can(me, "workorders.own")} impersonating={!!me.impersonatorId} iller={ILLER} />
    </>
  );
}
