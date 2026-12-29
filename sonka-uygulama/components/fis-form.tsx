import { db } from "@/lib/db";
import { CariBulSelect } from "@/components/finder";
import { isoDate } from "@/lib/format";
import { FIS_KIND } from "@/lib/bank-labels";
import { F } from "@/components/ui";
import { Submit } from "@/components/client";
import { saveFis } from "@/app/actions/bank";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

/** Masraf merkezi, proje, şube, personel seçimi (kasa / banka fişi, gelir-gider) */
export async function TagSelects({ v }: { v?: { costCenterId?: string | null; projectId?: string | null; branchId?: string | null; staffUserId?: string | null } }) {
  const [centers, projects, branches, staff] = await Promise.all([
    db.costCenter.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
    db.project.findMany({ orderBy: { startDate: "desc" }, take: 300, select: { id: true, name: true } }),
    db.branch.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    db.user.findMany({ where: { isActive: true }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  const sel = (name: string, label: string, rows: { id: string; name: string }[], val?: string | null) => (
    <F label={label}><select name={name} defaultValue={val ?? ""}><option value="">—</option>{rows.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></F>
  );
  return (
    <>
      {sel("costCenterId", "Masraf merkezi", centers, v?.costCenterId)}
      {sel("projectId", "Proje", projects, v?.projectId)}
      {sel("branchId", "Şube / dükkân", branches, v?.branchId)}
      {sel("staffUserId", "Personel", staff, v?.staffUserId)}
    </>
  );
}

/** Banka fişi (havale, EFT, masraf, komisyon, faiz) ya da kasa fişi (nakit giriş / çıkış, gider). */
export async function FisForm({ target, kind, back, currency }: { target: string; kind: "bank" | "box"; back: string; currency: string }) {
  const customers = await db.customer.findMany({ where: { deletedAt: null }, select: { id: true, name: true, customerNo: true }, orderBy: { name: "asc" }, take: 5000 });
  const kinds = Object.entries(FIS_KIND).filter(([, k]) => (kind === "bank" ? k.bank : k.box));
  return (
    <KeepForm action={saveFis} className="form-grid">
      <input type="hidden" name="target" value={target} />
      <input type="hidden" name="back" value={back} />
      <F label="Fiş türü"><select name="category" required defaultValue={kinds[0][0]}>{kinds.map(([k, x]) => <option key={k} value={k}>{x.label} ({x.sign > 0 ? "giriş" : "çıkış"})</option>)}</select></F>
      <F label={`Tutar (${currency})`}><NumInput kind="money" name="amount" min="0.01" required /></F>
      <F label="Tarih"><input name="date" type="date" defaultValue={isoDate(new Date())} /></F>
      <F label="Dekont / belge no"><input name="docNo" /></F>
      <F label="Cari (havale, EFT, nakit giriş-çıkışta)"><span className="finder-row"><select name="customerId" defaultValue=""><option value="">— cariye yazılmaz</option>{customers.map((c) => <option key={c.id} value={c.id}>{c.name}{c.customerNo ? ` · ${c.customerNo}` : ""}</option>)}</select><CariBulSelect name="customerId" /></span></F>
      {kind === "bank" ? <F label={`İşlem masrafı (${currency}, isteğe bağlı)`}><NumInput kind="money" name="fee" min="0" placeholder="Havale / EFT ücreti" /></F> : null}
      {currency !== "TRY" ? <F label="Kur (cari için, boşsa günün kuru)"><NumInput kind="rate" name="fxRate" min="0" /></F> : null}
      <TagSelects />
      <F label="Açıklama" wide><input name="note" /></F>
      <div className="wide"><Submit className="primary">Fişi kaydet</Submit></div>
      <p className="small muted wide">Cari seçilirse gelen para carinin alacağına (tahsilat), giden para borcuna (ödeme) yazılır. Masraf ayrı satır olarak bankadan düşer.</p>
    </KeepForm>
  );
}
