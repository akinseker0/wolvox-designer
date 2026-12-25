import "server-only";
import { db } from "./db";
import { getSetting } from "./settings";
import { WH_PURPOSE } from "./stockExtra";
import { FEATURES } from "./features";

export const WH_TYPE: Record<string, string> = { MERKEZ: "Merkez", SUBE: "Şube", ARAC: "Personel", PARTNER: "Partner", PROJE: "Proje" };
export const MOVE_KIND: Record<string, string> = { IN: "Giriş", OUT: "Çıkış", TRANSFER: "Transfer", ADJUST: "Düzeltme", LOAN: "Ödünç" };
/** Hareket türü adı; fire / hurda çıkışı nedeniyle yazılır */
export const moveKindLabel = (m: { kind: string; reason?: string | null }) => (m.reason === "FIRE" ? "Fire" : m.reason === "HURDA" ? "Hurda" : MOVE_KIND[m.kind] ?? m.kind);

export async function stockRefs() {
  const [company, warehouses, partners] = await Promise.all([
    getSetting<string>("companyName", "Firma"),
    // Partner modülü kapalıyken partner depoları ve partner sahipliği seçeneklerde görünmez
    db.warehouse.findMany({ where: { isActive: true, ...(FEATURES.partner ? {} : { type: { not: "PARTNER" as const } }) }, orderBy: [{ type: "asc" }, { name: "asc" }], include: { vanOwner: { select: { name: true } }, partner: { select: { name: true } } } }),
    FEATURES.partner ? db.partner.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }) : Promise.resolve([] as { id: string; name: string }[]),
  ]);
  const ownerName = (owner: string, partnerId: string | null) => (owner === "FIRMA" ? `${company} malı` : `${partners.find((p) => p.id === partnerId)?.name ?? "Partner"} malı`);
  return { company, warehouses, partners, ownerName };
}

export type StockRefs = Awaited<ReturnType<typeof stockRefs>>;

export function WarehouseOptions({ refs }: { refs: StockRefs }) {
  return <>{refs.warehouses.map((w) => <option key={w.id} value={w.id}>{w.name} ({w.purpose && WH_PURPOSE[w.purpose] && w.purpose !== "GENEL" ? WH_PURPOSE[w.purpose] : WH_TYPE[w.type]})</option>)}</>;
}

export function OwnerOptions({ refs }: { refs: StockRefs }) {
  return (
    <>
      <option value="FIRMA">Kendi stoğumuz</option>
      {refs.partners.map((p) => <option key={p.id} value={`partner:${p.id}`}>{p.name} malı</option>)}
    </>
  );
}

/** Stok hareketinin kaynak kaydına bağlantı: servis kalemi, satış, proje kalemi, fatura. */
export async function moveSources(rows: { id: string; refType: string | null; refId: string | null }[]) {
  const ids = (t: string) => [...new Set(rows.filter((m) => m.refType === t && m.refId).map((m) => m.refId!))];
  const [items, sales, pItems, invs, prods, counts, projs, wbs] = await Promise.all([
    ids("WorkOrderItem").length ? db.workOrderItem.findMany({ where: { id: { in: ids("WorkOrderItem") } }, select: { id: true, workOrder: { select: { id: true, orderNo: true } } } }) : [],
    ids("Sale").length ? db.sale.findMany({ where: { id: { in: ids("Sale") } }, select: { id: true, saleNo: true } }) : [],
    ids("ProjectItem").length ? db.projectItem.findMany({ where: { id: { in: ids("ProjectItem") } }, select: { id: true, project: { select: { id: true, name: true } } } }) : [],
    ids("Invoice").length ? db.invoice.findMany({ where: { id: { in: ids("Invoice") } }, select: { id: true, invoiceNo: true, docNo: true, docType: true } }) : [],
    ids("Production").length ? db.production.findMany({ where: { id: { in: ids("Production") } }, select: { id: true, docNo: true } }) : [],
    ids("StockCount").length ? db.stockCount.findMany({ where: { id: { in: ids("StockCount") } }, select: { id: true, no: true } }) : [],
    ids("ProjectTransfer").length ? db.project.findMany({ where: { id: { in: ids("ProjectTransfer") } }, select: { id: true, name: true } }) : [],
    ids("Waybill").length ? db.waybill.findMany({ where: { id: { in: ids("Waybill") } }, select: { id: true, docNo: true } }) : [],
  ]);
  const map = new Map<string, { href: string; label: string }>();
  for (const i of items) map.set(`WorkOrderItem:${i.id}`, { href: `/is-emirleri/${i.workOrder.id}`, label: `Servis #${i.workOrder.orderNo}` });
  for (const s of sales) map.set(`Sale:${s.id}`, { href: `/satis/${s.id}`, label: `Satış #${s.saleNo}` });
  for (const p of pItems) map.set(`ProjectItem:${p.id}`, { href: `/projeler/${p.project.id}`, label: `Proje: ${p.project.name}` });
  for (const v of invs) map.set(`Invoice:${v.id}`, v.docType ? { href: `/fatura/alis/${v.id}`, label: `Alış ${v.docNo ?? ""}` } : { href: `/fatura/${v.id}`, label: `Fatura ${v.invoiceNo ?? "taslak"}` });
  for (const p of prods) map.set(`Production:${p.id}`, { href: `/stok/uretim/${p.id}`, label: `Üretim ${p.docNo}` });
  // [MÜŞTERİ 2026-12-25] sayım sayfası kalktı: eski sayım hareketi bağlantısız görünür
  for (const c of counts) map.set(`StockCount:${c.id}`, { href: FEATURES.sayim ? `/stok/sayim/${c.id}` : "", label: `Sayım ${c.no ?? ""}` });
  for (const p of projs) map.set(`ProjectTransfer:${p.id}`, { href: `/projeler/${p.id}`, label: `Proje: ${p.name}` });
  for (const w of wbs) map.set(`Waybill:${w.id}`, { href: `/irsaliye/${w.id}`, label: `İrsaliye ${w.docNo}` });
  return (m: { refType: string | null; refId: string | null }) => (m.refType && m.refId ? map.get(`${m.refType}:${m.refId}`) : undefined);
}
