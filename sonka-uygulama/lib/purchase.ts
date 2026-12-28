// Alış, alış iade ve masraf faturası (Wolvox: FATURA tablosunda FATURA_DURUMU alış / alış iade / masraf,
// satırlar FATURAHR, stok STOKHR'a giriş / çıkış, cari CARIHR'a alacak / borç). "server-only" yok: prisma/demo-veri.ts de kullanır.
//
// Akış: taslak kaydedilir (stok ve cariye dokunmaz) → "İşle" ile belge no verilir, stok ve cari yazılır → "İptal" ile geri alınır.
// Kopyada e-Fatura gelen kutusundan otomatik alış yok; alış belgeleri elle girilir (Wolvox'taki gibi).
import type { Prisma, PrismaClient, StockMoveKind } from "@prisma/client";
import { takeDocNo, type DocType } from "./doc-counter";
import { writeInvoiceLines } from "./invoice-lines";
import { syncCari } from "./cari-core";
import { applyWaybillInvoiceCore, isWaybillSource } from "./waybill-core";
import { assertPOLines, applyPOInvoice } from "./purchaseOrder";

type Tx = Prisma.TransactionClient;
type Client = Tx | PrismaClient;

export const PURCHASE_TYPES = { ALIS: "Alış faturası", ALIS_IADE: "Alış iade faturası", MASRAF: "Masraf faturası" } as const;
export type PurchaseType = keyof typeof PURCHASE_TYPES;
export const isPurchaseType = (v: string | null | undefined): v is PurchaseType => !!v && v in PURCHASE_TYPES;
export const PURCHASE_STATUS: Record<string, string> = { DRAFT: "Taslak", SENT: "İşlendi", CANCELLED: "İptal" };
export const PURCHASE_COUNTER: Record<PurchaseType, DocType> = { ALIS: "ALIS_FATURASI", ALIS_IADE: "ALIS_IADE", MASRAF: "MASRAF_FATURASI" };
/** Stok yönü: alış depoya girer, alış iade depodan çıkar, masraf stoğa dokunmaz. */
/** Alış listesi süzgeci: liste sayfası ve Excel aynı koşulu kullanır. */
export function purchaseListWhere(sp: Record<string, string | undefined>, parseDate: (s: string) => Date | null): Prisma.InvoiceWhereInput {
  const tur = isPurchaseType(sp.tur) ? sp.tur : null;
  const durum = sp.durum && PURCHASE_STATUS[sp.durum] ? sp.durum : null;
  const term = (sp.q ?? "").trim();
  const from = parseDate(sp.bas ?? ""), toRaw = parseDate(sp.bit ?? "");
  return {
    docType: tur ?? { not: null },
    ...(durum ? { status: durum as never } : {}),
    ...(from || toRaw ? { issuedAt: { ...(from ? { gte: from } : {}), ...(toRaw ? { lt: new Date(+toRaw + 86400_000) } : {}) } } : {}),
    ...(term ? { OR: [{ buyerName: { contains: term } }, { docNo: { contains: term } }, { supplierInvoiceNo: { contains: term } }, { note: { contains: term } }] } : {}),
  };
}

export const PURCHASE_STOCK: Record<PurchaseType, 1 | -1 | 0> = { ALIS: 1, ALIS_IADE: -1, MASRAF: 0 };

export type PLine = import("./invoiceCalc").InvLine;
const num = (v: unknown) => (v == null ? 0 : Number(v.toString()));
const asP = (v: unknown): PLine[] => (Array.isArray(v) ? (v as PLine[]) : []);

