import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table, Stat } from "@/components/ui";
import { Submit } from "@/components/client";
import { Attachments } from "@/components/attachments";
import { tl, n, qty, isoDate, showPhone } from "@/lib/format";
import { CASHBOX_TYPE } from "@/lib/finance";
import {
  ITEM_KIND, PROJECT_STATUS, PROJECT_BADGE, projectTotals, itemIncome, itemCost, isExpense, COST_CAT, EXPENSE_TYPE, PHASE_STATUS, PHASE_BADGE,
  COLLECTION_TYPE, BILL_STATUS, BILL_BADGE, costByCat, costCat, billNet, advanceBalance,
} from "@/lib/project";
import { projectExtras } from "@/lib/projectCosts";
import { ensureProjectWarehouse, projectStock } from "@/lib/project-stock";
import { PURCHASE_TYPES } from "@/lib/purchase";
import { fmtDate } from "@/lib/rental";
import { QUOTE_STATUS } from "@/lib/quoteCalc";
import { ORDER_STATUS, orderStatusOf } from "@/lib/order";
import { WAYBILL_TYPE, WAYBILL_STATUS } from "@/lib/waybill-core";
import { PO_STATUS, poTotal } from "@/lib/purchaseOrder";
import { INVOICE_STATUS, totalsOf } from "@/lib/invoice";
import {
  addProjectItem, setProjectItemPaid, deleteProjectItem, addProjectCollection, deleteProjectCollection, updateProject, deleteProject,
  addBudgetLine, deleteBudgetLine, savePhase, deletePhase, setItemPhase, createProgressBill, setProgressBillStatus, deleteProgressBill,
  transferToProject, returnFromProject, consumeProjectStock, setTargetMargin,
} from "@/app/actions/projects";

