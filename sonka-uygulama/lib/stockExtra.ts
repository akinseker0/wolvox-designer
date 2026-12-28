// Stok kartı türleri, depo amaçları, seri / lot, ayrılan (rezerve) stok yardımcıları. "server-only" yok: action'lar ve sayfalar kullanır.
import { FEATURES } from "./features";
import type { Prisma, PrismaClient } from "@prisma/client";
import { UserError } from "./action";

type Client = Prisma.TransactionClient | PrismaClient;

// [WOLVOX] STOK kart türü. Hizmet kartı ayrı (Service).
export const PRODUCT_KIND: Record<string, string> = { TICARI: "Ticari mal", HAMMADDE: "Hammadde", YARI_MAMUL: "Yarı mamul", MAMUL: "Mamul", YEDEK_PARCA: "Yedek parça" };
export const WH_PURPOSE: Record<string, string> = { GENEL: "Genel", HAMMADDE: "Hammadde deposu", MAMUL: "Mamul deposu", YEDEK_PARCA: "Yedek parça deposu", HURDA: "Hurda / fire deposu" };
/** Kart türüne göre varsayılan depo amacı (ticari mal ve yarı mamul GENEL / MAMUL'e düşer) */
export const KIND_PURPOSE: Record<string, string> = { HAMMADDE: "HAMMADDE", YARI_MAMUL: "HAMMADDE", MAMUL: "MAMUL", YEDEK_PARCA: "YEDEK_PARCA", TICARI: "GENEL" };
export const TRACK_MODE: Record<string, string> = { SERI: "Seri numarası", LOT: "Lot / parti numarası" };
export const SCRAP_REASON: Record<string, string> = { FIRE: "Fire", HURDA: "Hurda" };
export const RES_STATUS: Record<string, string> = { ACTIVE: "Ayrıldı", RELEASED: "İptal edildi", USED: "Kullanıldı" };

/** Virgül, noktalı virgül ya da satırla ayrılmış seri numaraları (tekrarı reddeder) */
export function parseCodes(raw: string): string[] {
  const list = raw.split(/[\n,;]+/).map((s) => s.trim()).filter(Boolean);
  const dup = list.find((c, i) => list.indexOf(c) !== i);
  if (dup) throw new UserError(`${dup} iki kez yazılmış`);
  if (list.some((c) => c.length > 100)) throw new UserError("Seri / lot numarası en çok 100 karakter olabilir");
  return list;
}

/** Bir ürünün seri / lot bakiyesi (depo bazında) */
export async function serialBalances(db: Client, productId: string, codes?: string[]) {
  const rows = await db.stockSerialMove.groupBy({
    by: ["serialId", "warehouseId"],
    where: { serial: { productId, ...(codes ? { code: { in: codes } } : {}) } },
    _sum: { quantity: true },
  });
  return rows.map((r) => ({ serialId: r.serialId, warehouseId: r.warehouseId, qty: Number(r._sum.quantity ?? 0) }));
}

/**
 * Elle stok hareketinde seri / lot kaydı. Seri: her numara 1 adet, miktar = numara sayısı. Lot: tek lot, miktar kadar.
 * from: çıkan depo (çıkış / transfer), to: giren depo (giriş / transfer).
 */