/** lib/ledger.ts applyStock ile aynı yazım (o dosya server-only olduğu için demo buradan yazar). */
async function stockMove(tx: Tx, m: { productId: string; warehouseId: string; quantity: number; kind: StockMoveKind; refId: string; note: string; userId: string | null; unitCost?: number | null; date?: Date | null; docLineId?: string | null }) {
  if (!m.quantity) return null;
  const mv = await tx.stockMovement.create({
    data: {
      productId: m.productId, warehouseId: m.warehouseId, owner: "FIRMA", ownerPartnerId: null, quantity: m.quantity, kind: m.kind, refType: "Invoice", refId: m.refId, note: m.note, userId: m.userId,
      ...(m.unitCost != null ? { unitCost: m.unitCost, amount: Math.round(Math.abs(m.quantity) * m.unitCost * 100) / 100 } : {}), date: m.date ?? null, docLineId: m.docLineId ?? null,
    },
  });
  const lvl = await tx.stockLevel.findFirst({ where: { productId: m.productId, warehouseId: m.warehouseId, owner: "FIRMA", ownerPartnerId: null } });
  if (lvl) await tx.stockLevel.update({ where: { id: lvl.id }, data: { quantity: num(lvl.quantity) + m.quantity } });
  else await tx.stockLevel.create({ data: { productId: m.productId, warehouseId: m.warehouseId, owner: "FIRMA", quantity: m.quantity } });
  return mv.id;
}

/** [MÜŞTERİ 7c.8] Alışta seri / lot: lib/stockExtra.ts moveSerials ile aynı kural (o dosya server-only; demo da bu dosyayı kullanır).
 *  Alış girişinde numara depoya girer, alış iadesinde depodan çıkar. Seri: numara sayısı = miktar; lot: tek numara. */
async function purchaseSerials(tx: Tx, o: { productId: string; trackMode: string; raw: string; qty: number; warehouseId: string; movementId: string | null; dir: 1 | -1; name: string }) {
  const codes = o.raw.split(/[\n,;]+/).map((x) => x.trim()).filter(Boolean);
  const dup = codes.find((c, i) => codes.indexOf(c) !== i);
  if (dup) throw new Error(`${o.name}: ${dup} iki kez yazılmış`);
  if (!codes.length) throw new Error(`${o.name}: ${o.trackMode === "SERI" ? "seri numaralarını yazın" : "lot numarasını yazın"}`);
  if (o.trackMode === "SERI" && codes.length !== o.qty) throw new Error(`${o.name}: miktar ${o.qty}, yazılan seri numarası ${codes.length}; ikisi aynı olmalı`);
  if (o.trackMode === "LOT" && codes.length !== 1) throw new Error(`${o.name}: tek lot numarası yazın`);
  if (codes.some((c) => c.length > 100)) throw new Error(`${o.name}: seri / lot numarası en çok 100 karakter olabilir`);
  const per = o.trackMode === "SERI" ? 1 : o.qty;
  const existing = await tx.stockSerial.findMany({ where: { productId: o.productId, code: { in: codes } } });
  const bal = existing.length ? await tx.stockSerialMove.groupBy({ by: ["serialId", "warehouseId"], where: { serialId: { in: existing.map((e) => e.id) } }, _sum: { quantity: true } }) : [];
  for (const code of codes) {
    let s = existing.find((e) => e.code === code);
    const rows = s ? bal.filter((b) => b.serialId === s!.id) : [];
    if (o.dir < 0) {
      const here = num(rows.find((b) => b.warehouseId === o.warehouseId)?._sum.quantity ?? 0);
      if (here + 1e-9 < per) throw new Error(`${o.name}: ${code} ${o.trackMode === "SERI" ? "seri numarası bu depoda yok" : `lotunda bu depoda ${here} var`}`);
    } else if (o.trackMode === "SERI" && rows.reduce((a, b) => a + num(b._sum.quantity ?? 0), 0) > 0) throw new Error(`${o.name}: ${code} seri numarası zaten stokta`);
    if (!s) s = await tx.stockSerial.create({ data: { productId: o.productId, code, kind: o.trackMode } });
    await tx.stockSerialMove.create({ data: { serialId: s.id, warehouseId: o.warehouseId, movementId: o.movementId, quantity: o.dir * per } });
  }
}

