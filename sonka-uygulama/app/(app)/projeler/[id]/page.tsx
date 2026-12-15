import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table, Stat } from "@/components/ui";
import { Submit } from "@/components/client";
import { tl, n, isoDate, showPhone } from "@/lib/format";
import { CASHBOX_TYPE } from "@/lib/finance";
import { ITEM_KIND, PROJECT_STATUS, PROJECT_BADGE, projectTotals, itemIncome, itemCost, isExpense } from "@/lib/project";
import { fmtDate } from "@/lib/rental";
import { addProjectItem, setProjectItemPaid, deleteProjectItem, addProjectCollection, deleteProjectCollection, updateProject, deleteProject } from "@/app/actions/projects";

export default async function Proje({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const me = await requirePerm("projects.manage", "projects.delete");
  const { id } = await params;
  const sp = await searchParams;
  const p = await db.project.findUnique({ where: { id }, include: { customer: true, items: { orderBy: [{ date: "asc" }, { createdAt: "asc" }] }, collections: { orderBy: { date: "asc" } } } });
  if (!p) notFound();
  const [products, warehouses, cashboxes, banks] = await Promise.all([
    db.product.findMany({ where: { deletedAt: null }, select: { id: true, name: true, salePrice: true }, orderBy: { name: "asc" } }),
    db.warehouse.findMany({ where: { isActive: true }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
    db.cashbox.findMany({ select: { id: true, name: true, type: true }, orderBy: [{ type: "asc" }, { name: "asc" }] }),
    db.bankAccount.findMany({ where: { kind: { not: "KREDI_KARTI" } }, select: { id: true, name: true }, orderBy: [{ isDefault: "desc" }, { name: "asc" }] }),
  ]);
  const t = projectTotals(p);
  const manage = can(me, "projects.manage"), del = can(me, "projects.delete");
  const kind = sp.ekle && ITEM_KIND[sp.ekle] ? sp.ekle : "PRODUCT_SALE";
  const srcName = (cb: string | null, bk: string | null) => (cb ? cashboxes.find((x) => x.id === cb)?.name : banks.find((x) => x.id === bk)?.name) ?? "—";
  const Sources = ({ name = "source", optional = false }: { name?: string; optional?: boolean }) => (
    <select name={name} required={!optional} defaultValue="">
      <option value="" disabled={!optional}>{optional ? "Ödenmediyse boş bırakın" : "Seçin"}</option>
      <optgroup label="Kasalar">{cashboxes.map((x) => <option key={x.id} value={`C:${x.id}`}>{x.name} ({CASHBOX_TYPE[x.type]})</option>)}</optgroup>
      {banks.length ? <optgroup label="Bankalar">{banks.map((x) => <option key={x.id} value={`B:${x.id}`}>{x.name}</option>)}</optgroup> : null}
    </select>
  );
  const today = isoDate(new Date());
  return (
    <>
      <PageHead title={<>{p.code ? `${p.code} · ` : ""}{p.name}</>} sub={<><Link href={`/musteriler/${p.customer.id}`}>{p.customer.name}</Link> · {showPhone(p.customer.phone)} · {fmtDate(p.startDate)}{p.endDate ? ` – ${fmtDate(p.endDate)}` : ""} · <span className={`badge ${PROJECT_BADGE[p.status]}`}>{PROJECT_STATUS[p.status]}</span></>}>
        {can(me, "stock.manage") && p.status === "DEVAM" ? <Link className="btn" href={`/stok/rezervasyon?proje=${p.id}`}>Projeye stok ayır</Link> : null}
        {can(me, "waybills.manage") && p.items.some((i) => (i.kind === "PRODUCT_SALE" || i.kind === "PRODUCT_USE") && i.productId) ? <Link className="btn" href={`/irsaliye/yeni?proje=${p.id}`}>Sevk irsaliyesi</Link> : null}
        <Link className="btn" href="/projeler">Projeler</Link>
      </PageHead>
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <Stat label="Gelir" value={tl(t.income)} color="blue" />
        <Stat label="Gider" value={tl(t.cost)} color="orange" />
        <Stat label="Kâr" value={tl(t.profit)} color={t.profit < 0 ? "red" : "green"} />
        <Stat label={`Kalan alacak (tahsil edilen ${tl(t.collected)})`} value={tl(t.rest)} color="red" />
      </div>
      <Card title="Kalemler">
        {p.items.length ? (
          <Table head={["Tarih", "Tür", "Açıklama", "Miktar", "Birim", "Gelir", "Gider", "Ödeme", ""]} foot={<tr><th colSpan={5} className="r">Toplam</th><th className="r">{tl(t.income)}</th><th className="r">{tl(t.cost)}</th><th colSpan={2} /></tr>}>
            {p.items.map((i) => (
              <tr key={i.id}>
                <td className="small">{fmtDate(i.date)}</td>
                <td>{ITEM_KIND[i.kind].label}</td>
                <td>{i.title}{i.supplier ? <span className="small muted"> · {i.supplier}</span> : null}{i.note ? <div className="small muted">{i.note}</div> : null}</td>
                <td className="r">{n(i.quantity).toLocaleString("tr-TR")}</td>
                <td className="r">{tl(i.kind === "PRODUCT_USE" ? i.unitCost ?? 0 : i.unitPrice)}</td>
                <td className="r">{itemIncome(i) ? tl(itemIncome(i)) : "—"}</td>
                <td className="r">{itemCost(i) ? tl(itemCost(i)) : "—"}</td>
                <td className="small">
                  {!isExpense(i.kind) ? null : i.paid ? (
                    <>Ödendi ({srcName(i.paidFromCashboxId, i.paidFromBankId)}){manage ? <form action={setProjectItemPaid} className="inline"><input type="hidden" name="id" value={i.id} /><input type="hidden" name="paid" value="0" /><Submit className="sm" confirm="Ödeme geri alınsın mı? Para kasaya / bankaya geri girer.">Geri al</Submit></form> : null}</>
                  ) : manage ? (
                    <details><summary className="neg">Ödenmedi · öde</summary>
                      <form action={setProjectItemPaid} className="inline"><input type="hidden" name="id" value={i.id} /><input type="hidden" name="paid" value="1" /><Sources /><Submit className="sm">Ödendi</Submit></form>
                    </details>
                  ) : <span className="neg">Ödenmedi</span>}
                </td>
                <td>{del ? <form action={deleteProjectItem}><input type="hidden" name="id" value={i.id} /><Submit className="sm danger" confirm="Kalem silinsin mi? Ürün depoya döner, ödendiyse para kasaya / bankaya geri girer.">Sil</Submit></form> : null}</td>
              </tr>
            ))}
          </Table>
        ) : <p className="small muted">Henüz kalem yok.</p>}
        {manage ? (
          <div style={{ marginTop: 12 }}>
            <div className="seg">{Object.entries(ITEM_KIND).map(([k, v]) => <Link key={k} className={k === kind ? "on" : ""} href={`/projeler/${p.id}?ekle=${k}`}>{v.label}</Link>)}</div>
            <form action={addProjectItem} className="form-grid" style={{ marginTop: 8 }}>
              <input type="hidden" name="projectId" value={p.id} />
              <input type="hidden" name="kind" value={kind} />
              {kind === "PRODUCT_SALE" || kind === "PRODUCT_USE" ? (
                <>
                  <label className="f">Ürün<select name="productId" required defaultValue=""><option value="" disabled>Seçin</option>{products.map((x) => <option key={x.id} value={x.id}>{x.name}{kind === "PRODUCT_SALE" && x.salePrice ? ` · ${tl(x.salePrice)}` : ""}</option>)}</select></label>
                  <label className="f">Hangi depodan düşsün?<select name="warehouseId" required>{warehouses.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
                  <label className="f">Adet<input type="number" name="quantity" step="0.001" min="0.001" defaultValue={1} required /></label>
                  {kind === "PRODUCT_SALE" ? <label className="f">Birim satış fiyatı (₺)<input type="number" name="unitPrice" step="0.01" min="0" placeholder="Boşsa ürünün satış fiyatı" /></label> : <p className="small muted">Ücretlendirilmez; ürünün alış fiyatı gider yazılır.</p>}
                </>
              ) : (
                <>
                  {kind === "SUBCONTRACT" ? <label className="f">Taşeron firma / kişi<input name="supplier" required /></label> : null}
                  <label className="f">Açıklama<input name="title" required placeholder={kind === "EXPENSE" ? "Konaklama, yol, yemek…" : kind === "LABOR" ? "Montaj işçiliği" : "Yapılan iş"} /></label>
                  <label className="f">Miktar<input type="number" name="quantity" step="0.001" min="0.001" defaultValue={1} /></label>
                  <label className="f">Tutar (₺)<input type="number" name="unitPrice" step="0.01" min="0.01" required /></label>
                </>
              )}
              <label className="f">Tarih<input type="date" name="date" defaultValue={today} /></label>
              <label className="f">Not<input name="note" /></label>
              {isExpense(kind) ? (
                <>
                  <label className="f"><span><input type="checkbox" name="paid" /> Ödendi (kasadan / bankadan düşsün)</span></label>
                  <label className="f">Nereden ödendi? (yalnız &quot;Ödendi&quot; işaretliyse)<Sources optional /></label>
                </>
              ) : null}
              <div className="wide"><Submit>{ITEM_KIND[kind].add}</Submit></div>
            </form>
          </div>
        ) : null}
      </Card>
      <div className="grid g2">
        <Card title="Tahsilatlar">
          {p.collections.length ? (
            <Table head={["Tarih", "Nereye girdi", "Not", "Tutar", ""]} foot={<tr><th colSpan={3} className="r">Toplam</th><th className="r">{tl(t.collected)}</th><th /></tr>}>
              {p.collections.map((c) => (
                <tr key={c.id}>
                  <td className="small">{fmtDate(c.date)}</td><td>{srcName(c.cashboxId, c.bankAccountId)}</td><td>{c.note ?? ""}</td><td className="r">{tl(c.amount)}</td>
                  <td>{del ? <form action={deleteProjectCollection}><input type="hidden" name="id" value={c.id} /><Submit className="sm danger" confirm="Tahsilat silinsin mi? Tutar kasadan / bankadan düşülür.">Sil</Submit></form> : null}</td>
                </tr>
              ))}
            </Table>
          ) : <p className="small muted">Tahsilat yok.</p>}
          {manage ? (
            <form action={addProjectCollection} className="form-grid" style={{ marginTop: 10 }}>
              <input type="hidden" name="projectId" value={p.id} />
              <label className="f">Tutar (₺)<input type="number" name="amount" step="0.01" min="0.01" required /></label>
              <label className="f">Tarih<input type="date" name="date" defaultValue={today} /></label>
              <label className="f">Nereye girdi?<Sources /></label>
              <label className="f">Not<input name="note" placeholder="1. hakediş" /></label>
              <div className="wide"><Submit>Tahsilat ekle</Submit></div>
            </form>
          ) : null}
        </Card>
        <Card title="Proje bilgileri ve detaylar">
          <form action={updateProject} className="form-grid">
            <input type="hidden" name="id" value={p.id} />
            <label className="f wide">Proje adı<input name="name" defaultValue={p.name} required disabled={!manage} /></label>
            <label className="f">Başlangıç tarihi<input type="date" name="startDate" defaultValue={isoDate(p.startDate)} required disabled={!manage} /></label>
            <label className="f">Bitiş tarihi<input type="date" name="endDate" defaultValue={p.endDate ? isoDate(p.endDate) : ""} disabled={!manage} /></label>
            <label className="f">Durum<select name="status" defaultValue={p.status} disabled={!manage}>{Object.entries(PROJECT_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
            <label className="f wide">Proje detayları<textarea name="description" rows={4} defaultValue={p.description ?? ""} disabled={!manage} /></label>
            {manage ? <div className="wide"><Submit>Kaydet</Submit></div> : null}
          </form>
          {del && !p.items.length && !p.collections.length ? (
            <form action={deleteProject} style={{ marginTop: 10 }}><input type="hidden" name="id" value={p.id} /><Submit className="danger" confirm="Proje silinsin mi?">Projeyi sil</Submit></form>
          ) : null}
        </Card>
      </div>
    </>
  );
}
