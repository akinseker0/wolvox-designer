// [MÜŞTERİ 9b] İrsaliye: tanımlar ve faturaya bağlantının çekirdeği. "server-only" yok: lib/purchase.ts (demo-veri de kullanır) çağırır.
// İrsaliyeden kesilen fatura satırının kaynağı "WB:<irsaliyeSatırıId>". Stok irsaliyede hareket ettiği için faturada tekrar hareket etmez.
import type { Prisma } from "@prisma/client";
import type { DocType } from "./doc-counter";

type Tx = Prisma.TransactionClient;

export const WAYBILL_TYPE: Record<string, string> = {
  SATIS: "Satış irsaliyesi", ALIS: "Alış irsaliyesi", SATIS_IADE: "Satış iade irsaliyesi", ALIS_IADE: "Alış iade irsaliyesi", TRANSFER: "Depolar arası sevk",
};
export type WaybillType = "SATIS" | "ALIS" | "SATIS_IADE" | "ALIS_IADE" | "TRANSFER";
export const isWaybillType = (v: string | null | undefined): v is WaybillType => !!v && v in WAYBILL_TYPE;
export const WAYBILL_COUNTER: Record<WaybillType, DocType> = { SATIS: "SATIS_IRSALIYE", ALIS: "ALIS_IRSALIYE", SATIS_IADE: "IADE_IRSALIYE", ALIS_IADE: "IADE_IRSALIYE", TRANSFER: "SEVK_IRSALIYE" };
/** Stok yönü (warehouseId'de): satış ve alış iade çıkar, alış ve satış iade girer. Transfer iki bacak. */
export const WAYBILL_STOCK: Record<WaybillType, 1 | -1> = { SATIS: -1, ALIS_IADE: -1, ALIS: 1, SATIS_IADE: 1, TRANSFER: -1 };
export const WAYBILL_STATUS: Record<string, string> = { SEVK: "Sevk edildi", TESLIM: "Teslim edildi", IPTAL: "İptal" };
export const WAYBILL_BADGE: Record<string, string> = { SEVK: "b-ASSIGNED", TESLIM: "b-COMPLETED", IPTAL: "b-CANCELLED" };
export const DELIVERY_METHOD: Record<string, string> = { KENDI_ARAC: "Kendi aracımız", KARGO: "Kargo", NAKLIYECI: "Nakliyeci", MUSTERI: "Müşteri teslim aldı" };
/** Karşı taraf: satış / satış iade müşteri, alış / alış iade tedarikçi. */
export const partyLabel = (t: string) => (t === "ALIS" || t === "ALIS_IADE" ? "Tedarikçi" : "Müşteri");
/** Hangi faturaya dönüşür: satış tarafı /fatura/yeni, alış tarafı /fatura/alis/yeni. */
export const INVOICE_TARGET: Record<WaybillType, { side: "sales" | "purchase"; type: string } | null> = {
  SATIS: { side: "sales", type: "SATIS" }, SATIS_IADE: { side: "sales", type: "IADE" }, ALIS: { side: "purchase", type: "ALIS" }, ALIS_IADE: { side: "purchase", type: "ALIS_IADE" }, TRANSFER: null,
};

const num = (v: unknown) => (v == null ? 0 : Number(v.toString()));
const r3 = (v: number) => Math.round(v * 1000) / 1000;

/** Satırın faturalanmamış kalanı. Projeye bağlı satır faturalanmaz (proje kendi tahsilatıyla izlenir). */
export const wbLineLeft = (l: { quantity: unknown; invoicedQty: unknown; projectItemId?: string | null }) => (l.projectItemId ? 0 : Math.max(0, r3(num(l.quantity) - num(l.invoicedQty))));

/** Faturalanma durumu: NONE (hiç), PART (kısmi), FULL (tamamı), NA (faturalanmaz). */
export function waybillInvoiceState(w: { type: string; lines: { quantity: unknown; invoicedQty: unknown; projectItemId: string | null }[] }) {
  if (w.type === "TRANSFER") return "NA";
  const ls = w.lines.filter((l) => !l.projectItemId);
  if (!ls.length) return "NA";
  const inv = ls.reduce((a, l) => a + num(l.invoicedQty), 0);
  if (inv <= 0.0005) return "NONE";
  return ls.every((l) => wbLineLeft(l) <= 0.0005) ? "FULL" : "PART";
}
export const INVOICE_STATE: Record<string, string> = { NONE: "Faturalanmadı", PART: "Kısmi faturalandı", FULL: "Faturalandı", NA: "—" };