/** Taslağı işler: belge no (Ayarlar > Belge numaraları), stok, ürün kartında alış fiyatı, cari. İşlenen belge no'yu döner. */
export async function postPurchaseCore(tx: Tx, id: string, o: { userId: string | null; updatePrice: boolean }) {
  const inv = await tx.invoice.findUnique({ where: { id } });
  if (!inv || inv.status !== "DRAFT" || !isPurchaseType(inv.docType)) throw new Error("Yalnız taslak alış belgesi işlenir");
  if (!inv.customerId) throw new Error("Cari seçilmemiş");
  const t = inv.docType;
  const lines = asP(inv.lines);
  const docNo = inv.docNo ?? (await takeDocNo(tx, PURCHASE_COUNTER[t], { counterId: inv.counterId, taken: async (no) => !!(await tx.invoice.findFirst({ where: { docNo: no }, select: { id: true } })) }));
  await tx.invoice.update({ where: { id }, data: { status: "SENT", docNo, issuedAt: inv.issuedAt ?? new Date() } });
  await writeInvoiceLines(tx, id, lines);
  const sign = PURCHASE_STOCK[t];
  // irsaliyeden gelen satırların stoğu irsaliyede girdi / çıktı (kaynak WB:)
  const stocked = lines.filter((l) => l.productId && !isWaybillSource(l.source));
  await applyWaybillInvoiceCore(tx, lines, 1);
  // [MÜŞTERİ 11b.2] satın alma siparişinden gelen satırlar siparişte "geldi" sayılır
  await assertPOLines(tx, lines, inv.customerId, inv.currency, t);
  await applyPOInvoice(tx, lines, 1);
  if (sign && stocked.length) {
    if (!inv.warehouseId) throw new Error("Stoklu ürün için depo seçin");
    // [MÜŞTERİ proje deposu] kapanmış projenin deposuna mal girilmez / çıkmaz
    const pw = await tx.warehouse.findUnique({ where: { id: inv.warehouseId }, select: { type: true, name: true, project: { select: { status: true } } } });
    if (pw?.type === "PROJE" && pw.project?.status !== "DEVAM") throw new Error(`${pw.name} kapanmış bir projenin deposu; taslakta başka depo seçin`);
    // Hareket satırla eşleşir (Wolvox BLFHKODU); birim maliyet = satırın indirimli KDV hariç tutarı / miktarı
    const rows = await tx.invoiceLine.findMany({ where: { invoiceId: id, productId: { not: null } }, select: { id: true, lineNo: true, productId: true, quantity: true, net: true, source: true }, orderBy: { lineNo: "asc" } });
    const modes = new Map((await tx.product.findMany({ where: { id: { in: rows.map((r) => r.productId!) } }, select: { id: true, trackMode: true } })).map((p) => [p.id, p.trackMode]));
    for (const r of rows.filter((x) => !isWaybillSource(x.source))) {
      const q = num(r.quantity);
      const line = lines[r.lineNo - 1];
      const mid = await stockMove(tx, { productId: r.productId!, warehouseId: inv.warehouseId, quantity: sign * q, kind: sign > 0 ? "IN" : "OUT", refId: id, note: `${PURCHASE_TYPES[t]} ${docNo} · ${lines.find((l) => l.productId === r.productId)?.name ?? ""}`, userId: o.userId,
        unitCost: q ? Math.round((num(r.net) / q) * 10000) / 10000 : 0, date: inv.issuedAt ?? new Date(), docLineId: r.id });
      const mode = modes.get(r.productId!);
      if (mode) await purchaseSerials(tx, { productId: r.productId!, trackMode: mode, raw: line?.serials ?? "", qty: q, warehouseId: inv.warehouseId, movementId: mid, dir: sign, name: line?.name ?? "" });
    }
  }
  // Wolvox "son alış fiyatı": alış faturasındaki indirimli KDV hariç birim fiyat ürün kartına yazılır (TL alışlı ürünlerde).
  // Satırların TL net tutarı (genel iskonto payı ve kur uygulanmış) InvoiceLine'dadır.
  if (t === "ALIS" && o.updatePrice) {
    const rows = await tx.invoiceLine.findMany({ where: { invoiceId: id, productId: { not: null } }, select: { productId: true, quantity: true, net: true } });
    for (const r of rows) {
      const q = num(r.quantity);
      if (!q) continue;
      const price = Math.round((num(r.net) / q) * 10000) / 10000;
      const cur = await tx.product.findUnique({ where: { id: r.productId! }, select: { purchasePrice: true, purchaseCurrency: true } });
      if (!cur || cur.purchaseCurrency !== "TRY") continue;
      await tx.product.update({ where: { id: r.productId! }, data: { purchasePrice: price } });
      // [MÜŞTERİ 2026-12-28] eski fiyat fiyat geçmişine yazılır; fatura iptal edilince buradan geri konur
      if (cur.purchasePrice == null || Math.abs(num(cur.purchasePrice) - price) > 0.00005)
        await tx.productPriceLog.create({ data: { productId: r.productId!, field: "PURCHASE", oldValue: cur.purchasePrice, newValue: price, currency: "TRY", userId: o.userId } });
    }
  }
  await syncCari(tx, "Invoice", id);
  return docNo;
}

