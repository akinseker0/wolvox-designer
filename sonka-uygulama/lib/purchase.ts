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
export const PURCHASE_STOCK: Record<PurchaseType, 1 | -1 | 0> = { ALIS: 1, ALIS_IADE: -1, MASRAF: 0 };

export type PLine = import("./invoiceCalc").InvLine;
const num = (v: unknown) => (v == null ? 0 : Number(v.toString()));
const asP = (v: unknown): PLine[] => (Array.isArray(v) ? (v as PLine[]) : []);

/** lib/ledger.ts applyStock ile aynı yazım (o dosya server-only olduğu için demo buradan yazar). */
async function stockMove(tx: Tx, m: { productId: string; warehouseId: string; quantity: number; kind: StockMoveKind; refId: string; note: string; userId: string | null; unitCost?: number | null; date?: Date | null; docLineId?: string | null }) {
  if (!m.quantity) return;
  await tx.stockMovement.create({
    data: {
      productId: m.productId, warehouseId: m.warehouseId, owner: "FIRMA", ownerPartnerId: null, quantity: m.quantity, kind: m.kind, refType: "Invoice", refId: m.refId, note: m.note, userId: m.userId,
      ...(m.unitCost != null ? { unitCost: m.unitCost, amount: Math.round(Math.abs(m.quantity) * m.unitCost * 100) / 100 } : {}), date: m.date ?? null, docLineId: m.docLineId ?? null,
    },
  });
  const lvl = await tx.stockLevel.findFirst({ where: { productId: m.productId, warehouseId: m.warehouseId, owner: "FIRMA", ownerPartnerId: null } });
  if (lvl) await tx.stockLevel.update({ where: { id: lvl.id }, data: { quantity: num(lvl.quantity) + m.quantity } });
  else await tx.stockLevel.create({ data: { productId: m.productId, warehouseId: m.warehouseId, owner: "FIRMA", quantity: m.quantity } });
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
    // Hareket satırla eşleşir (Wolvox BLFHKODU); birim maliyet = satırın indirimli KDV hariç tutarı / miktarı
    const rows = await tx.invoiceLine.findMany({ where: { invoiceId: id, productId: { not: null } }, select: { id: true, productId: true, quantity: true, net: true, source: true }, orderBy: { lineNo: "asc" } });
    for (const r of rows.filter((x) => !isWaybillSource(x.source))) {
      const q = num(r.quantity);
      await stockMove(tx, { productId: r.productId!, warehouseId: inv.warehouseId, quantity: sign * q, kind: sign > 0 ? "IN" : "OUT", refId: id, note: `${PURCHASE_TYPES[t]} ${docNo} · ${lines.find((l) => l.productId === r.productId)?.name ?? ""}`, userId: o.userId,
        unitCost: q ? Math.round((num(r.net) / q) * 10000) / 10000 : 0, date: inv.issuedAt ?? new Date(), docLineId: r.id });
    }
  }
  // Wolvox "son alış fiyatı": alış faturasındaki indirimli KDV hariç birim fiyat ürün kartına yazılır (TL alışlı ürünlerde).
  // Satırların TL net tutarı (genel iskonto payı ve kur uygulanmış) InvoiceLine'dadır.
  if (t === "ALIS" && o.updatePrice) {
    const rows = await tx.invoiceLine.findMany({ where: { invoiceId: id, productId: { not: null } }, select: { productId: true, quantity: true, net: true } });
    for (const r of rows) {
      const q = num(r.quantity);
      if (!q) continue;
      await tx.product.updateMany({ where: { id: r.productId!, purchaseCurrency: "TRY" }, data: { purchasePrice: Math.round((num(r.net) / q) * 10000) / 10000 } });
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
  for (const m of moves) {
    const q = -num(m.quantity);
    if (Math.abs(q) > 0.0001) await stockMove(tx, { productId: m.productId, warehouseId: m.warehouseId, quantity: q, kind: q > 0 ? "IN" : "OUT", refId: id, note: `${PURCHASE_TYPES[inv.docType]} ${inv.docNo ?? ""} iptal · stok geri alındı`, userId: o.userId,
      unitCost: m.unitCost != null ? num(m.unitCost) : null, date: new Date(), docLineId: m.docLineId });
  }
  await syncCari(tx, "Invoice", id);
}

/** Aynı carinin aynı fatura numarasıyla iptal edilmemiş başka alış belgesi var mı (Wolvox'taki mükerrer fatura uyarısı). */
export async function duplicateSupplierNo(c: Client, customerId: string, supplierInvoiceNo: string, exceptId?: string | null) {
  return c.invoice.findFirst({ where: { customerId, supplierInvoiceNo, docType: { not: null }, status: { not: "CANCELLED" }, ...(exceptId ? { id: { not: exceptId } } : {}) }, select: { docNo: true } });
}
