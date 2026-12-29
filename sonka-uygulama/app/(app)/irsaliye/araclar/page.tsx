import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table, Empty, F } from "@/components/ui";
import { Submit } from "@/components/client";
import { showPhone } from "@/lib/format";
import { saveVehicle, deleteVehicle } from "@/app/actions/waybills";
import { KeepForm } from "@/components/keep-form";

/** [MÜŞTERİ 9b.2-4] Sevkiyat araçları: plaka, dorse, sürücü. İrsaliyede seçilince sevk bilgisi araçtan dolar. */
export default async function Araclar({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePerm("waybills.manage");
  const sp = await searchParams;
  const vs = await db.vehicle.findMany({ orderBy: [{ isActive: "desc" }, { plate: "asc" }], include: { _count: { select: { waybills: true } } } });
  const ed = sp.duzenle ? vs.find((v) => v.id === sp.duzenle) ?? null : null;
  return (
    <>
      <PageHead title="Sevkiyat araçları" sub="İrsaliyede araç seçilince plaka ve sürücü bilgisi kendiliğinden dolar.">
        <Link className="btn" href="/irsaliye">İrsaliyeler</Link>
      </PageHead>
      <Card title={ed ? `Düzenle: ${ed.plate}` : "Araç ekle"}>
        <KeepForm action={saveVehicle} className="form-grid">
          {ed ? <input type="hidden" name="id" value={ed.id} /> : null}
          <F label="Plaka"><input name="plate" required maxLength={20} defaultValue={ed?.plate ?? ""} /></F>
          <F label="Dorse plakası"><input name="trailerPlate" maxLength={20} defaultValue={ed?.trailerPlate ?? ""} /></F>
          <F label="Araç adı"><input name="name" maxLength={80} defaultValue={ed?.name ?? ""} placeholder="Ör. Beyaz kamyonet" /></F>
          <F label="Sürücü"><input name="driverName" maxLength={120} defaultValue={ed?.driverName ?? ""} /></F>
          <F label="Sürücü telefonu"><input name="driverPhone" maxLength={30} inputMode="tel" defaultValue={ed?.driverPhone ?? ""} /></F>
          <F label="Sürücü TC kimlik no (e-İrsaliye)"><input name="driverTckn" maxLength={11} inputMode="numeric" pattern="\d{11}" defaultValue={ed?.driverTckn ?? ""} /></F>
          <F label="Durum"><select name="isActive" defaultValue={ed && !ed.isActive ? "off" : "on"}><option value="on">Kullanımda</option><option value="off">Pasif</option></select></F>
          <F label="Not" wide><input name="note" maxLength={500} defaultValue={ed?.note ?? ""} /></F>
          <div className="wide"><Submit className="primary">{ed ? "Kaydet" : "Ekle"}</Submit>{ed ? <> <Link className="btn" href="/irsaliye/araclar">Vazgeç</Link></> : null}</div>
        </KeepForm>
      </Card>
      <Card>
        {!vs.length ? <Empty>Henüz araç yok. Sevkiyatta kullanılan araçları sağdaki formdan ekleyin.</Empty> : (
          <Table head={["Plaka", "Dorse", "Araç", "Sürücü", "İrsaliye", "Durum", ""]}>
            {vs.map((v) => (
              <tr key={v.id}>
                <td><b>{v.plate}</b></td>
                <td>{v.trailerPlate ?? "—"}</td>
                <td>{v.name ?? "—"}</td>
                <td>{v.driverName ?? "—"}{v.driverPhone ? <div className="small muted">{showPhone(v.driverPhone)}</div> : null}</td>
                <td className="r">{v._count.waybills}</td>
                <td>{v.isActive ? "Kullanımda" : <span className="muted">Pasif</span>}</td>
                <td><div className="actions">
                  <Link className="btn sm" href={`/irsaliye/araclar?duzenle=${v.id}`}>Düzenle</Link>
                  <KeepForm action={deleteVehicle}><input type="hidden" name="id" value={v.id} /><Submit className="sm danger" confirm={v._count.waybills ? "Araç irsaliyelerde kullanıldı; silinmez, pasif yapılır. Devam edilsin mi?" : "Araç silinsin mi?"}>Sil</Submit></KeepForm>
                </div></td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