/** İşlenmiş alış belgesini iptal eder: stok hareketleri ters kayıtla geri alınır, cari satırı silinir. */
export async function cancelPurchaseCore(tx: Tx, id: string, o: { userId: string | null }) {
  const inv = await tx.invoice.findUnique({ where: { id } });
  if (!inv || inv.status !== "SENT" || !isPurchaseType(inv.docType)) throw new Error("Yalnız işlenmiş alış belgesi iptal edilir");
  await tx.invoice.update({ where: { id }, data: { status: "CANCELLED", cancelledAt: new Date() } });
  await applyWaybillInvoiceCore(tx, asP(inv.lines), -1);
  await applyPOInvoice(tx, asP(inv.lines), -1);
  // Her hareket aynı birim maliyetle ters kaydedilir; böylece ortalama maliyet de iptalden önceki haline döner.
  const moves = await tx.stockMovement.findMany({ where: { refType: "Invoice", refId: id, owner: "FIRMA" }, orderBy: { createdAt: "asc" } });
  // [MÜŞTERİ 7c.8] alışla giren seri / lot sonradan çıkmışsa iptal durur; değilse numara hareketleri silinir
  const sm = moves.length ? await tx.stockSerialMove.findMany({ where: { movementId: { in: moves.map((m) => m.id) } }, include: { serial: { select: { code: true } } } }) : [];
  for (const x of sm.filter((y) => num(y.quantity) > 0)) {
    const here = await tx.stockSerialMove.aggregate({ where: { serialId: x.serialId, warehouseId: x.warehouseId }, _sum: { quantity: true } });
    if (num(here._sum.quantity ?? 0) + 1e-9 < num(x.quantity)) throw new Error(`${x.serial.code} numaralı mal bu belgeden sonra depodan çıkmış; önce o çıkışı geri alın`);
  }
  if (sm.length) await tx.stockSerialMove.deleteMany({ where: { id: { in: sm.map((x) => x.id) } } });
  for (const m of moves) {
    const q = -num(m.quantity);
    if (Math.abs(q) > 0.0001) await stockMove(tx, { productId: m.productId, warehouseId: m.warehouseId, quantity: q, kind: q > 0 ? "IN" : "OUT", refId: id, note: `${PURCHASE_TYPES[inv.docType]} ${inv.docNo ?? ""} iptal · stok geri alındı`, userId: o.userId,
      unitCost: m.unitCost != null ? num(m.unitCost) : null, date: new Date(), docLineId: m.docLineId });
  }
  if (inv.docType === "ALIS") await restorePurchasePrice(tx, id, o.userId);
  await syncCari(tx, "Invoice", id);
}

