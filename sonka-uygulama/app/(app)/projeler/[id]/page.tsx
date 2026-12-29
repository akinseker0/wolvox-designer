import Link from "next/link";
import { notFound } from "next/navigation";
import { UrunBulSelect, SeriBulField } from "@/components/finder";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table, Stat, WO_STATUS } from "@/components/ui";
import { Submit } from "@/components/client";
import { Attachments } from "@/components/attachments";
import { ProjectSaleFields } from "@/components/project-sale-fields";
import { tl, n, qty, isoDate, showPhone } from "@/lib/format";
import { CASHBOX_TYPE } from "@/lib/finance";
import {
  ITEM_KIND, PROJECT_STATUS, PROJECT_BADGE, projectTotals, itemIncome, itemCost, isExpense, COST_CAT, EXPENSE_TYPE,
  COLLECTION_TYPE, BILL_STATUS, BILL_BADGE, costCat, billNet, advanceBalance,
} from "@/lib/project";
import { projectExtras, projectServices, withServices } from "@/lib/projectCosts";
import { ensureProjectWarehouse, projectStock } from "@/lib/project-stock";
import { averageCosts } from "@/lib/stock-cost";
import { PURCHASE_TYPES } from "@/lib/purchase";
import { fmtDate } from "@/lib/rental";
import { QUOTE_STATUS } from "@/lib/quoteCalc";
import { ORDER_STATUS, orderStatusOf } from "@/lib/order";
import { WAYBILL_TYPE, WAYBILL_STATUS } from "@/lib/waybill-core";
import { PO_STATUS, poTotal } from "@/lib/purchaseOrder";
import { INVOICE_STATUS, totalsOf } from "@/lib/invoice";
import {
  addProjectItem, setProjectItemPaid, deleteProjectItem, addProjectCollection, deleteProjectCollection, updateProject, deleteProject,
  createProgressBill, setProgressBillStatus, deleteProgressBill, returnFromProject, consumeProjectStock, setTargetMargin, returnProjectItem,
} from "@/app/actions/projects";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

