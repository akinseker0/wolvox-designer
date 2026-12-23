import Link from "next/link";
import { FEATURES } from "@/lib/features";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table, Badge, F } from "@/components/ui";
import { Submit } from "@/components/client";
import { BankTable } from "@/components/settings";
import { deletePos } from "@/app/actions/settings";
import { saveCashbox, saveCostCenter } from "@/app/actions/bank";
import { n } from "@/lib/format";

export default async function BankaPos() {
  await requirePerm("settings.bankPos");
  const [banksRaw, pos, boxes, branches, centers] = await Promise.all([
    db.bankAccount.findMany({ orderBy: [{ isDefault: "desc" }, { name: "asc" }], include: { _count: { select: { posDevices: true } } } }),
    db.posDevice.findMany({ orderBy: { name: "asc" }, include: { bankAccount: { select: { name: true } }, _count: { select: { rates: true } } } }),
    db.cashbox.findMany({ where: { type: "CENTER" }, orderBy: [{ isDefault: "desc" }, { name: "asc" }] }),
    db.branch.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    db.costCenter.findMany({ orderBy: { name: "asc" } }),
  ]);
  // alt hesaplar ana hesabın hemen altında
  const banks = banksRaw.filter((b) => !b.parentId).flatMap((b) => [b, ...banksRaw.filter((x) => x.parentId === b.id)]).concat(banksRaw.filter((x) => x.parentId && !banksRaw.some((p) => p.id === x.parentId)));
  const branchName = (id: string | null) => branches.find((b) => b.id === id)?.name ?? "—";
  return (
    <>
      <PageHead title="Banka ve POS" sub="Kart çekiminde POS ve banka, havale / EFT'de alıcı banka buradan seçilir. Her banka hesabı aynı zamanda bir kasa gibi bakiye tutar." />
      <Card title="Bankalar" right={<Link className="btn primary" href="/ayarlar/odeme/banka/yeni">Banka ekle</Link>}>
        <BankTable banks={banks} canEdit />
      </Card>
      <Card title="POS cihazları" right={banks.length ? <Link className="btn primary" href="/ayarlar/odeme/pos/yeni">POS ekle</Link> : <span className="small muted">Önce banka hesabı ekleyin</span>}>
        {pos.length ? (
          <Table head={["POS", "Banka", "Terminal no", "Komisyon", "Valör", ""]} foot={`${pos.length} kayıt`}>
            {pos.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td><td>{p.bankAccount.name}</td><td>{p.terminalNo ?? "—"}</td>
                <td>{p.commissionRate != null ? `%${n(p.commissionRate).toLocaleString("tr-TR")}` : "—"}{p._count.rates ? <span className="small muted"> · {p._count.rates} taksit oranı</span> : null}</td><td>{p.valorDays} gün</td>
                <td><div className="actions">
                  <Link className="btn sm" href={`/ayarlar/odeme/pos/${p.id}`}>Düzenle</Link>
                  <form action={deletePos}><input type="hidden" name="id" value={p.id} /><Submit className="sm danger" confirm={`${p.name} silinsin mi?`}>Sil</Submit></form>
                </div></td>
              </tr>
            ))}
          </Table>
        ) : <p className="muted">POS cihazı yok.</p>}
      </Card>
      <Card title="Kasalar">
        <p className="small muted">Merkez kasaları. Tahsilat ana kasaya düşer; resmi / gayri resmi işareti kasa listesinde ve raporlarda süzgeç olur. {FEATURES.partner ? "Personel ve partner kasaları kendiliğinden açılır." : "Personel kasaları kendiliğinden açılır."}</p>
        <Table head={["Kasa", "Şube", "Resmi", "Durum", ""]}>
          {boxes.map((b) => (
            <tr key={b.id}>
              <td>{b.name} {b.isDefault ? <Badge kind="ok">Ana kasa</Badge> : null}</td>
              <td>{branchName(b.branchId)}</td>
              <td>{b.isOfficial ? "Resmi" : "Gayri resmi"}</td>
              <td><Badge kind={b.active ? "COMPLETED" : "CANCELLED"}>{b.active ? "Aktif" : "Pasif"}</Badge></td>
              <td>
                <details><summary className="btn sm">Düzenle</summary>
                  <form action={saveCashbox} className="form-grid" style={{ marginTop: 8 }}>
                    <input type="hidden" name="id" value={b.id} />
                    <F label="Kasa adı"><input name="name" defaultValue={b.name} required /></F>
                    <F label="Şube"><select name="branchId" defaultValue={b.branchId ?? ""}><option value="">—</option>{branches.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></F>
                    <label className="f"><span><input type="checkbox" name="isOfficial" defaultChecked={b.isOfficial} /> Resmi kasa</span></label>
                    <label className="f"><span><input type="checkbox" name="isDefault" defaultChecked={b.isDefault} /> Ana kasa (tahsilat buraya)</span></label>
                    <label className="f"><span><input type="checkbox" name="active" defaultChecked={b.active} /> Aktif</span></label>
                    <F label="Not"><input name="note" defaultValue={b.note ?? ""} /></F>
                    <div className="wide"><Submit className="primary sm">Kaydet</Submit></div>
                  </form>
                </details>
              </td>
            </tr>
          ))}
        </Table>
        <details style={{ marginTop: 10 }}><summary className="btn">Yeni kasa</summary>
          <form action={saveCashbox} className="form-grid" style={{ marginTop: 8 }}>
            <F label="Kasa adı *"><input name="name" required placeholder="Ör. Şube kasası" /></F>
            <F label="Şube"><select name="branchId" defaultValue=""><option value="">—</option>{branches.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></F>
            <label className="f"><span><input type="checkbox" name="isOfficial" defaultChecked /> Resmi kasa</span></label>
            <label className="f"><span><input type="checkbox" name="isDefault" /> Ana kasa</span></label>
            <F label="Not"><input name="note" /></F>
            <div className="wide"><Submit className="primary">Kasayı ekle</Submit></div>
          </form>
        </details>
      </Card>
      <Card title="Masraf merkezleri">
        <p className="small muted">Kasa / banka fişinde ve gelir-gider kaleminde seçilir; raporlarda süzgeç olur.</p>
        {centers.length ? (
          <Table head={["Ad", "Kod", "Durum", ""]}>
            {centers.map((c) => (
              <tr key={c.id}>
                <td>{c.name}</td><td>{c.code ?? "—"}</td><td><Badge kind={c.active ? "COMPLETED" : "CANCELLED"}>{c.active ? "Aktif" : "Pasif"}</Badge></td>
                <td>
                  <details><summary className="btn sm">Düzenle</summary>
                    <form action={saveCostCenter} className="form-grid" style={{ marginTop: 8 }}>
                      <input type="hidden" name="id" value={c.id} />
                      <F label="Ad"><input name="name" defaultValue={c.name} required /></F>
                      <F label="Kod"><input name="code" defaultValue={c.code ?? ""} /></F>
                      <label className="f"><span><input type="checkbox" name="active" defaultChecked={c.active} /> Aktif</span></label>
                      <div className="wide"><Submit className="primary sm">Kaydet</Submit></div>
                    </form>
                  </details>
                </td>
              </tr>
            ))}
          </Table>
        ) : <p className="muted">Masraf merkezi yok.</p>}
        <form action={saveCostCenter} className="form-grid" style={{ marginTop: 10 }}>
          <F label="Yeni masraf merkezi"><input name="name" required placeholder="Ör. Araç giderleri" /></F>
          <F label="Kod"><input name="code" /></F>
          <div className="wide"><Submit className="primary">Ekle</Submit></div>
        </form>
      </Card>
    </>
  );
}
