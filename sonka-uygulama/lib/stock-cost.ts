// Stok maliyeti (Wolvox: STOKHR fiyat ve tutar alanları, stok maliyet raporları). "server-only" yok: prisma/demo-veri.ts de kullanır.
//
// Ağırlıklı ortalama maliyet = maliyetli hareketlerin Σ(miktar × birim maliyet) / Σ miktar.
// Maliyetli hareket: firma malı, birim maliyeti yazılmış, transfer olmayan hareket (alış girişi, alış iadesi çıkışı, maliyet girilen elle giriş, bunların iptali).
// Satış / servis çıkışlarında birim maliyet yok, ortalamayı değiştirmez. Wolvox'un maliyet yöntemi (ortalama / FIFO) programın içinde,
// sorgularda yok; burada ağırlıklı ortalama kullanıldı (doğrulanmadı).
import { Prisma, type PrismaClient } from "@prisma/client";

type Client = Prisma.TransactionClient | PrismaClient;
export type Cost = { qty: number; amount: number; avg: number | null };

/** Ürün başına ağırlıklı ortalama maliyet; until verilirse o güne kadarki hareketler (belge tarihi, yoksa kayıt anı). */
export async function averageCosts(db: Client, o: { productIds?: string[]; until?: Date | null } = {}) {
  const rows = await db.$queryRaw<{ productId: string; qty: Prisma.Decimal; amount: Prisma.Decimal }[]>`
    SELECT \`productId\`, sum(\`quantity\`) AS qty, sum(\`quantity\` * \`unitCost\`) AS amount
    FROM \`StockMovement\`
    WHERE \`unitCost\` IS NOT NULL AND \`kind\` <> 'TRANSFER' AND \`owner\` = 'FIRMA'
      ${o.productIds ? Prisma.sql`AND \`productId\` IN (${Prisma.join(o.productIds.length ? o.productIds : [""])})` : Prisma.empty}
      ${o.until ? Prisma.sql`AND coalesce(\`date\`, \`createdAt\`) <= ${o.until}` : Prisma.empty}
    GROUP BY \`productId\``;
  const out = new Map<string, Cost>();
  for (const r of rows) {
    const qty = Number(r.qty), amount = Math.round(Number(r.amount) * 100) / 100;
    out.set(r.productId, { qty, amount, avg: qty > 0.0001 ? Math.round((amount / qty) * 10000) / 10000 : null });
  }
  return out;
}

/** Birim maliyeti boş kalan alış / alış iade hareketlerini fatura satırından doldurur (demo; canlıda SQL adımı 0013 aynısını yapar). */
export async function backfillPurchaseCosts(db: PrismaClient) {
  const moves = await db.stockMovement.findMany({ where: { refType: "Invoice", unitCost: null }, select: { id: true, refId: true, productId: true, quantity: true } });
  if (!moves.length) return 0;
  const invs = await db.invoice.findMany({ where: { id: { in: [...new Set(moves.map((m) => m.refId!))] }, docType: { in: ["ALIS", "ALIS_IADE"] } }, select: { id: true, issuedAt: true, createdAt: true, items: { where: { quantity: { gt: 0 } }, orderBy: { lineNo: "asc" }, select: { id: true, productId: true, quantity: true, net: true } } } });
  const map = new Map(invs.map((i) => [i.id, i]));
  let n = 0;
  for (const m of moves) {
    const inv = map.get(m.refId!);
    const l = inv?.items.find((x) => x.productId === m.productId);
    if (!inv || !l) continue;
    const unitCost = Math.round((Number(l.net) / Number(l.quantity)) * 10000) / 10000;
    await db.stockMovement.update({ where: { id: m.id }, data: { unitCost, amount: Math.round(Math.abs(Number(m.quantity)) * unitCost * 100) / 100, date: inv.issuedAt ?? inv.createdAt, docLineId: l.id } });
    n++;
  }
  return n;
}