export async function moveSerials(
  tx: Client,
  o: { productId: string; trackMode: string; codes: string[]; qty: number; expiry?: Date | null; from?: { warehouseId: string; movementId: string | null }; to?: { warehouseId: string; movementId: string | null } },
) {
  if (!o.codes.length) throw new UserError(o.trackMode === "SERI" ? "Bu ürün seri numarasıyla izleniyor; seri numaralarını yazın" : "Bu ürün lot numarasıyla izleniyor; lot numarasını yazın");
  if (o.trackMode === "SERI" && o.codes.length !== o.qty) throw new UserError(`Miktar ${o.qty}, yazılan seri numarası ${o.codes.length}; ikisi aynı olmalı`);
  if (o.trackMode === "LOT" && o.codes.length !== 1) throw new UserError("Tek seferde tek lot numarası yazın");
  const per = o.trackMode === "SERI" ? 1 : o.qty;
  const bal = await serialBalances(tx, o.productId, o.codes);
  const existing = await tx.stockSerial.findMany({ where: { productId: o.productId, code: { in: o.codes } } });
  for (const code of o.codes) {
    let s = existing.find((e) => e.code === code);
    const total = s ? bal.filter((b) => b.serialId === s!.id).reduce((a, b) => a + b.qty, 0) : 0;
    if (o.from) {
      const here = s ? bal.find((b) => b.serialId === s!.id && b.warehouseId === o.from!.warehouseId)?.qty ?? 0 : 0;
      if (here + 1e-9 < per) throw new UserError(o.trackMode === "SERI" ? `${code} seri numarası bu depoda yok` : `${code} lotunda bu depoda ${here} var`);
    } else if (o.trackMode === "SERI" && total > 0) throw new UserError(`${code} seri numarası zaten stokta`);
    if (!s) s = await tx.stockSerial.create({ data: { productId: o.productId, code, kind: o.trackMode, expiry: o.expiry ?? null } });
    else if (o.expiry && !s.expiry) await tx.stockSerial.update({ where: { id: s.id }, data: { expiry: o.expiry } });
    if (o.from) await tx.stockSerialMove.create({ data: { serialId: s.id, warehouseId: o.from.warehouseId, movementId: o.from.movementId, quantity: -per } });
    if (o.to) await tx.stockSerialMove.create({ data: { serialId: s.id, warehouseId: o.to.warehouseId, movementId: o.to.movementId, quantity: per } });
  }
}

/** Ürün başına aktif ayrılan miktar (süresi geçmiş ayırmalar sayılmaz) */
export async function reservedMap(db: Client, productIds?: string[], warehouseId?: string) {
  // [MÜŞTERİ 2026-12-25] Ayrılan stok kalktı: eski ayırmalar hiçbir hesaptan düşülmez
  if (!FEATURES.rezervasyon) return new Map<string, number>();
  const rows = await db.stockReservation.groupBy({
    by: ["productId"],
    where: {
      status: "ACTIVE", ...(productIds ? { productId: { in: productIds } } : {}),
      AND: [
        { OR: [{ validUntil: null }, { validUntil: { gte: new Date() } }] },
        ...(warehouseId ? [{ OR: [{ warehouseId }, { warehouseId: null }] }] : []),
      ],
    },
    _sum: { quantity: true },
  });
  return new Map(rows.map((r) => [r.productId, Number(r._sum.quantity ?? 0)]));
}

/** Kartın ikinci birimiyle yazılan miktarı ana birime çevirir */
export function toBaseQty(q: number, unit: string, p: { unit2Factor: unknown }) {
  if (unit !== "2") return q;
  const f = Number(p.unit2Factor ?? 0);
  if (!(f > 0)) throw new UserError("Kartta ikinci birim çarpanı yok");
  return Math.round(q * f * 1000) / 1000;
}

/** [MÜŞTERİ 2026-12-28] İade satırlarında, daha önce stoktan hiç çıkmamış (satılmamış) seri / lot numaraları. İade reddedilmez,
 *  yalnız uyarılır: Wolvox döneminde satılmış cihazın Sonka'da çıkış hareketi yoktur. Dönen metin: "Ürün adı: NO1, NO2". */
export async function unsoldReturnCodes(c: Client, lines: { productId?: string | null; name: string; serials?: string | null; source?: string | null }[]): Promise<string[]> {
  const ls = lines.filter((l) => l.productId && (l.serials ?? "").trim() && !(l.source ?? "").startsWith("WB:"));
  const out: string[] = [];
  for (const l of ls) {
    const codes = parseCodes(l.serials ?? "");
    if (!codes.length) continue;
    const sold = await c.stockSerial.findMany({ where: { productId: l.productId!, code: { in: codes }, moves: { some: { quantity: { lt: 0 } } } }, select: { code: true } });
    let bad = codes.filter((x) => !sold.some((s) => s.code === x));
    if (bad.length) { // şu an stokta olan numara zaten reddedilir; uyarıya girmez
      const inStock = await c.stockSerial.findMany({ where: { productId: l.productId!, code: { in: bad } }, select: { code: true, moves: { select: { quantity: true } } } });
      bad = bad.filter((x) => !inStock.some((s) => s.code === x && s.moves.reduce((a, m) => a + Number(m.quantity), 0) > 0));
    }
    if (bad.length) out.push(`${l.name}: ${bad.join(", ")}`);
  }
  return out;
}