/** Fatura satırlarındaki irsaliye miktarları (irsaliye satırı id → miktar). */
export function waybillQtys(lines: { source?: string | null; quantity: unknown }[]) {
  const m = new Map<string, number>();
  for (const l of lines) {
    const s = l.source ?? "";
    if (s.startsWith("WB:")) m.set(s.slice(3), (m.get(s.slice(3)) ?? 0) + num(l.quantity));
  }
  return m;
}
export const isWaybillSource = (s: string | null | undefined) => (s ?? "").startsWith("WB:");

/** Faturanın irsaliye bağlantısını denetler: irsaliye iptal değil, türü faturaya uyuyor, cari ve para birimi aynı, miktar kalanı aşmıyor.
 *  Hata metni döner (yoksa null); çağıran kendi hata türüyle fırlatır. */
export async function checkWaybillLines(tx: Pick<Tx, "waybillLine">, lines: { source?: string | null; quantity: unknown }[], o: { customerId: string | null; currency: string; types: string[] }) {
  const m = waybillQtys(lines);
  if (!m.size) return null;
  if (!o.customerId) return "İrsaliyeden gelen satırlar için kayıtlı cari seçili olmalı";
  const ws = await tx.waybillLine.findMany({ where: { id: { in: [...m.keys()] } }, include: { waybill: { select: { docNo: true, type: true, customerId: true, cancelledAt: true, currency: true } } } });
  if (ws.length !== m.size) return "Faturadaki irsaliye satırı bulunamadı; satırı silip irsaliyeden yeniden aktarın";
  for (const l of ws) {
    if (l.waybill.cancelledAt) return `İrsaliye ${l.waybill.docNo} iptal edilmiş; satırlarını faturadan çıkarın`;
    if (!o.types.includes(l.waybill.type)) return `İrsaliye ${l.waybill.docNo} (${WAYBILL_TYPE[l.waybill.type] ?? l.waybill.type}) bu fatura türüne aktarılamaz`;
    if (l.waybill.customerId !== o.customerId) return `İrsaliye ${l.waybill.docNo} başka bir carinin`;
    if (l.waybill.currency !== o.currency) return `İrsaliye ${l.waybill.docNo} ${l.waybill.currency} cinsinden; faturayı da ${l.waybill.currency} kesin`;
    const q = m.get(l.id)!;
    const left = wbLineLeft(l);
    if (q > left + 0.0005) return `${l.name}: irsaliye ${l.waybill.docNo}'de faturalanacak ${left} kaldı, faturada ${q} yazıyor`;
  }
  return null;
}

/** Kesimde / işlemde +1, iptalde −1: irsaliye satırlarının faturalanan miktarı. Sipariş satırları da değişecekse
 *  değişen sipariş satırı miktarlarını döner (çağıran sipariş tarafını günceller). */
export async function applyWaybillInvoiceCore(tx: Tx, lines: { source?: string | null; quantity: unknown }[], sign: 1 | -1) {
  const m = waybillQtys(lines);
  const orderLines = new Map<string, number>();
  for (const [id, q] of m) {
    const l = await tx.waybillLine.findUnique({ where: { id } });
    if (!l) continue;
    await tx.waybillLine.update({ where: { id }, data: { invoicedQty: Math.max(0, r3(num(l.invoicedQty) + sign * q)) } });
    if (l.salesOrderLineId) orderLines.set(l.salesOrderLineId, (orderLines.get(l.salesOrderLineId) ?? 0) + q);
  }
  return orderLines;
}

/** Faturaya aktarılan irsaliyeler (VUK md. 230/5: faturada irsaliye no ve teslim tarihi). No: e-İrsaliye no varsa o, yoksa belge no;
 *  tarih: sevk tarihi, yoksa irsaliye tarihi. Fatura satırlarının "WB:" kaynağından bulunur. */
export async function despatchRefs(tx: Pick<Tx, "waybillLine">, lines: { source?: string | null }[]): Promise<{ id: string; date: Date }[]> {
  const ids = [...new Set(lines.map((l) => l.source ?? "").filter((s) => s.startsWith("WB:")).map((s) => s.slice(3)))];
  if (!ids.length) return [];
  const ws = await tx.waybillLine.findMany({ where: { id: { in: ids } }, select: { waybill: { select: { id: true, docNo: true, einvNo: true, date: true, shipDate: true } } } });
  const m = new Map<string, { id: string; date: Date }>();
  for (const { waybill: w } of ws) if (!m.has(w.id)) m.set(w.id, { id: w.einvNo || w.docNo, date: w.shipDate ?? w.date });
  return [...m.values()].sort((a, b) => +a.date - +b.date || a.id.localeCompare(b.id));
}
