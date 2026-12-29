import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { tl, showPhone } from "@/lib/format";
import { cashboxBalances } from "@/lib/ledger";
import { PageHead, Card, Table, F } from "@/components/ui";
import { Submit } from "@/components/client";
import { deletePartner, savePartner } from "@/app/actions/settings";
import { KeepForm } from "@/components/keep-form";

export default async function Partnerler() {
  await requirePerm("partners.manage");
  const [list, bal] = await Promise.all([
    db.partner.findMany({ orderBy: { name: "asc" }, include: { cashbox: true, warehouse: { select: { name: true } }, _count: { select: { customers: true } } } }),
    cashboxBalances(),
  ]);
  return (
    <>
      <PageHead title="Partner firmalar" sub="Kayıtta otomatik kasa ve depo açılır. Müşteri grubu olarak seçilir.">
        <Link className="btn primary" href="/ayarlar/partnerler/yeni">Yeni partner</Link>
      </PageHead>
      <Card>
        <Table sort head={["Firma", "İl", "Telefon", "Kasa", "Depo", "Müşteri", ""]} foot={`${list.length} kayıt`}>
          {list.map((p) => (
            <tr key={p.id}>
              <td><b>{p.name}</b>{p.autoStockTransfer ? <div className="small muted">Otomatik stok transferi açık</div> : null}</td>
              <td>{p.city ?? "—"}</td>
              <td>{showPhone(p.phone)}</td>
              <td>{p.cashbox ? <Link href={`/finans/kasalar/${p.cashbox.id}`}>{p.cashbox.name} · {tl(bal.get(p.cashbox.id) ?? 0)}</Link> : "—"}</td>
              <td>{p.warehouse?.name ?? "—"}</td>
              <td className="r">{p._count.customers}</td>
              <td><div className="actions">
                <details><summary className="small">Düzenle</summary>
                  <KeepForm action={savePartner} className="form-grid" style={{ minWidth: 420, marginTop: 6 }}>
                    <input type="hidden" name="id" value={p.id} />
                    <F label="Firma adı"><input name="name" defaultValue={p.name} required /></F>
                    <F label="İl"><input name="city" defaultValue={p.city ?? ""} /></F>
                    <F label="Telefon"><input name="phone" defaultValue={p.phone ?? ""} /></F>
                    <F label="E-posta (hesap özeti için)"><input type="email" name="email" defaultValue={p.email ?? ""} /></F>
                    <F label="Not" wide><textarea name="notes" defaultValue={p.notes ?? ""} /></F>
                    <label className="f wide"><span><input type="checkbox" name="autoStockTransfer" defaultChecked={p.autoStockTransfer} /> Otomatik stok transferi: partner servisinde bizim ürünümüz kullanılınca aynı ürün partner deposundan merkez depoya geçer</span></label>
                    <div className="wide"><Submit className="primary sm">Partneri kaydet</Submit></div>
                  </KeepForm>
                </details>
                <Link className="btn sm" href={`/finans/partner-ozet?partner=${p.id}`}>Özet</Link>
                <KeepForm action={deletePartner}><input type="hidden" name="id" value={p.id} /><Submit className="sm danger" confirm={`${p.name} silinsin mi?`}>Sil</Submit></KeepForm>
              </div></td>
            </tr>
          ))}
        </Table>
      </Card>
    </>
  );
}
