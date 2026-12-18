// Cari kapama (açık / kapalı hareket), vade ve yaşlandırma.
//
// Wolvox'taki gibi kapama saklanmaz, her seferinde hesaplanır: carinin hareketleri tarih sırasıyla dolaşılır,
// borç satırları sonradan gelen alacak satırlarıyla (ve tersi) eskiden yeniye kapatılır (FIFO). Kapanmadan kalan
// tutar "açık"tır. Açık satırın vadesi: satırın vadesi, yoksa tarih + karttaki vade günü, o da yoksa tarih.
import type { Prisma, PrismaClient } from "@prisma/client";

type Tx = Prisma.TransactionClient | PrismaClient;
const num = (v: unknown) => (v == null ? 0 : Number(v.toString()));
const r2 = (x: number) => Math.round(x * 100) / 100;
const DAY = 86400_000;

export type MoveLite = { id: string; customerId: string; date: Date; dueDate: Date | null; debit: unknown; credit: unknown; kind: string; docNo: string | null; note: string | null };
/** open > 0: cari bize borçlu (alacağımız); open < 0: biz cariye borçluyuz. */
export type OpenItem = { id: string; customerId: string; date: Date; due: Date; open: number; amount: number; kind: string; docNo: string | null; note: string | null };

/** Bir carinin hareketlerinden her satırın kapanmamış tutarını hesaplar. Dönüş: id → açık tutar (işaretli).
 *  Aynı tarihli satırlar vadeye göre sıralanır (vadesiz satırın vadesi tarihidir): taksitli faturanın taksitleri
 *  aynı gün aynı anda yazılır, ödeme önce vadesi en yakın taksidi kapatmalı. */
export function fifo(rows: MoveLite[]): Map<string, number> {
  const due = (r: MoveLite) => +(r.dueDate ?? r.date);
  const sorted = [...rows].sort((a, b) => +a.date - +b.date || due(a) - due(b));
  const queue: { id: string; left: number }[] = []; // hepsi aynı işaretli
  for (const r of sorted) {
    let s = r2(num(r.debit) - num(r.credit));
    if (!s) continue;
    while (s && queue.length && Math.sign(queue[0].left) !== Math.sign(s)) {
      const q = queue[0];
      const take = Math.min(Math.abs(q.left), Math.abs(s));
      q.left = r2(q.left - Math.sign(q.left) * take);
      s = r2(s - Math.sign(s) * take);
      if (!q.left) queue.shift();
    }
    if (s) queue.push({ id: r.id, left: s });
  }
  return new Map(queue.map((q) => [q.id, q.left]));
}

/** Açık satırın vadesi: satırın vadesi; yoksa tarih + karttaki vade günü; yoksa tarih. */
export function effectiveDue(r: { date: Date; dueDate: Date | null }, dueDays?: number | null) {
  if (r.dueDate) return r.dueDate;
  return dueDays ? new Date(+r.date + dueDays * DAY) : r.date;
}

/** Açık kalemler (bütün cariler ya da verilenler). */
export async function openItems(tx: Tx, opts: { customerIds?: string[]; where?: Prisma.CustomerWhereInput } = {}): Promise<OpenItem[]> {
  const customers = await tx.customer.findMany({ where: { deletedAt: null, ...(opts.customerIds ? { id: { in: opts.customerIds } } : {}), ...(opts.where ?? {}) }, select: { id: true, dueDays: true } });
  const dueDays = new Map(customers.map((c) => [c.id, c.dueDays]));
  // Bütün cariler istenince uzun bir IN (...) listesi yerine ilişki süzgeci (on binlerce caride parametre sınırına takılmaz)
  const all = !opts.customerIds && !opts.where;
  const moves = await tx.accountMovement.findMany({
    where: all ? { customer: { deletedAt: null } } : { customerId: { in: customers.map((c) => c.id) } },
    select: { id: true, customerId: true, date: true, dueDate: true, debit: true, credit: true, kind: true, docNo: true, note: true },
    orderBy: [{ date: "asc" }, { createdAt: "asc" }],
  });
  const by = new Map<string, MoveLite[]>();
  for (const m of moves) { const a = by.get(m.customerId) ?? []; a.push(m); by.set(m.customerId, a); }
  const out: OpenItem[] = [];
  for (const [cid, rows] of by) {
    const open = fifo(rows);
    for (const r of rows) {
      const o = open.get(r.id);
      if (!o) continue;
      out.push({ id: r.id, customerId: cid, date: r.date, due: effectiveDue(r, dueDays.get(cid)), open: o, amount: r2(num(r.debit) - num(r.credit)), kind: r.kind, docNo: r.docNo, note: r.note });
    }
  }
  return out;
}

/** [DENETİM 2026-12-18] Zil ve takvim, her açılışta bütün carilerin açık kalemlerini yeniden hesaplıyordu (zil her 5 dakikada
 *  ve her kullanıcıda). Bütün carilerin açık kalemleri burada 60 saniye saklanır; bu iki ekran için bu kadar gecikme yeterli. */
let openAllCache: { at: number; p: Promise<OpenItem[]> } | null = null;
export function openItemsAllCached(tx: Tx, ttlMs = 60_000): Promise<OpenItem[]> {
  const now = Date.now();
  if (openAllCache && now - openAllCache.at < ttlMs) return openAllCache.p;
  const p = openItems(tx);
  openAllCache = { at: now, p };
  p.catch(() => { if (openAllCache?.p === p) openAllCache = null; });
  return p;
}

export const AGE_BUCKETS = [
  { key: "notdue", label: "Vadesi gelmemiş" },
  { key: "d30", label: "0-30 gün" },
  { key: "d60", label: "31-60 gün" },
  { key: "d90", label: "61-90 gün" },
  { key: "d180", label: "91-180 gün" },
  { key: "older", label: "180 günden eski" },
] as const;
export type AgeKey = (typeof AGE_BUCKETS)[number]["key"];

/** Vadesinden bu yana geçen gün (negatif: vadeye kalan gün). */
export const ageDays = (due: Date, now = new Date()) => Math.floor((+now - +due) / DAY);

export function bucketOf(days: number): AgeKey {
  if (days < 0) return "notdue";
  if (days <= 30) return "d30";
  if (days <= 60) return "d60";
  if (days <= 90) return "d90";
  if (days <= 180) return "d180";
  return "older";
}

export type AgingRow = { customerId: string; total: number } & Record<AgeKey, number>;

/** Yaşlandırma: cari başına dilim toplamları. side=alacak → bize borçlu cariler, borc → bizim borçlu olduklarımız. */
export function aging(items: OpenItem[], side: "alacak" | "borc", now = new Date()): AgingRow[] {
  const map = new Map<string, AgingRow>();
  for (const it of items) {
    if (side === "alacak" ? it.open <= 0 : it.open >= 0) continue;
    const v = Math.abs(it.open);
    const row = map.get(it.customerId) ?? { customerId: it.customerId, total: 0, notdue: 0, d30: 0, d60: 0, d90: 0, d180: 0, older: 0 };
    row[bucketOf(ageDays(it.due, now))] = r2(row[bucketOf(ageDays(it.due, now))] + v);
    row.total = r2(row.total + v);
    map.set(it.customerId, row);
  }
  return [...map.values()].sort((a, b) => b.total - a.total);
}

/** Mutabakat durumları: etiket ve rozet türü. */
export const REC_STATUS: Record<string, [string, string]> = {
  HAZIR: ["Hazırlandı", ""], GONDERILDI: ["Gönderildi", "info"], ONAYLANDI: ["Mutabık", "ok"], ITIRAZ: ["Mutabık değil", "bad"],
};