/** [MÜŞTERİ 2026-12-28] Alış faturası iptalinde ürünün son alış fiyatı eski hâline döner. Kartta hâlâ bu faturanın fiyatı
 *  duruyor ve bu fatura ürünün en son alış faturasıysa: kesilmiş bir önceki alış faturasının fiyatı yazılır; hiç kalmadıysa
 *  ilk alış faturasından önceki fiyat (fiyat geçmişinden; o da yoksa boş). Daha yeni bir alış faturası varsa fiyata dokunulmaz. */
async function restorePurchasePrice(tx: Tx, id: string, userId: string | null) {
  const me = await tx.invoice.findUnique({ where: { id }, select: { issuedAt: true, createdAt: true } });
  // kartın fiyatını en son işlenen alış faturası yazar; sıra belgenin açıldığı ana göre (belge tarihine göre değil)
  const at = (x: { issuedAt: Date | null; createdAt: Date }) => [+x.createdAt, +(x.issuedAt ?? x.createdAt)] as const;
  const mineAt = me ? at(me) : ([0, 0] as const);
  const unit = (l: { quantity: unknown; net: unknown }) => Math.round((num(l.net) / num(l.quantity)) * 10000) / 10000;
  const rows = await tx.invoiceLine.findMany({ where: { invoiceId: id, productId: { not: null }, quantity: { gt: 0 } }, select: { productId: true, quantity: true, net: true } });
  for (const pid of [...new Set(rows.map((r) => r.productId!))]) {
    const mine = rows.filter((r) => r.productId === pid).map(unit);
    const p = await tx.product.findUnique({ where: { id: pid }, select: { purchasePrice: true, purchaseCurrency: true } });
    if (!p || p.purchaseCurrency !== "TRY" || p.purchasePrice == null || !mine.some((m) => Math.abs(num(p.purchasePrice) - m) < 0.00005)) continue;
    const others = await tx.invoiceLine.findMany({ where: { productId: pid, invoiceId: { not: id }, quantity: { gt: 0 }, invoice: { docType: "ALIS" } },
      select: { quantity: true, net: true, invoice: { select: { status: true, issuedAt: true, createdAt: true } } } });
    const later = (x: { invoice: { issuedAt: Date | null; createdAt: Date } }) => { const a = at(x.invoice); return a[0] > mineAt[0] || (a[0] === mineAt[0] && a[1] > mineAt[1]); };
    const live = others.filter((x) => x.invoice.status === "SENT");
    if (live.some(later)) continue; // daha yeni bir alış faturası kartın fiyatını belirliyor
    let back: number | null;
    if (live.length) {
      const last = live.sort((a, b) => { const x = at(a.invoice), y = at(b.invoice); return y[0] - x[0] || y[1] - x[1]; })[0];
      back = unit(last);
    } else {
      // hiç geçerli alış faturası kalmadı: ilk alış faturasından önceki fiyat
      const first = Math.min(...[mineAt[0], ...others.map((x) => +x.invoice.createdAt)]);
      const log = await tx.productPriceLog.findFirst({ where: { productId: pid, field: "PURCHASE", createdAt: { gte: new Date(first) } }, orderBy: { createdAt: "asc" } });
      if (!log) continue;
      back = log.oldValue != null ? num(log.oldValue) : null;
    }
    if (back != null && Math.abs(back - num(p.purchasePrice)) < 0.00005) continue;
    await tx.product.update({ where: { id: pid }, data: { purchasePrice: back } });
    await tx.productPriceLog.create({ data: { productId: pid, field: "PURCHASE", oldValue: p.purchasePrice, newValue: back, currency: "TRY", userId } });
  }
}

/** Aynı carinin aynı fatura numarasıyla iptal edilmemiş başka alış belgesi var mı (Wolvox'taki mükerrer fatura uyarısı). */
export async function duplicateSupplierNo(c: Client, customerId: string, supplierInvoiceNo: string, exceptId?: string | null) {
  return c.invoice.findFirst({ where: { customerId, supplierInvoiceNo, docType: { not: null }, status: { not: "CANCELLED" }, ...(exceptId ? { id: { not: exceptId } } : {}) }, select: { docNo: true } });
}