// [Müşteri isteği, 2026-12-22] Kart düğmeleri aynı renk, adlar ne yaptığını söyler: Alış faturası ekle, Satın alma siparişi oluştur, Satış faturası kes.
// [MÜŞTERİ proje sayfası sade, 2026-12-17] Sayfa 4 bölüm: üstte özet; Malzeme ve masraf; Satış (üretim ve Fatura kes dahil); Tahsilat.
// Aşamalar, gider türüne göre bütçe tablosu, projeye ayrılan stok ve ayrı "Maliyet ve fiyat" kartı ekrandan kalktı (veriler silinmedi).
// Proje hakedişleri altta kapalı durur. Proje bilgileri ve bağlı belgeler de altta kapalı.
const MAT_KINDS = ["PRODUCT_USE", "EXPENSE"] as const;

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
  const [products, warehouses, cashboxes, banks, users, orders, invoices, extras, invoicedLines, pStock, purchases, avgs, svcs] = await Promise.all([
    db.product.findMany({ where: { deletedAt: null }, select: { id: true, name: true, salePrice: true, purchasePrice: true, vatRate: true }, orderBy: { name: "asc" } }),
    db.warehouse.findMany({ where: { isActive: true, OR: [{ projectId: null }, { projectId: p.id }] }, select: { id: true, name: true, projectId: true }, orderBy: [{ type: "asc" }, { name: "asc" }] }),
    db.cashbox.findMany({ select: { id: true, name: true, type: true }, orderBy: [{ type: "asc" }, { name: "asc" }] }),
    db.bankAccount.findMany({ where: { kind: { not: "KREDI_KARTI" } }, select: { id: true, name: true }, orderBy: [{ isDefault: "desc" }, { name: "asc" }] }),
    db.user.findMany({ where: { isActive: true }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
    db.salesOrder.findMany({ where: { projectId: p.id }, orderBy: { date: "desc" }, include: { lines: true } }),
    db.invoice.findMany({ where: { projectId: p.id, direction: "GIDEN" }, orderBy: { createdAt: "desc" }, select: { id: true, docNo: true, invoiceNo: true, status: true, issuedAt: true, createdAt: true, totals: true, type: true } }),
    projectExtras([p.id]),
    db.invoiceLine.findMany({ where: { source: { in: p.items.map((i) => `PRJ:${i.id}`) }, invoice: { status: { in: ["SENT", "ERROR"] } } }, select: { source: true, invoice: { select: { id: true, docNo: true, invoiceNo: true } } } }),
    projectStock(db, pw?.id),
    // projeye bağlı alış / alış iade faturaları (belgede ya da satırda proje seçili)
    db.invoice.findMany({ where: { direction: "GELEN", docType: { in: ["ALIS", "ALIS_IADE"] }, status: { not: "CANCELLED" }, OR: [{ projectId: p.id }, { items: { some: { projectId: p.id } } }] }, orderBy: { createdAt: "desc" }, select: { id: true, docNo: true, docType: true, status: true, issuedAt: true, createdAt: true, totals: true, buyerName: true, warehouseId: true } }),
    averageCosts(db),
    projectServices([p.id]),
  ]);
  const projWh = warehouses.find((w) => w.projectId === p.id) ?? null;
  const otherWhs = warehouses.filter((w) => !w.projectId);
  const stockValue = pStock.reduce((a, r) => a + r.value, 0);
  const extraCost = extras.reduce((a, e) => a + e.amount, 0);
  const base = projectTotals(p);
  const t = withServices({ ...base, cost: base.cost + extraCost, profit: base.profit - extraCost }, svcs);
  const svcCost = svcs.reduce((a, x) => a + x.material + x.labor, 0);
  const margin = p.targetMargin != null ? n(p.targetMargin) : null;
  const advance = advanceBalance(p.collections, p.progressBills);
  const invOf = new Map(invoicedLines.map((l) => [l.source, l.invoice]));
  const manage = can(me, "projects.manage"), del = can(me, "projects.delete");
  const open = p.status === "DEVAM";
  const matKind = sp.ekle && (MAT_KINDS as readonly string[]).includes(sp.ekle) ? sp.ekle : "PRODUCT_USE";
  // [MÜŞTERİ projede üretim] üretim satırından "Satılan ürün olarak ekle": ürün ve önerilen fiyat (KDV dahil) form varsayılanı olur
  const preProduct = sp.ekle === "PRODUCT_SALE" && sp.urun && products.some((x) => x.id === sp.urun) ? sp.urun : null;
  const prePrice = preProduct && sp.fiyat && Number.isFinite(Number(sp.fiyat)) && Number(sp.fiyat) >= 0 ? Math.round(Number(sp.fiyat) * 100) / 100 : null;
  const matPre = sp.ekle === "PRODUCT_USE" && sp.urun && products.some((x) => x.id === sp.urun) ? sp.urun : null;
  const activeProds = p.productions.filter((x) => !x.cancelledAt);
  // Satılan ürün eklerken önerilen fiyat: projede bekliyorsa oradaki ortalama maliyet, yoksa genel ortalama alış maliyeti, yoksa kart alış fiyatı
  const inProj = new Map(pStock.filter((r) => r.qty > 0).map((r) => [r.productId, r]));
  const saleProducts = products.map((x) => ({
    id: x.id, name: x.name, salePrice: x.salePrice != null ? n(x.salePrice) : null, vat: x.vatRate, inProject: inProj.has(x.id),
    cost: inProj.get(x.id)?.avg ?? avgs.get(x.id)?.avg ?? (x.purchasePrice != null && n(x.purchasePrice) > 0 ? n(x.purchasePrice) : null),
  }));
  const suggest = (unitCost: number, vat: number) => (margin == null ? null : { net: unitCost * (1 + margin / 100), gross: unitCost * (1 + margin / 100) * (1 + vat / 100) });
  const srcName = (cb: string | null, bk: string | null) => (cb ? cashboxes.find((x) => x.id === cb)?.name : banks.find((x) => x.id === bk)?.name) ?? "—";
  const Sources = ({ name = "source", optional = false }: { name?: string; optional?: boolean }) => (
    <select name={name} required={!optional} defaultValue="">
      <option value="" disabled={!optional}>{optional ? "Ödenmediyse boş bırakın" : "Seçin"}</option>
      <optgroup label="Kasalar">{cashboxes.map((x) => <option key={x.id} value={`C:${x.id}`}>{x.name} ({CASHBOX_TYPE[x.type]})</option>)}</optgroup>
      {banks.length ? <optgroup label="Bankalar">{banks.map((x) => <option key={x.id} value={`B:${x.id}`}>{x.name}</option>)}</optgroup> : null}
    </select>
  );
  const today = isoDate(new Date());
  const q = `customerId=${p.customerId}&proje=${p.id}`;
  const approved = p.progressBills.filter((b) => b.status === "ONAYLI");
  const saleItems = p.items.filter((i) => itemIncome(i) || i.kind === "PRODUCT_SALE");
  const matItems = p.items.filter((i) => !saleItems.includes(i));
  const matCost = matItems.reduce((a, i) => a + itemCost(i), 0);
  const saleIncome = saleItems.reduce((a, i) => a + itemIncome(i), 0);
  const saleCost = saleItems.reduce((a, i) => a + itemCost(i), 0);
  const docs: { kind: string; no: React.ReactNode; date: Date | null; amount: number | null; status: string }[] = [
    ...p.quotes.map((x) => ({ kind: "Teklif", no: <Link href={`/teklifler/${x.id}`}>#{x.quoteNo}{x.revisionNo ? `-R${x.revisionNo}` : ""}{x.subject ? ` · ${x.subject}` : ""}</Link>, date: x.createdAt, amount: null, status: QUOTE_STATUS[x.status] ?? x.status })),
    ...orders.map((x) => ({ kind: "Satış siparişi", no: <Link href={`/siparisler/${x.id}`}>{x.docNo}</Link>, date: x.date, amount: null, status: ORDER_STATUS[orderStatusOf(x)] })),
    ...invoices.map((x) => ({ kind: x.type === "IADE" ? "İade faturası" : "Satış faturası", no: <Link href={`/fatura/${x.id}`}>{x.docNo ?? x.invoiceNo ?? "Taslak"}</Link>, date: x.issuedAt ?? x.createdAt, amount: totalsOf(x.totals).total, status: INVOICE_STATUS[x.status] })),
    ...p.purchaseOrders.map((x) => ({ kind: "Satın alma siparişi", no: <Link href={`/satin-alma/${x.id}`}>{x.docNo} · {x.supplier.name}</Link>, date: x.date, amount: poTotal(x.lines), status: PO_STATUS[x.status] })),
    ...p.productions.map((x) => ({ kind: "Üretim fişi", no: <Link href={`/stok/uretim/${x.id}`}>{x.docNo} · {x.product.name} × {qty(x.netQty)}</Link>, date: x.date, amount: null, status: x.cancelledAt ? "İptal" : "Üretildi" })),
    ...p.waybills.map((x) => ({ kind: WAYBILL_TYPE[x.type] ?? "İrsaliye", no: <Link href={`/irsaliye/${x.id}`}>{x.docNo}</Link>, date: x.date, amount: null, status: WAYBILL_STATUS[x.status] ?? x.status })),
    ...purchases.map((x) => ({ kind: (PURCHASE_TYPES as Record<string, string>)[x.docType ?? "ALIS"] ?? "Alış faturası", no: <Link href={`/fatura/alis/${x.id}`}>{x.docNo ?? "Taslak"} · {x.buyerName ?? ""}{x.warehouseId && x.warehouseId === pw?.id ? " · projeye" : ""}</Link>, date: x.issuedAt ?? x.createdAt, amount: totalsOf(x.totals).total, status: INVOICE_STATUS[x.status] })),
    // [MÜŞTERİ 2026-12-25] projeye bağlı servis: tek satır, tutar = malzeme + personel hakedişi (gider)
    ...svcs.map((x) => ({ kind: "Servis", no: <Link href={`/is-emirleri/${x.id}`}>#{x.orderNo} · {x.service}</Link>, date: x.date, amount: x.material + x.labor, status: `${WO_STATUS[x.status] ?? x.status} · ${x.mode === "UCRETLI" ? `ayrıca ücretli${x.income ? ` (gelir ${tl(x.income)})` : ""}` : "proje bedeline dahil"}` })),
    ...extras.map((x, i) => ({ kind: "Projeye yazılan gider", no: <Link key={i} href={x.href}>{x.label}</Link>, date: x.date, amount: x.amount, status: "Gider" })),
  ].sort((a, b) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0));

  /** Kalem satırı (Malzeme ve masraf ile Satış listelerinde aynı) */
  const ItemRow = ({ i }: { i: (typeof p.items)[number] }) => {
    const inv = invOf.get(`PRJ:${i.id}`);
    const inc = itemIncome(i), cost = itemCost(i);
    return (
      <tr key={i.id}>
        <td className="small">{fmtDate(i.date)}</td>
        <td><div>{ITEM_KIND[i.kind].label}{isExpense(i.kind) ? <div className="small muted">{COST_CAT[costCat(i) ?? "DIGER"]}</div> : null}</div></td>
        <td><div>{i.title}{i.supplier ? <span className="small muted"> · {i.supplier}</span> : null}{i.note ? <div className="small muted">{i.note}</div> : null}</div></td>
        <td className="r">{n(i.quantity).toLocaleString("tr-TR")}</td>
        <td className="r">{tl(i.kind === "PRODUCT_USE" ? i.unitCost ?? 0 : i.unitPrice)}</td>
        <td className="r"><div>{inc ? tl(inc) : cost ? tl(cost) : "—"}{inc && cost ? <div className="small muted">maliyet {tl(cost)}</div> : null}</div></td>
        <td className="small"><div>
          {inc ? (inv ? <Link href={`/fatura/${inv.id}`}>Faturalandı · {inv.docNo ?? inv.invoiceNo}</Link> : <span className="muted">Faturalanmadı</span>) : null}
          {!isExpense(i.kind) ? null : i.paid ? (
            <>Ödendi ({srcName(i.paidFromCashboxId, i.paidFromBankId)}){manage ? <KeepForm action={setProjectItemPaid} className="inline"><input type="hidden" name="id" value={i.id} /><input type="hidden" name="paid" value="0" /><Submit className="sm" confirm="Ödeme geri alınsın mı? Para kasaya / bankaya geri girer.">Geri al</Submit></KeepForm> : null}</>
          ) : manage ? (
            <details><summary className="neg">Ödenmedi · öde</summary>
              <KeepForm action={setProjectItemPaid} className="inline"><input type="hidden" name="id" value={i.id} /><input type="hidden" name="paid" value="1" /><Sources /><Submit className="sm">Ödendi</Submit></KeepForm>
            </details>
          ) : <span className="neg">Ödenmedi</span>}
        </div></td>
        <td><div className="actions item-acts">{manage && i.kind === "PRODUCT_USE" && i.productId ? (
          <details><summary className="small">İade</summary>
            <KeepForm action={returnProjectItem} className="inline">
              <input type="hidden" name="id" value={i.id} />
              <NumInput kind="qty" name="quantity" min="0.001" max={n(i.quantity)} defaultValue={n(i.quantity)} style={{ width: 80 }} required aria-label="İade miktarı" />
              <select name="toWarehouseId" required defaultValue={i.warehouseId && otherWhs.some((w) => w.id === i.warehouseId) ? i.warehouseId : otherWhs[0]?.id} aria-label="İadenin gireceği depo">{otherWhs.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
              <Submit className="sm">İade et</Submit>
            </KeepForm>
          </details>
        ) : null}{del && !inv ? <KeepForm action={deleteProjectItem}><input type="hidden" name="id" value={i.id} /><Submit className="sm danger" confirm="Kalem silinsin mi? Ürün depoya döner, ödendiyse para kasaya / bankaya geri girer.">Sil</Submit></KeepForm> : null}</div></td>
      </tr>
    );
  };
  const itemHead = ["Tarih", "Tür", "Açıklama", "Miktar", "Birim", "Tutar", "Ödeme / fatura", ""];
  const closedNote = !open ? <p className="small muted">Proje {PROJECT_STATUS[p.status].toLocaleLowerCase("tr-TR")}; eklemek için Proje bilgilerinden durumu Devam ediyor yapın.</p> : null;

  return (
    <>
      <PageHead title={<>{p.code ? `${p.code} · ` : ""}{p.name}</>} sub={<><Link href={`/musteriler/${p.customer.id}`}>{p.customer.name}</Link> · {showPhone(p.customer.phone)} · {fmtDate(p.startDate)}{p.endDate ? ` – ${fmtDate(p.endDate)}` : ""}{p.manager ? ` · Sorumlu: ${p.manager.name}` : ""} · <span className={`badge ${PROJECT_BADGE[p.status]}`}>{PROJECT_STATUS[p.status]}</span></>}>
        {manage && open ? <Link className="btn" href={`/projeler/${p.id}?ekle=PRODUCT_USE#kalem-ekle`}>Malzeme çıkışı</Link> : null}
        {can(me, "invoice.draft", "invoice.issue") && p.status !== "IPTAL" ? <Link className="btn" href={`/fatura/yeni?proje=${p.id}`}>Fatura kes</Link> : null}
        <Link className="btn" href="/projeler">Projeler</Link>
      </PageHead>

      <div className="grid g5" style={{ marginBottom: 14 }}>
        <Stat label={n(p.contractAmount) > 0 ? `Gelir (sözleşme ${tl(p.contractAmount)})` : "Gelir"} value={tl(t.income)} color="blue" />
        <Stat label={extraCost ? `Maliyet (masraf faturası ve defter ${tl(extraCost)} dahil)` : "Maliyet"} value={tl(t.cost)} color="orange" />
        <Stat label="Kâr" value={tl(t.profit)} color={t.profit < 0 ? "red" : "green"} />
        <Stat label="Tahsil edilen" value={tl(t.collected)} color="green" />
        {t.rest < -0.009 ? <Stat label="Fazla tahsilat" value={tl(-t.rest)} color="green" /> : <Stat label="Kalan borç" value={tl(t.rest)} color="red" />}
      </div>

      <Card title="Malzeme ve masraf" id="malzeme" right={can(me, "purchase.manage") && open ? <span className="actions"><Link className="btn sm" href={`/fatura/alis/yeni?proje=${p.id}`}>Alış faturası ekle</Link><Link className="btn sm" href={`/satin-alma/yeni?proje=${p.id}`}>Satın alma siparişi oluştur</Link></span> : null}>
        {matItems.length ? (
          <Table head={itemHead} foot={<tr><th colSpan={5} className="r">Malzeme ve masraf toplamı</th><th className="r">{tl(matCost)}</th><th colSpan={2} /></tr>}>
            {/* fonksiyon olarak çağrılır: Table satıra sütun adlarını (telefonda kart görünümü) ancak düz <tr> verilince ekleyebiliyor */}
            {matItems.map((i) => ItemRow({ i }))}
          </Table>
        ) : <p className="small muted">Henüz malzeme çıkışı ya da masraf yok.</p>}
        {extraCost ? <p className="small muted">Bunlara ek olarak projeye bağlanan masraf faturaları ve gelir-gider defteri {tl(extraCost)}; ayrıntısı Bağlı belgelerde.</p> : null}
        {svcs.length ? <p className="small muted">Bağlı {svcs.length} servisin malzemesi ve personel hakedişi {tl(svcCost)}{svcs.some((x) => x.income) ? `, ayrıca ücretli servislerin bedeli ${tl(svcs.reduce((a, x) => a + x.income, 0))} gelir` : ""}; ayrıntısı Bağlı belgelerde.</p> : null}
        {manage && open ? (
          <div style={{ marginTop: 12 }} id="kalem-ekle">
            <div className="seg">{MAT_KINDS.map((k) => <Link key={k} className={k === matKind ? "on" : ""} href={`/projeler/${p.id}?ekle=${k}#kalem-ekle`}>{k === "PRODUCT_USE" ? "Malzeme çıkışı" : "Masraf"}</Link>)}</div>
            <KeepForm key={`${matKind}-${matPre ?? ""}`} action={addProjectItem} className="form-grid" style={{ marginTop: 8 }}>
              <input type="hidden" name="projectId" value={p.id} />
              <input type="hidden" name="kind" value={matKind} />
              {matKind === "PRODUCT_USE" ? (
                <>
                  <label className="f">Ürün<span className="finder-row"><select name="productId" required defaultValue={matPre ?? ""} style={{ flex: 1 }}><option value="" disabled>Seçin</option>{products.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select><UrunBulSelect name="productId" /></span></label>
                  <label className="f">Hangi depodan düşsün?<select name="warehouseId" required defaultValue={projWh && matPre && inProj.has(matPre) ? projWh.id : otherWhs[0]?.id}>{otherWhs.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}{projWh && inProj.size ? <option value={projWh.id}>Projede bekleyen malzeme</option> : null}</select></label>
                  <label className="f">Adet<NumInput kind="qty" name="quantity" min="0.001" defaultValue={1} required /></label>
                  <p className="small muted">Malzeme seçilen depodan düşer ve o tarihe kadarki ortalama alış maliyetiyle (KDV hariç) projenin maliyeti olur. Artan malzeme satırdaki İade ile depoya döner.</p>
                </>
              ) : (
                <>
                  <label className="f">Gider türü<select name="expenseType" defaultValue="DIGER">{Object.entries(EXPENSE_TYPE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
                  <label className="f">Açıklama<input name="title" required placeholder="İşçilik, konaklama, yol, nakliye…" /></label>
                  <label className="f">Miktar<NumInput kind="qty" name="quantity" min="0.001" defaultValue={1} /></label>
                  <label className="f">Tutar (₺)<NumInput kind="price" name="unitPrice" min="0.01" required /></label>
                </>
              )}
              <label className="f">Tarih<input type="date" name="date" defaultValue={today} /></label>
              <label className="f">Not<input name="note" /></label>
              {matKind === "EXPENSE" ? (
                <>
                  <label className="f"><span><input type="checkbox" name="paid" /> Ödendi (kasadan / bankadan düşsün)</span></label>
                  <label className="f">Nereden ödendi? (yalnız &quot;Ödendi&quot; işaretliyse)<Sources optional /></label>
                </>
              ) : null}
              <div className="wide"><Submit>{ITEM_KIND[matKind].add}</Submit></div>
            </KeepForm>
          </div>
        ) : closedNote}
        {pStock.length ? (
          <div id="proje-deposu" style={{ marginTop: 16 }}>
            <h3 style={{ margin: "0 0 4px" }}>Projede bekleyen malzeme</h3>
            <p className="small muted">Projeye ayrılmış, henüz kullanılmamış mal (eski aktarımlar, projeye bağlı alış faturası ya da projeye üretilen ürün). Maliyet sayılmaz; Malzeme çıkışında &quot;Projede bekleyen malzeme&quot; seçilince kullanılır, artan depoya iade edilir.</p>
            <Table head={["Ürün", "Miktar", "Ort. maliyet (KDV hariç)", "Değer", ""]} foot={<tr><th colSpan={3} className="r">Bekleyen</th><th className="r">{tl(stockValue)}</th><th /></tr>}>
              {pStock.map((r) => (
                <tr key={r.productId}>
                  <td><Link href={`/urunler?id=${r.productId}`}>{r.name}</Link>{r.code ? <div className="small muted">{r.code}</div> : null}</td>
                  <td className="r">{qty(r.qty)} {r.unit ?? ""}</td>
                  <td className="r">{r.avg != null ? tl(r.avg) : "—"}</td>
                  <td className="r">{tl(r.value)}</td>
                  <td>{manage && r.qty > 0 ? (
                    <details><summary className="small">Depoya iade</summary>
                      <KeepForm action={returnFromProject} className="inline">
                        <input type="hidden" name="projectId" value={p.id} /><input type="hidden" name="productId" value={r.productId} />
                        <select name="toWarehouseId" required>{otherWhs.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
                        <NumInput kind="qty" name="quantity" min="0.001" max={r.qty} defaultValue={r.qty} style={{ width: 90 }} required />
                        {r.trackMode ? <span className="finder-row"><input name="serials" placeholder={r.trackMode === "SERI" ? "Seri no (virgülle)" : "Lot no"} /><SeriBulField productId={r.productId ?? undefined} warehouseId={projWh?.id} /></span> : null}
                        <Submit className="sm">İade et</Submit>
                      </KeepForm>
                    </details>
                  ) : null}</td>
                </tr>
              ))}
            </Table>
            {manage && pStock.some((r) => r.qty > 0) && p.status !== "IPTAL" ? (
              <KeepForm action={consumeProjectStock} style={{ marginTop: 10 }}>
                <input type="hidden" name="projectId" value={p.id} />
                <Submit className="sm" confirm={`Projede bekleyen ${pStock.length} ürün kullanıldı sayılsın mı? Her biri ortalama maliyetle maliyete yazılır (toplam ${tl(stockValue)}).`}>Kalanın hepsini projede kullanıldı say</Submit>
                {!open ? <span className="small muted"> Proje kapandı; bekleyeni kullanıldı sayın ya da depoya iade edin.</span> : null}
              </KeepForm>
            ) : null}
          </div>
        ) : null}
      </Card>

      <Card title="Satış" id="satis" right={can(me, "invoice.draft", "invoice.issue") && p.status !== "IPTAL" ? <Link className="btn sm" href={`/fatura/yeni?proje=${p.id}`}>Satış faturası kes</Link> : null}>
        {saleItems.length ? (
          <Table head={itemHead} foot={<tr><th colSpan={5} className="r">Toplam satış</th><th className="r">{tl(saleIncome)}{saleCost ? <div className="small muted">maliyet {tl(saleCost)}</div> : null}</th><th colSpan={2} /></tr>}>
            {saleItems.map((i) => ItemRow({ i }))}
          </Table>
        ) : <p className="small muted">Henüz satılan ürün yok.</p>}
        {manage && open ? (
          <div style={{ marginTop: 12 }} id="satis-ekle">
            <KeepForm action={setTargetMargin} className="inline" style={{ marginBottom: 8 }}>
              <input type="hidden" name="projectId" value={p.id} />
              <label className="f">Hedef kâr oranı (maliyetin üstüne %)<NumInput kind="pct" name="targetMargin" min="0" max="1000" defaultValue={margin ?? ""} /></label>
              <Submit className="sm">Kaydet</Submit>
            </KeepForm>
            <KeepForm key={`sale-${preProduct ?? ""}-${prePrice ?? ""}`} action={addProjectItem} className="form-grid">
              <input type="hidden" name="projectId" value={p.id} />
              <input type="hidden" name="kind" value="PRODUCT_SALE" />
              <ProjectSaleFields key={`${preProduct ?? ""}-${prePrice ?? ""}`} products={saleProducts} margin={margin} warehouses={otherWhs.map((w) => ({ id: w.id, name: w.name }))} projectWh={projWh?.id ?? null} preProduct={preProduct} prePrice={prePrice} />
              <label className="f">Tarih<input type="date" name="date" defaultValue={today} /></label>
              <label className="f">Not<input name="note" /></label>
              <div className="wide"><Submit>{ITEM_KIND.PRODUCT_SALE.add}</Submit></div>
            </KeepForm>
          </div>
        ) : closedNote}
        <div id="uretim" style={{ marginTop: 16 }}>
          <div className="row-between">
            <h3 style={{ margin: "0 0 4px" }}>Birkaç malzemeden ürün (üretim)</h3>
            {can(me, "stock.manage") && open ? <span className="actions"><Link className="btn sm" href={`/stok/uretim/yeni?proje=${p.id}`}>Projede üret</Link><Link className="btn sm" href="/stok/uretim/receteler">Reçeteler</Link></span> : null}
          </div>
          <p className="small muted">Ürünün reçetesini açın, sonra burada üretin. Malzemeler depodan çıkar, ürün projede bekler; maliyeti malzemelerin toplamıdır. Faturaya yalnız ürün yazılır, satılınca bu maliyet sayılır.</p>
          {p.productions.length ? (
            <Table head={["Fiş", "Tarih", "Üretilen ürün", "Net miktar", "Toplam maliyet", "Birim maliyet", margin != null ? `Önerilen birim fiyat (%${margin} kâr)` : "Önerilen fiyat", ""]}
              foot={activeProds.length > 1 ? <tr><th colSpan={4} className="r">Toplam</th><th className="r">{tl(activeProds.reduce((a, x) => a + n(x.totalCost), 0))}</th><th colSpan={3} /></tr> : undefined}>
              {p.productions.map((x) => {
                const sg = suggest(n(x.unitCost), x.product.vatRate);
                const inPw = x.warehouseId === pw?.id;
                return (
                  <tr key={x.id}>
                    <td><Link href={`/stok/uretim/${x.id}`}>{x.docNo}</Link>{x.cancelledAt ? <div><span className="badge b-CANCELLED">İptal</span></div> : null}{!inPw ? <div className="small muted">projede beklemiyor</div> : null}</td>
                    <td className="small">{fmtDate(x.date)}</td>
                    <td>{x.product.name}<div className="small muted">{x.recipe.code}</div></td>
                    <td className="r">{qty(x.netQty)} {x.product.unit?.name ?? ""}</td>
                    <td className="r">{tl(x.totalCost)}</td>
                    <td className="r">{tl(x.unitCost)}</td>
                    <td className="r">{x.cancelledAt ? "—" : sg ? <>{tl(sg.net)} <span className="small muted">KDV hariç</span><div><b>{tl(sg.gross)}</b> <span className="small muted">KDV dahil (%{x.product.vatRate})</span></div></> : <span className="small muted">kâr oranı yok</span>}</td>
                    <td>{manage && open && !x.cancelledAt && inPw ? <Link className="btn sm" href={`/projeler/${p.id}?ekle=PRODUCT_SALE&urun=${x.product.id}${sg ? `&fiyat=${sg.gross.toFixed(2)}` : ""}#satis-ekle`}>Satılan ürün olarak ekle</Link> : null}</td>
                  </tr>
                );
              })}
            </Table>
          ) : <p className="small muted">Bu projede üretim yok.</p>}
        </div>
      </Card>

      <Card title="Tahsilat" id="tahsilat" right={advance || p.collections.some((c) => c.type === "AVANS") ? <span className="small">Mahsup edilmemiş avans: <b>{tl(advance)}</b></span> : null}>
        {p.collections.length ? (
          <Table head={["Tarih", "Tür", "Nereye girdi", "Not", "Tutar", ""]} foot={<tr><th colSpan={4} className="r">Toplam</th><th className="r">{tl(t.collected)}</th><th /></tr>}>
            {p.collections.map((c) => (
              <tr key={c.id}>
                <td className="small">{fmtDate(c.date)}</td><td>{COLLECTION_TYPE[c.type] ?? c.type}{c.progressBill ? <div className="small muted">{c.progressBill.billNo}</div> : null}</td><td>{srcName(c.cashboxId, c.bankAccountId)}</td><td>{c.note ?? ""}</td><td className="r">{tl(c.amount)}</td>
                <td>{del ? <KeepForm action={deleteProjectCollection}><input type="hidden" name="id" value={c.id} /><Submit className="sm danger" confirm="Tahsilat silinsin mi? Tutar kasadan / bankadan düşülür.">Sil</Submit></KeepForm> : null}</td>
              </tr>
            ))}
          </Table>
        ) : <p className="small muted">Tahsilat yok.</p>}
        {manage ? (
          <KeepForm action={addProjectCollection} className="form-grid" style={{ marginTop: 10 }}>
            <input type="hidden" name="projectId" value={p.id} />
            <label className="f">Tür<select name="type" defaultValue="DIGER">{Object.entries(COLLECTION_TYPE).filter(([k]) => k !== "HAKEDIS" || approved.length).map(([k, v]) => <option key={k} value={k}>{k === "DIGER" ? "Ödeme" : v}</option>)}</select></label>
            {approved.length ? <label className="f">Hakediş (hakediş tahsilatında)<select name="progressBillId" defaultValue=""><option value="">Seçilmedi</option>{approved.map((b) => <option key={b.id} value={b.id}>{b.billNo} · net {tl(billNet(b))}</option>)}</select></label> : null}
            <label className="f">Tutar (₺)<NumInput kind="money" name="amount" min="0.01" required /></label>
            <label className="f">Tarih<input type="date" name="date" defaultValue={today} /></label>
            <label className="f">Nereye girdi?<Sources /></label>
            <label className="f">Not<input name="note" /></label>
            <div className="wide"><Submit>Tahsilat ekle</Submit></div>
          </KeepForm>
        ) : null}
      </Card>

      <details className="card" id="hakedis" open={sp.ac === "hakedis" || undefined}>
        <summary><b>Proje hakedişleri</b> <span className="small muted">({p.progressBills.length}) · büyük işlerde parça parça fatura kesmek için</span></summary>
        <p className="small muted" style={{ marginTop: 8 }}>Hakediş cariye yazmaz; borç satılan ürünlerden doğar. Hakediş dönemin işini, avans mahsubunu ve teminatı belgeler.</p>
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
                    {manage && b.status === "TASLAK" ? <KeepForm action={setProgressBillStatus} className="inline"><input type="hidden" name="id" value={b.id} /><input type="hidden" name="status" value="ONAYLI" /><Submit className="sm">Onayla</Submit></KeepForm> : null}
                    {manage && b.status === "ONAYLI" && !b.invoiceId && can(me, "invoice.draft", "invoice.issue") ? <Link className="btn sm" href={`/fatura/yeni?proje=${p.id}&hakedis=${b.id}`}>Fatura kes</Link> : null}
                    {manage && b.status === "ONAYLI" && !got ? <KeepForm action={setProgressBillStatus} className="inline"><input type="hidden" name="id" value={b.id} /><input type="hidden" name="status" value="TASLAK" /><Submit className="sm" confirm="Hakediş taslağa alınsın mı?">Taslağa al</Submit></KeepForm> : null}
                    {manage && b.status !== "IPTAL" && !got ? <KeepForm action={setProgressBillStatus} className="inline"><input type="hidden" name="id" value={b.id} /><input type="hidden" name="status" value="IPTAL" /><Submit className="sm danger" confirm="Hakediş iptal edilsin mi?">İptal</Submit></KeepForm> : null}
                    {del && b.status !== "ONAYLI" && !got ? <KeepForm action={deleteProgressBill} className="inline"><input type="hidden" name="id" value={b.id} /><Submit className="sm danger" confirm="Hakediş silinsin mi?">Sil</Submit></KeepForm> : null}
                  </td>
                </tr>
              );
            })}
          </Table>
        ) : <p className="small muted">Hakediş yok.</p>}
        {manage && p.status !== "IPTAL" ? (
          <KeepForm action={createProgressBill} className="form-grid" style={{ marginTop: 10 }}>
            <input type="hidden" name="projectId" value={p.id} />
            <label className="f">Hakediş tarihi<input type="date" name="date" defaultValue={today} /></label>
            <label className="f">Dönem başı<input type="date" name="periodStart" /></label>
            <label className="f">Dönem sonu<input type="date" name="periodEnd" /></label>
            <label className="f">Yapılan iş (₺, KDV dahil)<NumInput kind="money" name="workAmount" min="0" placeholder={n(p.contractAmount) > 0 ? "Boşsa yüzdeden" : ""} /></label>
            <label className="f">Sözleşmenin yüzdesi<NumInput kind="pct" name="percent" min="0" max="100" placeholder={n(p.contractAmount) > 0 ? `Sözleşme ${tl(p.contractAmount)}` : "Sözleşme bedeli girilmemiş"} /></label>
            <label className="f">Avans mahsubu (₺)<NumInput kind="money" name="advanceDeduction" min="0" placeholder={advance ? `Avans bakiyesi ${tl(advance)}` : "0"} /></label>
            <label className="f">Teminat kesintisi (₺)<NumInput kind="money" name="retention" min="0" /></label>
            <label className="f">Diğer kesinti (₺)<NumInput kind="money" name="otherDeduction" min="0" /></label>
            <label className="f wide">Not<input name="note" placeholder="1. hakediş" /></label>
            <div className="wide"><Submit>Hakediş yaz</Submit></div>
          </KeepForm>
        ) : null}
      </details>

      <details className="card" id="bilgiler">
        <summary><b>Proje bilgileri</b> <span className="small muted">ad, kod, sorumlu, tarih, durum, detaylar</span></summary>
        <KeepForm action={updateProject} className="form-grid" style={{ marginTop: 10 }}>
          <input type="hidden" name="id" value={p.id} />
          <label className="f wide">Proje adı<input name="name" defaultValue={p.name} required disabled={!manage} /></label>
          <label className="f">Proje kodu<input name="code" defaultValue={p.code ?? ""} maxLength={30} disabled={!manage} /></label>
          <label className="f">Sorumlu<select name="managerId" defaultValue={p.managerId ?? ""} disabled={!manage}><option value="">Seçilmedi</option>{users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></label>
          <label className="f">Sözleşme bedeli (₺, KDV dahil)<NumInput kind="money" name="contractAmount" min="0" defaultValue={n(p.contractAmount) || ""} disabled={!manage} /></label>
          <label className="f">Başlangıç tarihi<input type="date" name="startDate" defaultValue={isoDate(p.startDate)} required disabled={!manage} /></label>
          <label className="f">Bitiş tarihi<input type="date" name="endDate" defaultValue={p.endDate ? isoDate(p.endDate) : ""} disabled={!manage} /></label>
          <label className="f">Durum<select name="status" defaultValue={p.status} disabled={!manage}>{Object.entries(PROJECT_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label className="f wide">Proje detayları<textarea name="description" rows={4} defaultValue={p.description ?? ""} disabled={!manage} /></label>
          {manage ? <div className="wide"><Submit>Kaydet</Submit></div> : null}
        </KeepForm>
        {del && !p.items.length && !p.collections.length && !p.progressBills.length ? (
          <KeepForm action={deleteProject} style={{ marginTop: 10 }}><input type="hidden" name="id" value={p.id} /><Submit className="danger" confirm="Proje silinsin mi?">Projeyi sil</Submit></KeepForm>
        ) : null}
      </details>

      <details className="card" id="belgeler">
        <summary><b>Bağlı belgeler</b> <span className="small muted">({docs.length}) teklif, sipariş, fatura, irsaliye, üretim{svcs.length ? ", servis" : ""}</span></summary>
        <div className="actions" style={{ margin: "10px 0" }}>
          {can(me, "quotes.manage") && open ? <Link className="btn sm" href={`/teklifler/yeni?${q}`}>Teklif</Link> : null}
          {can(me, "orders.manage") && open ? <Link className="btn sm" href={`/siparisler/yeni?${q}`}>Satış siparişi</Link> : null}
          {can(me, "waybills.manage") && p.items.some((i) => (i.kind === "PRODUCT_SALE" || i.kind === "PRODUCT_USE") && i.productId) ? <Link className="btn sm" href={`/irsaliye/yeni?proje=${p.id}`}>Sevk irsaliyesi</Link> : null}
        </div>
        {docs.length ? (
          <Table head={["Tür", "Belge", "Tarih", "Tutar", "Durum"]}>
            {docs.map((d, i) => <tr key={i}><td className="small">{d.kind}</td><td>{d.no}</td><td className="small">{d.date ? fmtDate(d.date) : "—"}</td><td className="r">{d.amount != null ? tl(d.amount) : ""}</td><td className="small">{d.status}</td></tr>)}
          </Table>
        ) : <p className="small muted">Projeye bağlı belge yok.</p>}
      </details>

      <Attachments type="Project" id={p.id} user={me} title="Proje dokümanları" />
    </>
  );
}
