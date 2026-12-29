import Link from "next/link";
import type { Service } from "@prisma/client";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { n, tl } from "@/lib/format";
import { PageHead, Card, Table, Empty, SubTabs } from "@/components/ui";
import { sideTabs } from "@/lib/menu-tabs";
import { Submit } from "@/components/client";
import { deleteService, saveService } from "@/app/actions/catalog";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

function ServiceForm({ s }: { s?: Service | null }) {
  return (
    <KeepForm action={saveService} className="inline">
      {s ? <input type="hidden" name="id" value={s.id} /> : null}
      <label className="f">Hizmet kodu<input name="code" maxLength={30} defaultValue={s?.code ?? ""} style={{ width: 100 }} /></label>
      <label className="f">Hizmet adı<input name="name" required defaultValue={s?.name} /></label>
      <label className="f">Servis fişinde<select name="kind" defaultValue={s?.kind ?? "DIGER"}><option value="ISCILIK">İşçilik</option><option value="ULASIM">Ulaşım</option><option value="DIGER">Diğer</option></select></label>
      <label className="f">Birim<input name="unitName" maxLength={20} placeholder="Saat, adet..." defaultValue={s?.unitName ?? ""} style={{ width: 90 }} /></label>
      <label className="f">Varsayılan fiyat<NumInput kind="price" name="defaultPrice" defaultValue={s ? String(n(s.defaultPrice)) : "0"} style={{ width: 110 }} /></label>
      <label className="f">Periyodik bakım (ay)<input name="maintenanceMonths" type="number" min={1} defaultValue={s?.maintenanceMonths ?? ""} style={{ width: 90 }} /></label>
      <label className="f">KDV oranı (faturada)<select name="vatRate" defaultValue={String(s?.vatRate ?? 20)}>{[20, 10, 1, 0].map((v) => <option key={v} value={v}>%{v}</option>)}</select></label>
      <label className="small"><input type="checkbox" name="needsTargetAddress" defaultChecked={s?.needsTargetAddress} /> Yeni adres istesin (nakil / devir)</label>
      {s ? <Link className="btn" href="/urunler/hizmetler">Vazgeç</Link> : null}
      <Submit className="primary">Hizmeti kaydet</Submit>
    </KeepForm>
  );
}

export default async function Hizmetler({ searchParams }: { searchParams: Promise<{ id?: string; yeni?: string }> }) {
  const u = await requirePerm("catalog.manage");
  const sp = await searchParams;
  const rows = await db.service.findMany({ where: { active: true }, orderBy: { name: "asc" } });
  const edit = sp.id ? rows.find((r) => r.id === sp.id) : null;
  return (
    <>
      <PageHead title="Hizmetler" sub="Montaj, bakım, arıza gibi servis kalemlerini yönetin. Periyodik bakım ayı doluysa servis tamamlanınca bakım hatırlatması açılır." />
      <SubTabs items={await sideTabs("stock", "/urunler")} active="/urunler/hizmetler" />
      <Card title={edit ? `Düzenle · ${edit.name}` : "Yeni hizmet"}><ServiceForm key={edit?.id ?? "new"} s={edit} /></Card>
      <Card>
        {rows.length === 0 ? <Empty>Hizmet yok.</Empty> : (
          <Table sort head={["Hizmet", "Fiyat", "Periyodik bakım", "KDV", "Yeni adres", "İşlemler"]}>
            {rows.map((s) => (
              <tr key={s.id}>
                <td>{s.code ? <span className="muted small">{s.code} · </span> : null}{s.name}{s.unitName ? <span className="muted small"> / {s.unitName}</span> : null}{s.kind !== "DIGER" ? <span className="muted small"> · {s.kind === "ISCILIK" ? "işçilik" : "ulaşım"}</span> : null}</td><td className="r">{tl(s.defaultPrice)}</td><td>{s.maintenanceMonths ? `${s.maintenanceMonths} ay` : "—"}</td><td>%{s.vatRate}</td><td>{s.needsTargetAddress ? "✓" : "—"}</td>
                <td><div className="actions">
                  <Link className="btn sm" href={`/urunler/hizmetler?id=${s.id}`}>Düzenle</Link>
                  {can(u, "catalog.delete") ? <KeepForm action={deleteService}><input type="hidden" name="id" value={s.id} /><Submit className="sm danger" confirm="Hizmet silinsin mi?">Sil</Submit></KeepForm> : null}
                </div></td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
