// Numara tabanı: toplu silmede "Numaraları baştan başlat" seçilmezse son kullanılan numara
// Setting "seq.<alan>" içinde saklanır; yeni numara bu tabanın altına inmez.
import type { Prisma } from "@prisma/client";
import { db } from "./db";

type Client = Prisma.TransactionClient | typeof db;
export type SeqKey = "orderNo" | "saleNo" | "quoteNo" | "customerNo" | "contractNo";

export async function seqFloor(tx: Client, key: SeqKey): Promise<number> {
  const s = await tx.setting.findUnique({ where: { key: `seq.${key}` } });
  return typeof s?.value === "number" ? s.value : 0;
}

/** Düz sıra numarası (müşteri no, sözleşme no). */
export async function withFloor(tx: Client, key: SeqKey, next: number): Promise<number> {
  return Math.max(next, (await seqFloor(tx, key)) + 1);
}

/** YYYY + 4 hane numaralar: taban yalnız aynı yıldaysa dikkate alınır. */
export async function withYearFloor(tx: Client, key: SeqKey, next: number, year: number): Promise<number> {
  const f = await seqFloor(tx, key);
  return f >= year * 10000 && f < (year + 1) * 10000 ? Math.max(next, f + 1) : next;
}