export default async function Proje({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const me = await requirePerm("projects.manage", "projects.delete");
  const { id } = await params;
  const sp = await searchParams;
  const p = await db.project.findUnique({
    where: { id },
    include: {
      customer: true, manager: { select: { id: true, name: true } },
      items: { orderBy: [{ date: "asc" }, { createdAt: "asc" }] },
      collections: { orderBy: { date: "asc" }, include: { progressBill: { select: { billNo: true } } } },
      budgetLines: { orderBy: { createdAt: "asc" } },
      phases: { orderBy: [{ sort: "asc" }, { plannedStart: "asc" }] },
      progressBills: { orderBy: { date: "asc" }, include: { collections: { select: { amount: true } } } },
      quotes: { where: { supersededAt: null }, orderBy: { createdAt: "desc" }, select: { id: true, quoteNo: true, revisionNo: true, subject: true, status: true, createdAt: true } },
      productions: { orderBy: { date: "desc" }, select: { id: true, docNo: true, date: true, netQty: true, cancelledAt: true, totalCost: true, unitCost: true, warehouseId: true, recipe: { select: { code: true } }, product: { select: { id: true, name: true, vatRate: true, unit: { select: { name: true } } } } } },
      waybills: { orderBy: { date: "desc" }, select: { id: true, docNo: true, date: true, type: true, status: true } },
      purchaseOrders: { orderBy: { date: "desc" }, include: { supplier: { select: { name: true } }, lines: true } },
    },
  });
  if (!p) notFound();
  // [MÜŞTERİ proje deposu] devam eden eski projelerin deposu ilk açılışta oluşur
  const pw = p.status === "DEVAM" ? { id: await ensureProjectWarehouse(db, p) } : await db.warehouse.findUnique({ where: { projectId: p.id }, select: { id: true } });
  const [products, warehouses, cashboxes, banks, users, orders, invoices, extras, reservations, invoicedLines, pStock, purchases] = await Promise.all([
    db.product.findMany({ where: { deletedAt: null }, select: { id: true, name: true, salePrice: true }, orderBy: { name: "asc" } }),
    db.warehouse.findMany({ where: { isActive: true, OR: [{ projectId: null }, { projectId: p.id }] }, select: { id: true, name: true, projectId: true }, orderBy: [{ type: "asc" }, { name: "asc" }] }),
    db.cashbox.findMany({ select: { id: true, name: true, type: true }, orderBy: [{ type: "asc" }, { name: "asc" }] }),
    db.bankAccount.findMany({ where: { kind: { not: "KREDI_KARTI" } }, select: { id: true, name: true }, orderBy: [{ isDefault: "desc" }, { name: "asc" }] }),
    db.user.findMany({ where: { isActive: true }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
    db.salesOrder.findMany({ where: { projectId: p.id }, orderBy: { date: "desc" }, include: { lines: true } }),
    db.invoice.findMany({ where: { projectId: p.id, direction: "GIDEN" }, orderBy: { createdAt: "desc" }, select: { id: true, docNo: true, invoiceNo: true, status: true, issuedAt: true, createdAt: true, totals: true, type: true } }),
    projectExtras([p.id]),
    db.stockReservation.findMany({ where: { refType: "Project", refId: p.id }, orderBy: [{ status: "asc" }, { createdAt: "desc" }], take: 50, include: { product: { select: { name: true } } } }),
    db.invoiceLine.findMany({ where: { source: { in: p.items.map((i) => `PRJ:${i.id}`) }, invoice: { status: { in: ["SENT", "ERROR"] } } }, select: { source: true, invoice: { select: { id: true, docNo: true, invoiceNo: true } } } }),
    projectStock(db, pw?.id),
    // projeye bağlı alış / alış iade faturaları (belgede ya da satırda proje seçili)
    db.invoice.findMany({ where: { direction: "GELEN", docType: { in: ["ALIS", "ALIS_IADE"] }, status: { not: "CANCELLED" }, OR: [{ projectId: p.id }, { items: { some: { projectId: p.id } } }] }, orderBy: { createdAt: "desc" }, select: { id: true, docNo: true, docType: true, status: true, issuedAt: true, createdAt: true, totals: true, buyerName: true, warehouseId: true } }),
  ]);
  const projWh = warehouses.find((w) => w.projectId === p.id) ?? null;
  const otherWhs = warehouses.filter((w) => !w.projectId);
  const stockValue = pStock.reduce((a, r) => a + r.value, 0);
  const isProd = (k: string) => k === "PRODUCT_SALE" || k === "PRODUCT_USE";
  const phaseCost = [...p.phases.map((x) => ({ id: x.id as string | null, name: x.name })), { id: null, name: "Aşamasız" }]
    .map((x) => { const its = p.items.filter((i) => (i.phaseId ?? null) === x.id); return { name: x.name, mat: its.filter((i) => isProd(i.kind)).reduce((a, i) => a + itemCost(i), 0), other: its.filter((i) => !isProd(i.kind)).reduce((a, i) => a + itemCost(i), 0) }; })
    .filter((x) => x.mat || x.other || x.name !== "Aşamasız");
  const extraCost = extras.reduce((a, e) => a + e.amount, 0);
  const base = projectTotals(p);
  const t = { ...base, cost: base.cost + extraCost, profit: base.profit - extraCost };
  const byCat = costByCat(p.items, extras);
  const budget: Record<string, number> = Object.fromEntries(Object.keys(COST_CAT).map((k) => [k, 0]));
  for (const b of p.budgetLines) budget[b.category] = (budget[b.category] ?? 0) + n(b.amount);
  const budgetTotal = Object.values(budget).reduce((a, v) => a + v, 0);
  if (extraCost) phaseCost.push({ name: "Masraf faturası ve gelir-gider defteri", mat: 0, other: extraCost });
  const costBasis = t.cost + stockValue;
  const margin = p.targetMargin != null ? n(p.targetMargin) : null;
  const advance = advanceBalance(p.collections, p.progressBills);
  const progress = p.phases.length ? Math.round(p.phases.reduce((a, x) => a + x.percent, 0) / p.phases.length) : null;
  const invOf = new Map(invoicedLines.map((l) => [l.source, l.invoice]));
  const manage = can(me, "projects.manage"), del = can(me, "projects.delete");
  const open = p.status === "DEVAM";
  const kind = sp.ekle && ITEM_KIND[sp.ekle] ? sp.ekle : "PRODUCT_SALE";
  // [MÜŞTERİ projede üretim] üretim satırından "Satılan ürün olarak ekle": ürün ve önerilen fiyat (KDV dahil) form varsayılanı olur
  const preProduct = (kind === "PRODUCT_SALE" || kind === "PRODUCT_USE") && sp.urun && products.some((x) => x.id === sp.urun) ? sp.urun : null;
  const prePrice = kind === "PRODUCT_SALE" && preProduct && sp.fiyat && Number.isFinite(Number(sp.fiyat)) && Number(sp.fiyat) >= 0 ? Math.round(Number(sp.fiyat) * 100) / 100 : null;
  const activeProds = p.productions.filter((x) => !x.cancelledAt);
  const suggest = (unitCost: number, vat: number) => (margin == null ? null : { net: unitCost * (1 + margin / 100), gross: unitCost * (1 + margin / 100) * (1 + vat / 100) });
  const phaseName = (pid: string | null) => p.phases.find((x) => x.id === pid)?.name;
  const srcName = (cb: string | null, bk: string | null) => (cb ? cashboxes.find((x) => x.id === cb)?.name : banks.find((x) => x.id === bk)?.name) ?? "—";
  const Sources = ({ name = "source", optional = false }: { name?: string; optional?: boolean }) => (
    <select name={name} required={!optional} defaultValue="">
      <option value="" disabled={!optional}>{optional ? "Ödenmediyse boş bırakın" : "Seçin"}</option>
      <optgroup label="Kasalar">{cashboxes.map((x) => <option key={x.id} value={`C:${x.id}`}>{x.name} ({CASHBOX_TYPE[x.type]})</option>)}</optgroup>
      {banks.length ? <optgroup label="Bankalar">{banks.map((x) => <option key={x.id} value={`B:${x.id}`}>{x.name}</option>)}</optgroup> : null}
    </select>
  );
  const PhaseSelect = ({ value }: { value?: string | null }) => (
    <select name="phaseId" defaultValue={value ?? ""}><option value="">Aşamasız</option>{p.phases.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
  );
  const today = isoDate(new Date());
  const q = `customerId=${p.customerId}&proje=${p.id}`;
  const approved = p.progressBills.filter((b) => b.status === "ONAYLI");
  const docs: { kind: string; no: React.ReactNode; date: Date | null; amount: number | null; status: string }[] = [
    ...p.quotes.map((x) => ({ kind: "Teklif", no: <Link href={`/teklifler/${x.id}`}>#{x.quoteNo}{x.revisionNo ? `-R${x.revisionNo}` : ""}{x.subject ? ` · ${x.subject}` : ""}</Link>, date: x.createdAt, amount: null, status: QUOTE_STATUS[x.status] ?? x.status })),
    ...orders.map((x) => ({ kind: "Satış siparişi", no: <Link href={`/siparisler/${x.id}`}>{x.docNo}</Link>, date: x.date, amount: null, status: ORDER_STATUS[orderStatusOf(x)] })),
    ...invoices.map((x) => ({ kind: x.type === "IADE" ? "İade faturası" : "Satış faturası", no: <Link href={`/fatura/${x.id}`}>{x.docNo ?? x.invoiceNo ?? "Taslak"}</Link>, date: x.issuedAt ?? x.createdAt, amount: totalsOf(x.totals).total, status: INVOICE_STATUS[x.status] })),
    ...p.purchaseOrders.map((x) => ({ kind: "Satın alma siparişi", no: <Link href={`/satin-alma/${x.id}`}>{x.docNo} · {x.supplier.name}</Link>, date: x.date, amount: poTotal(x.lines), status: PO_STATUS[x.status] })),
    ...p.productions.map((x) => ({ kind: "Üretim fişi", no: <Link href={`/stok/uretim/${x.id}`}>{x.docNo} · {x.product.name} × {qty(x.netQty)}</Link>, date: x.date, amount: null, status: x.cancelledAt ? "İptal" : "Üretildi" })),
    ...p.waybills.map((x) => ({ kind: WAYBILL_TYPE[x.type] ?? "İrsaliye", no: <Link href={`/irsaliye/${x.id}`}>{x.docNo}</Link>, date: x.date, amount: null, status: WAYBILL_STATUS[x.status] ?? x.status })),
    ...purchases.map((x) => ({ kind: (PURCHASE_TYPES as Record<string, string>)[x.docType ?? "ALIS"] ?? "Alış faturası", no: <Link href={`/fatura/alis/${x.id}`}>{x.docNo ?? "Taslak"} · {x.buyerName ?? ""}{x.warehouseId && x.warehouseId === pw?.id ? " · proje deposuna" : ""}</Link>, date: x.issuedAt ?? x.createdAt, amount: totalsOf(x.totals).total, status: INVOICE_STATUS[x.status] })),
    ...extras.map((x, i) => ({ kind: "Projeye yazılan gider", no: <Link key={i} href={x.href}>{x.label}</Link>, date: x.date, amount: x.amount, status: "Gider" })),
  ].sort((a, b) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0));
  return (
    <>
      <PageHead title={<>{p.code ? `${p.code} · ` : ""}{p.name}</>} sub={<><Link href={`/musteriler/${p.customer.id}`}>{p.customer.name}</Link> · {showPhone(p.customer.phone)} · {fmtDate(p.startDate)}{p.endDate ? ` – ${fmtDate(p.endDate)}` : ""}{p.manager ? ` · Sorumlu: ${p.manager.name}` : ""} · <span className={`badge ${PROJECT_BADGE[p.status]}`}>{PROJECT_STATUS[p.status]}</span></>}>
        {can(me, "invoice.draft", "invoice.issue") && p.status !== "IPTAL" ? <Link className="btn" href={`/fatura/yeni?proje=${p.id}`}>Fatura kes</Link> : null}
        {can(me, "quotes.manage") && open ? <Link className="btn" href={`/teklifler/yeni?${q}`}>Teklif</Link> : null}
        {can(me, "orders.manage") && open ? <Link className="btn" href={`/siparisler/yeni?${q}`}>Satış siparişi</Link> : null}
        {can(me, "purchase.manage") && open ? <Link className="btn" href={`/satin-alma/yeni?proje=${p.id}`}>Satın alma</Link> : null}
        {can(me, "stock.manage") && open ? <Link className="btn" href={`/stok/uretim/yeni?proje=${p.id}`}>Üretim</Link> : null}
        {can(me, "purchase.manage") && open ? <Link className="btn" href={`/fatura/alis/yeni?proje=${p.id}`}>Alış faturası</Link> : null}
        {manage && open ? <a className="btn" href="#proje-deposu">Projeye stok aktar</a> : null}
        {can(me, "waybills.manage") && p.items.some((i) => (i.kind === "PRODUCT_SALE" || i.kind === "PRODUCT_USE") && i.productId) ? <Link className="btn" href={`/irsaliye/yeni?proje=${p.id}`}>Sevk irsaliyesi</Link> : null}
        <Link className="btn" href="/projeler">Projeler</Link>
      </PageHead>
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <Stat label={n(p.contractAmount) > 0 ? `Gelir (sözleşme ${tl(p.contractAmount)})` : "Gelir"} value={tl(t.income)} color="blue" />
        <Stat label={extraCost ? `Gider (masraf faturası ve defter ${tl(extraCost)} dahil)` : "Gider"} value={tl(t.cost)} color="orange" />
        <Stat label="Kâr" value={tl(t.profit)} color={t.profit < 0 ? "red" : "green"} />
        {t.rest < -0.009 ? <Stat label={`Fazla tahsilat (tahsil edilen ${tl(t.collected)}, avans dahil)`} value={tl(-t.rest)} color="green" /> : <Stat label={`Kalan alacak (tahsil edilen ${tl(t.collected)})`} value={tl(t.rest)} color="red" />}
      </div>
      {progress != null || advance || budgetTotal ? (
        <div className="grid g3" style={{ marginBottom: 14 }}>
          {progress != null ? <Stat label={`Tamamlanma (${p.phases.length} aşama ortalaması)`} value={`%${progress}`} color={progress >= 100 ? "green" : "blue"} /> : null}
          {budgetTotal ? <Stat label={`Bütçe ${tl(budgetTotal)} · kalan`} value={tl(budgetTotal - t.cost)} color={budgetTotal - t.cost < 0 ? "red" : "green"} /> : null}
          {advance || p.collections.some((c) => c.type === "AVANS") ? <Stat label="Avans bakiyesi (mahsup edilmemiş)" value={tl(advance)} color="orange" /> : null}
        </div>
      ) : null}
      <Card title="Kalemler">
        {p.items.length ? (
          <Table head={["Tarih", "Tür", "Açıklama", "Aşama", "Miktar", "Birim", "Gelir", "Gider", "Ödeme / fatura", ""]} foot={<tr><th colSpan={6} className="r">Toplam</th><th className="r">{tl(base.income)}</th><th className="r">{tl(base.cost)}</th><th colSpan={2} /></tr>}>
            {p.items.map((i) => {
              const inv = invOf.get(`PRJ:${i.id}`);
              return (
                <tr key={i.id}>
                  <td className="small">{fmtDate(i.date)}</td>
                  <td>{ITEM_KIND[i.kind].label}{isExpense(i.kind) ? <div className="small muted">{COST_CAT[costCat(i) ?? "DIGER"]}</div> : null}</td>
                  <td>{i.title}{i.supplier ? <span className="small muted"> · {i.supplier}</span> : null}{i.note ? <div className="small muted">{i.note}</div> : null}</td>
                  <td className="small">
                    {manage && p.phases.length ? (
                      <form action={setItemPhase} className="inline"><input type="hidden" name="id" value={i.id} /><PhaseSelect value={i.phaseId} /><Submit className="sm">Kaydet</Submit></form>
                    ) : phaseName(i.phaseId) ?? "—"}
                  </td>
                  <td className="r">{n(i.quantity).toLocaleString("tr-TR")}</td>
                  <td className="r">{tl(i.kind === "PRODUCT_USE" ? i.unitCost ?? 0 : i.unitPrice)}</td>
                  <td className="r">{itemIncome(i) ? tl(itemIncome(i)) : "—"}</td>
                  <td className="r">{itemCost(i) ? tl(itemCost(i)) : "—"}</td>
                  <td className="small">
                    {itemIncome(i) ? (inv ? <Link href={`/fatura/${inv.id}`}>Faturalandı · {inv.docNo ?? inv.invoiceNo}</Link> : <span className="muted">Faturalanmadı</span>) : null}
                    {!isExpense(i.kind) ? null : i.paid ? (
                      <>Ödendi ({srcName(i.paidFromCashboxId, i.paidFromBankId)}){manage ? <form action={setProjectItemPaid} className="inline"><input type="hidden" name="id" value={i.id} /><input type="hidden" name="paid" value="0" /><Submit className="sm" confirm="Ödeme geri alınsın mı? Para kasaya / bankaya geri girer.">Geri al</Submit></form> : null}</>
                    ) : manage ? (
                      <details><summary className="neg">Ödenmedi · öde</summary>
                        <form action={setProjectItemPaid} className="inline"><input type="hidden" name="id" value={i.id} /><input type="hidden" name="paid" value="1" /><Sources /><Submit className="sm">Ödendi</Submit></form>
                      </details>
                    ) : <span className="neg">Ödenmedi</span>}
                  </td>
                  <td>{del && !inv ? <form action={deleteProjectItem}><input type="hidden" name="id" value={i.id} /><Submit className="sm danger" confirm="Kalem silinsin mi? Ürün depoya döner, ödendiyse para kasaya / bankaya geri girer.">Sil</Submit></form> : null}</td>
                </tr>
              );
            })}
          </Table>
        ) : <p className="small muted">Henüz kalem yok.</p>}
        {manage && open ? (
          <div style={{ marginTop: 12 }} id="kalem-ekle">
            <div className="seg">{Object.entries(ITEM_KIND).map(([k, v]) => <Link key={k} className={k === kind ? "on" : ""} href={`/projeler/${p.id}?ekle=${k}`}>{v.label}</Link>)}</div>
            <form action={addProjectItem} className="form-grid" style={{ marginTop: 8 }}>
              <input type="hidden" name="projectId" value={p.id} />
              <input type="hidden" name="kind" value={kind} />
              {kind === "PRODUCT_SALE" || kind === "PRODUCT_USE" ? (
                <>
                  <label className="f">Ürün<select name="productId" required defaultValue={preProduct ?? ""}><option value="" disabled>Seçin</option>{products.map((x) => <option key={x.id} value={x.id}>{x.name}{kind === "PRODUCT_SALE" && x.salePrice ? ` · ${tl(x.salePrice)}` : ""}</option>)}</select></label>
                  <label className="f">Hangi depodan düşsün?<select name="warehouseId" required defaultValue={projWh && (preProduct ? pStock.some((r) => r.productId === preProduct) : pStock.length) ? projWh.id : otherWhs[0]?.id}>{projWh ? <option value={projWh.id}>Proje deposu ({projWh.name})</option> : null}{otherWhs.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
                  <label className="f">Adet<input type="number" name="quantity" step="0.001" min="0.001" defaultValue={1} required /></label>
                  {kind === "PRODUCT_SALE" ? <label className="f">Birim satış fiyatı (₺, KDV dahil)<input type="number" name="unitPrice" step="0.01" min="0" placeholder="Boşsa ürünün satış fiyatı" defaultValue={prePrice ?? undefined} />{prePrice != null ? <span className="small muted">Üretim maliyeti ve hedef kâr oranından önerildi</span> : null}</label> : <p className="small muted">Ücretlendirilmez; ürünün o tarihe kadarki ortalama alış maliyeti (KDV hariç) gider yazılır.</p>}
                </>
              ) : (
                <>
                  {kind === "SUBCONTRACT" ? <label className="f">Taşeron firma / kişi<input name="supplier" required /></label> : null}
                  {isExpense(kind) ? <label className="f">Gider türü<select name="expenseType" defaultValue={kind === "SUBCONTRACT" ? "" : "DIGER"}>{kind === "SUBCONTRACT" ? <option value="">Taşeron</option> : null}{Object.entries(EXPENSE_TYPE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label> : null}
                  <label className="f">Açıklama<input name="title" required placeholder={kind === "EXPENSE" ? "Konaklama, yol, nakliye…" : kind === "LABOR" ? "Montaj işçiliği" : "Yapılan iş"} /></label>
                  <label className="f">Miktar<input type="number" name="quantity" step="0.001" min="0.001" defaultValue={1} /></label>
                  <label className="f">Tutar (₺{kind === "LABOR" ? ", KDV dahil" : ""})<input type="number" name="unitPrice" step="0.01" min="0.01" required /></label>
                </>
              )}
              {p.phases.length ? <label className="f">Aşama<PhaseSelect /></label> : null}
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
        ) : !open ? <p className="small muted">Proje {PROJECT_STATUS[p.status].toLocaleLowerCase("tr-TR")}; kalem eklemek için durumu Devam ediyor yapın.</p> : null}
      </Card>
      <Card title="Proje deposu" id="proje-deposu" right={projWh ? <Link className="small" href={`/stok?depo=${projWh.id}`}>Depo hareketleri</Link> : null}>
        <p className="small muted">Projeye ayrılan mal bu depoya aktarılır ve başka işte kullanılmaz. Projede kullanılınca buradan düşer ve ortalama maliyetle gider yazılır. Projeye bağlı alış faturası malı doğrudan buraya alabilir. Depoda bekleyen mal henüz gider sayılmaz.</p>
        {pStock.length ? (
          <Table head={["Ürün", "Miktar", "Ort. maliyet (KDV hariç)", "Değer", ""]} foot={<tr><th colSpan={3} className="r">Depoda bekleyen</th><th className="r">{tl(stockValue)}</th><th /></tr>}>
            {pStock.map((r) => (
              <tr key={r.productId}>
                <td><Link href={`/urunler?id=${r.productId}`}>{r.name}</Link>{r.code ? <div className="small muted">{r.code}</div> : null}</td>
                <td className="r">{qty(r.qty)} {r.unit ?? ""}</td>
                <td className="r">{r.avg != null ? tl(r.avg) : "—"}</td>
                <td className="r">{tl(r.value)}</td>
                <td>{manage && r.qty > 0 ? (
                  <details><summary className="small">Depoya geri gönder</summary>
                    <form action={returnFromProject} className="inline">
                      <input type="hidden" name="projectId" value={p.id} /><input type="hidden" name="productId" value={r.productId} />
                      <select name="toWarehouseId" required>{otherWhs.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
                      <input type="number" name="quantity" step="0.001" min="0.001" max={r.qty} defaultValue={r.qty} style={{ width: 90 }} required />
                      {r.trackMode ? <input name="serials" placeholder={r.trackMode === "SERI" ? "Seri no (virgülle)" : "Lot no"} /> : null}
                      <Submit className="sm">Gönder</Submit>
                    </form>
                  </details>
                ) : null}</td>
              </tr>
            ))}
          </Table>
        ) : <p className="small muted">Proje deposunda mal yok.</p>}
        {manage && open ? (
          <form action={transferToProject} className="form-grid" style={{ marginTop: 10 }}>
            <input type="hidden" name="projectId" value={p.id} />
            <label className="f">Ürün<select name="productId" required defaultValue=""><option value="" disabled>Seçin</option>{products.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
            <label className="f">Hangi depodan?<select name="fromWarehouseId" required>{otherWhs.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
            <label className="f">Miktar<input type="number" name="quantity" step="0.001" min="0.001" required /></label>
            <label className="f">Seri / lot no (izlenen üründe)<input name="serials" /></label>
            <label className="f wide">Not<input name="note" /></label>
            <div className="wide"><Submit>Proje deposuna aktar</Submit></div>
          </form>
        ) : null}
        {manage && pStock.some((r) => r.qty > 0) && p.status !== "IPTAL" ? (
          <form action={consumeProjectStock} style={{ marginTop: 10 }}>
            <input type="hidden" name="projectId" value={p.id} />
            <Submit className="sm" confirm={`Proje deposunda kalan ${pStock.length} ürün projede kullanıldı sayılsın mı? Her biri ortalama maliyetle gider yazılır (toplam ${tl(stockValue)}).`}>Kalanın hepsini projede kullanıldı say</Submit>
            {!open ? <span className="small muted"> Proje kapandı; depoda kalanı kullanıldı sayın ya da depoya geri gönderin.</span> : null}
          </form>
        ) : null}
      </Card>
      <Card title="Projede üretim" id="uretim" right={can(me, "stock.manage") && open ? <span className="actions"><Link className="btn sm" href={`/stok/uretim/yeni?proje=${p.id}`}>Projede üret</Link><Link className="btn sm" href="/stok/uretim/receteler">Reçeteler</Link></span> : null}>
        <p className="small muted">Birkaç malzemeden tek ürün yapılıyorsa ürünün reçetesini açın, sonra burada üretin. Malzemelerin hepsi proje deposundan çıkar, üretilen ürün proje deposuna malzeme, reçetedeki hizmet ve diğer maliyetlerin toplamıyla girer. Faturaya yalnız üretilen ürün yazılır; satılınca bu maliyet gider sayılır, malzemeler ayrıca sayılmaz.</p>
        {p.productions.length ? (
          <Table head={["Fiş", "Tarih", "Üretilen ürün", "Net miktar", "Toplam maliyet", "Birim maliyet", margin != null ? `Önerilen birim fiyat (%${margin} kâr)` : "Önerilen fiyat", ""]}
            foot={activeProds.length > 1 ? <tr><th colSpan={4} className="r">Toplam</th><th className="r">{tl(activeProds.reduce((a, x) => a + n(x.totalCost), 0))}</th><th colSpan={3} /></tr> : undefined}>
            {p.productions.map((x) => {
              const sg = suggest(n(x.unitCost), x.product.vatRate);
              const inProj = x.warehouseId === pw?.id;
              return (
                <tr key={x.id}>
                  <td><Link href={`/stok/uretim/${x.id}`}>{x.docNo}</Link>{x.cancelledAt ? <div><span className="badge b-CANCELLED">İptal</span></div> : null}{!inProj ? <div className="small muted">proje deposu dışında</div> : null}</td>
                  <td className="small">{fmtDate(x.date)}</td>
                  <td>{x.product.name}<div className="small muted">{x.recipe.code}</div></td>
                  <td className="r">{qty(x.netQty)} {x.product.unit?.name ?? ""}</td>
                  <td className="r">{tl(x.totalCost)}</td>
                  <td className="r">{tl(x.unitCost)}</td>
                  <td className="r">{x.cancelledAt ? "—" : sg ? <>{tl(sg.net)} <span className="small muted">KDV hariç</span><div><b>{tl(sg.gross)}</b> <span className="small muted">KDV dahil (%{x.product.vatRate})</span></div></> : <span className="small muted">kâr oranı yok</span>}</td>
                  <td>{manage && open && !x.cancelledAt && inProj ? <Link className="btn sm" href={`/projeler/${p.id}?ekle=PRODUCT_SALE&urun=${x.product.id}${sg ? `&fiyat=${sg.gross.toFixed(2)}` : ""}#kalem-ekle`}>Satılan ürün olarak ekle</Link> : null}</td>
                </tr>
              );
            })}
          </Table>
        ) : <p className="small muted">Bu projede üretim yok.</p>}
        {margin == null && p.productions.length ? <p className="small muted">Önerilen fiyat için aşağıda hedef kâr oranını girin.</p> : null}
      </Card>
      <Card title="Maliyet ve fiyat" id="maliyet">
        <Table head={["Aşama", "Malzeme", "İşçilik, masraf, taşeron", "Toplam"]} foot={<tr><th>Harcanan</th><th className="r">{tl(phaseCost.reduce((a, x) => a + x.mat, 0))}</th><th className="r">{tl(phaseCost.reduce((a, x) => a + x.other, 0))}</th><th className="r">{tl(t.cost)}</th></tr>}>
          {phaseCost.map((x) => <tr key={x.name}><td>{x.name}</td><td className="r">{x.mat ? tl(x.mat) : "—"}</td><td className="r">{x.other ? tl(x.other) : "—"}</td><td className="r">{tl(x.mat + x.other)}</td></tr>)}
        </Table>
        <div className="grid g3" style={{ marginTop: 10 }}>
          <Stat label="Harcanan maliyet" value={tl(t.cost)} color="orange" />
          <Stat label="Proje deposunda bekleyen" value={tl(stockValue)} color="blue" />
          <Stat label="Toplam (harcanan + bekleyen)" value={tl(costBasis)} color="orange" />
        </div>
        <form action={setTargetMargin} className="inline" style={{ marginTop: 10 }}>
          <input type="hidden" name="projectId" value={p.id} />
          <label className="f">Hedef kâr oranı (maliyetin üstüne %)<input type="number" name="targetMargin" step="0.01" min="0" max="1000" defaultValue={margin ?? ""} style={{ width: 110 }} disabled={!manage} /></label>
          {manage ? <Submit className="sm">Kaydet</Submit> : null}
        </form>
        {margin != null ? (
          <Table head={["Neye göre", "Maliyet", `Önerilen fiyat (%${margin} kâr)`]}>
            <tr><td>Şu ana kadarki maliyet ve depoda bekleyen</td><td className="r">{tl(costBasis)}</td><td className="r"><b>{tl(costBasis * (1 + margin / 100))}</b></td></tr>
            {budgetTotal ? <tr><td>Bütçe (planlanan toplam gider)</td><td className="r">{tl(budgetTotal)}</td><td className="r"><b>{tl(budgetTotal * (1 + margin / 100))}</b></td></tr> : null}
          </Table>
        ) : <p className="small muted">Hedef kâr oranı girilince maliyete göre önerilen fiyat çıkar.</p>}
        <p className="small muted">Malzeme ortalama alış maliyetiyle (KDV hariç), giderler girildiği tutarla sayılır; önerilen fiyat bu tabandadır. Şu anki gelir {tl(t.income)}{n(p.contractAmount) > 0 ? `, sözleşme bedeli ${tl(p.contractAmount)} (KDV dahil)` : ""}.</p>
      </Card>
      <div className="grid g2">
        <Card title="Gider türüne göre ve bütçe" id="butce">
          <Table head={["Tür", "Bütçe", "Gerçekleşen", "Fark"]} foot={<tr><th>Toplam</th><th className="r">{tl(budgetTotal)}</th><th className="r">{tl(t.cost)}</th><th className={`r ${budgetTotal && budgetTotal - t.cost < 0 ? "neg" : ""}`}>{budgetTotal ? tl(budgetTotal - t.cost) : "—"}</th></tr>}>
            {Object.entries(COST_CAT).filter(([k]) => budget[k] || byCat[k]).map(([k, v]) => (
              <tr key={k}><td>{v}</td><td className="r">{budget[k] ? tl(budget[k]) : "—"}</td><td className="r">{tl(byCat[k])}</td><td className={`r ${budget[k] && budget[k] - byCat[k] < 0 ? "neg" : ""}`}>{budget[k] ? tl(budget[k] - byCat[k]) : "—"}</td></tr>
            ))}
          </Table>
          {p.budgetLines.length ? (
            <details style={{ marginTop: 8 }}><summary className="small">Bütçe satırları ({p.budgetLines.length})</summary>
              <Table head={["Tür", "Tutar", "Not", ""]}>
                {p.budgetLines.map((b) => <tr key={b.id}><td>{COST_CAT[b.category] ?? b.category}</td><td className="r">{tl(b.amount)}</td><td className="small">{b.note ?? ""}</td><td>{manage ? <form action={deleteBudgetLine}><input type="hidden" name="id" value={b.id} /><Submit className="sm danger" confirm="Bütçe satırı silinsin mi?">Sil</Submit></form> : null}</td></tr>)}
              </Table>
            </details>
          ) : null}
          {manage ? (
            <form action={addBudgetLine} className="form-grid" style={{ marginTop: 10 }}>
              <input type="hidden" name="projectId" value={p.id} />
              <label className="f">Gider türü<select name="category" required>{Object.entries(COST_CAT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
              <label className="f">Planlanan tutar (₺)<input type="number" name="amount" step="0.01" min="0.01" required /></label>
              <label className="f wide">Not<input name="note" /></label>
              <div className="wide"><Submit>Bütçeye ekle</Submit></div>
            </form>
          ) : null}
        </Card>
        <Card title="Aşamalar" id="asamalar">
          {p.phases.length ? (
            <Table head={["Aşama", "Plan", "Gerçek", "Durum", "%", "Kalem gideri", ""]}>
              {p.phases.map((x) => (
                <tr key={x.id}>
                  <td>{x.name}{x.note ? <div className="small muted">{x.note}</div> : null}</td>
                  <td className="small">{x.plannedStart ? fmtDate(x.plannedStart) : "—"} – {x.plannedEnd ? fmtDate(x.plannedEnd) : "—"}</td>
                  <td className={`small ${x.status !== "TAMAM" && x.plannedEnd && x.plannedEnd < new Date(today) ? "neg" : ""}`}>{x.actualStart ? fmtDate(x.actualStart) : "—"} – {x.actualEnd ? fmtDate(x.actualEnd) : "—"}</td>
                  <td><span className={`badge ${PHASE_BADGE[x.status]}`}>{PHASE_STATUS[x.status]}</span></td>
                  <td className="r">{x.percent}</td>
                  <td className="r">{tl(p.items.filter((i) => i.phaseId === x.id).reduce((a, i) => a + itemCost(i), 0))}</td>
                  <td>
                    {manage ? (
                      <details><summary className="small">Düzenle</summary>
                        <form action={savePhase} className="form-grid">
                          <input type="hidden" name="id" value={x.id} />
                          <label className="f wide">Ad<input name="name" defaultValue={x.name} required /></label>
                          <label className="f">Sıra<input type="number" name="sort" defaultValue={x.sort} /></label>
                          <label className="f">Durum<select name="status" defaultValue={x.status}>{Object.entries(PHASE_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
                          <label className="f">Tamamlanma %<input type="number" name="percent" min="0" max="100" defaultValue={x.percent} /></label>
                          <label className="f">Plan başlangıç<input type="date" name="plannedStart" defaultValue={x.plannedStart ? isoDate(x.plannedStart) : ""} /></label>
                          <label className="f">Plan bitiş<input type="date" name="plannedEnd" defaultValue={x.plannedEnd ? isoDate(x.plannedEnd) : ""} /></label>
                          <label className="f">Gerçek başlangıç<input type="date" name="actualStart" defaultValue={x.actualStart ? isoDate(x.actualStart) : ""} /></label>
                          <label className="f">Gerçek bitiş<input type="date" name="actualEnd" defaultValue={x.actualEnd ? isoDate(x.actualEnd) : ""} /></label>
                          <label className="f wide">Not<input name="note" defaultValue={x.note ?? ""} /></label>
                          <div className="wide actions"><Submit>Kaydet</Submit></div>
                        </form>
                        <form action={deletePhase}><input type="hidden" name="id" value={x.id} /><Submit className="sm danger" confirm="Aşama silinsin mi? Bağlı kalemler aşamasız kalır.">Aşamayı sil</Submit></form>
                      </details>
                    ) : null}
                  </td>
                </tr>
              ))}
            </Table>
          ) : <p className="small muted">Aşama yok. Örneğin keşif, malzeme, montaj, devreye alma.</p>}
          {manage ? (
            <form action={savePhase} className="form-grid" style={{ marginTop: 10 }}>
              <input type="hidden" name="projectId" value={p.id} />
              <label className="f wide">Aşama adı<input name="name" required placeholder="Montaj" /></label>
              <label className="f">Plan başlangıç<input type="date" name="plannedStart" /></label>
              <label className="f">Plan bitiş<input type="date" name="plannedEnd" /></label>
              <label className="f">Durum<select name="status" defaultValue="BEKLIYOR">{Object.entries(PHASE_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
              <label className="f">Tamamlanma %<input type="number" name="percent" min="0" max="100" defaultValue={0} /></label>
              <div className="wide"><Submit>Aşama ekle</Submit></div>
            </form>
          ) : null}
        </Card>
      </div>
      <Card title="Proje hakedişleri" id="hakedis" right={<span className="small muted">Hakediş cariye yazmaz; borç proje kalemlerinden doğar. Hakediş dönemin işini, avans mahsubunu ve teminatı belgeler.</span>}>
        {p.progressBills.length ? (
          <Table head={["No", "Tarih / dönem", "Yapılan iş", "Avans mahsubu", "Teminat", "Diğer kesinti", "Net", "Tahsil edilen", "Durum", ""]}>
            {p.progressBills.map((b) => {
              const got = b.collections.reduce((a, c) => a + n(c.amount), 0);
              return (
                <tr key={b.id}>
                  <td>{b.billNo}{b.note ? <div className="small muted">{b.note}</div> : null}</td>
                  <td className="small">{fmtDate(b.date)}{b.periodStart || b.periodEnd ? <div className="muted">{b.periodStart ? fmtDate(b.periodStart) : "…"} – {b.periodEnd ? fmtDate(b.periodEnd) : "…"}</div> : null}</td>
                  <td className="r">{tl(b.workAmount)}{b.percent ? <div className="small muted">%{n(b.percent)}</div> : null}</td>
                  <td className="r">{n(b.advanceDeduction) ? tl(b.advanceDeduction) : "—"}</td>
                  <td className="r">{n(b.retention) ? tl(b.retention) : "—"}</td>
                  <td className="r">{n(b.otherDeduction) ? tl(b.otherDeduction) : "—"}</td>
                  <td className="r"><b>{tl(billNet(b))}</b></td>
                  <td className="r">{got ? tl(got) : "—"}</td>
                  <td><span className={`badge ${BILL_BADGE[b.status]}`}>{BILL_STATUS[b.status]}</span>{b.invoiceId ? <div className="small"><Link href={`/fatura/${b.invoiceId}`}>Faturası</Link></div> : null}</td>
                  <td className="small">
                    {manage && b.status === "TASLAK" ? <form action={setProgressBillStatus} className="inline"><input type="hidden" name="id" value={b.id} /><input type="hidden" name="status" value="ONAYLI" /><Submit className="sm">Onayla</Submit></form> : null}
                    {manage && b.status === "ONAYLI" && !b.invoiceId && can(me, "invoice.draft", "invoice.issue") ? <Link className="btn sm" href={`/fatura/yeni?proje=${p.id}&hakedis=${b.id}`}>Fatura kes</Link> : null}
                    {manage && b.status === "ONAYLI" && !got ? <form action={setProgressBillStatus} className="inline"><input type="hidden" name="id" value={b.id} /><input type="hidden" name="status" value="TASLAK" /><Submit className="sm" confirm="Hakediş taslağa alınsın mı?">Taslağa al</Submit></form> : null}
                    {manage && b.status !== "IPTAL" && !got ? <form action={setProgressBillStatus} className="inline"><input type="hidden" name="id" value={b.id} /><input type="hidden" name="status" value="IPTAL" /><Submit className="sm danger" confirm="Hakediş iptal edilsin mi?">İptal</Submit></form> : null}
                    {del && b.status !== "ONAYLI" && !got ? <form action={deleteProgressBill} className="inline"><input type="hidden" name="id" value={b.id} /><Submit className="sm danger" confirm="Hakediş silinsin mi?">Sil</Submit></form> : null}
                  </td>
                </tr>
              );
            })}
          </Table>
        ) : <p className="small muted">Hakediş yok.</p>}
        {manage && p.status !== "IPTAL" ? (
          <form action={createProgressBill} className="form-grid" style={{ marginTop: 10 }}>
            <input type="hidden" name="projectId" value={p.id} />
            <label className="f">Hakediş tarihi<input type="date" name="date" defaultValue={today} /></label>
            <label className="f">Dönem başı<input type="date" name="periodStart" /></label>
            <label className="f">Dönem sonu<input type="date" name="periodEnd" /></label>
            <label className="f">Yapılan iş (₺, KDV dahil)<input type="number" name="workAmount" step="0.01" min="0" placeholder={n(p.contractAmount) > 0 ? "Boşsa yüzdeden" : ""} /></label>
            <label className="f">Sözleşmenin yüzdesi<input type="number" name="percent" step="0.01" min="0" max="100" placeholder={n(p.contractAmount) > 0 ? `Sözleşme ${tl(p.contractAmount)}` : "Sözleşme bedeli girilmemiş"} /></label>
            <label className="f">Avans mahsubu (₺)<input type="number" name="advanceDeduction" step="0.01" min="0" placeholder={advance ? `Avans bakiyesi ${tl(advance)}` : "0"} /></label>
            <label className="f">Teminat kesintisi (₺)<input type="number" name="retention" step="0.01" min="0" /></label>
            <label className="f">Diğer kesinti (₺)<input type="number" name="otherDeduction" step="0.01" min="0" /></label>
            <label className="f wide">Not<input name="note" placeholder="1. hakediş" /></label>
            <div className="wide"><Submit>Hakediş yaz</Submit></div>
          </form>
        ) : null}
      </Card>
      <div className="grid g2">
        <Card title="Tahsilatlar">
          {p.collections.length ? (
            <Table head={["Tarih", "Tür", "Nereye girdi", "Not", "Tutar", ""]} foot={<tr><th colSpan={4} className="r">Toplam</th><th className="r">{tl(t.collected)}</th><th /></tr>}>
              {p.collections.map((c) => (
                <tr key={c.id}>
                  <td className="small">{fmtDate(c.date)}</td><td>{COLLECTION_TYPE[c.type] ?? c.type}{c.progressBill ? <div className="small muted">{c.progressBill.billNo}</div> : null}</td><td>{srcName(c.cashboxId, c.bankAccountId)}</td><td>{c.note ?? ""}</td><td className="r">{tl(c.amount)}</td>
                  <td>{del ? <form action={deleteProjectCollection}><input type="hidden" name="id" value={c.id} /><Submit className="sm danger" confirm="Tahsilat silinsin mi? Tutar kasadan / bankadan düşülür.">Sil</Submit></form> : null}</td>
                </tr>
              ))}
            </Table>
          ) : <p className="small muted">Tahsilat yok.</p>}
          {manage ? (
            <form action={addProjectCollection} className="form-grid" style={{ marginTop: 10 }}>
              <input type="hidden" name="projectId" value={p.id} />
              <label className="f">Tür<select name="type" defaultValue="DIGER">{Object.entries(COLLECTION_TYPE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
              {approved.length ? <label className="f">Hakediş (hakediş tahsilatında)<select name="progressBillId" defaultValue=""><option value="">Seçilmedi</option>{approved.map((b) => <option key={b.id} value={b.id}>{b.billNo} · net {tl(billNet(b))}</option>)}</select></label> : null}
              <label className="f">Tutar (₺)<input type="number" name="amount" step="0.01" min="0.01" required /></label>
              <label className="f">Tarih<input type="date" name="date" defaultValue={today} /></label>
              <label className="f">Nereye girdi?<Sources /></label>
              <label className="f">Not<input name="note" /></label>
              <div className="wide"><Submit>Tahsilat ekle</Submit></div>
            </form>
          ) : null}
        </Card>
        <Card title="Proje bilgileri ve detaylar">
          <form action={updateProject} className="form-grid">
            <input type="hidden" name="id" value={p.id} />
            <label className="f wide">Proje adı<input name="name" defaultValue={p.name} required disabled={!manage} /></label>
            <label className="f">Proje kodu<input name="code" defaultValue={p.code ?? ""} maxLength={30} disabled={!manage} /></label>
            <label className="f">Sorumlu<select name="managerId" defaultValue={p.managerId ?? ""} disabled={!manage}><option value="">Seçilmedi</option>{users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></label>
            <label className="f">Sözleşme bedeli (₺, KDV dahil)<input type="number" name="contractAmount" step="0.01" min="0" defaultValue={n(p.contractAmount) || ""} disabled={!manage} /></label>
            <label className="f">Başlangıç tarihi<input type="date" name="startDate" defaultValue={isoDate(p.startDate)} required disabled={!manage} /></label>
            <label className="f">Bitiş tarihi<input type="date" name="endDate" defaultValue={p.endDate ? isoDate(p.endDate) : ""} disabled={!manage} /></label>
            <label className="f">Durum<select name="status" defaultValue={p.status} disabled={!manage}>{Object.entries(PROJECT_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
            <label className="f wide">Proje detayları<textarea name="description" rows={4} defaultValue={p.description ?? ""} disabled={!manage} /></label>
            {manage ? <div className="wide"><Submit>Kaydet</Submit></div> : null}
          </form>
          <p className="small muted">Proje tamamlandı ya da iptal yapılınca projeye ayrılıp kullanılmayan stok serbest kalır.</p>
          {del && !p.items.length && !p.collections.length && !p.progressBills.length ? (
            <form action={deleteProject} style={{ marginTop: 10 }}><input type="hidden" name="id" value={p.id} /><Submit className="danger" confirm="Proje silinsin mi?">Projeyi sil</Submit></form>
          ) : null}
        </Card>
      </div>
      <Card title={`Bağlı belgeler (${docs.length})`} id="belgeler">
        {docs.length ? (
          <Table head={["Tür", "Belge", "Tarih", "Tutar", "Durum"]}>
            {docs.map((d, i) => <tr key={i}><td className="small">{d.kind}</td><td>{d.no}</td><td className="small">{d.date ? fmtDate(d.date) : "—"}</td><td className="r">{d.amount != null ? tl(d.amount) : ""}</td><td className="small">{d.status}</td></tr>)}
          </Table>
        ) : <p className="small muted">Projeye bağlı teklif, sipariş, fatura, üretim, irsaliye ya da gider yok. Yukarıdaki düğmelerle proje seçili açılır.</p>}
      </Card>
      {reservations.length ? (
        <Card title="Projeye ayrılan stok" id="rezervasyon">
          <Table head={["Ürün", "Miktar", "Durum", "Tarih"]}>
            {reservations.map((r) => <tr key={r.id}><td>{r.product.name}</td><td className="r">{qty(r.quantity)}</td><td className="small">{r.status === "ACTIVE" ? "Ayrıldı" : r.status === "USED" ? "Projede kullanıldı" : "Serbest bırakıldı"}</td><td className="small">{fmtDate(r.closedAt ?? r.createdAt)}</td></tr>)}
          </Table>
        </Card>
      ) : null}
      <Attachments type="Project" id={p.id} user={me} title="Proje dokümanları" />
    </>
  );
}
