import { db } from "./db";
import { n } from "./format";
import { applyStock, workWarehouseId } from "./ledger";
import { kullaniciPersonelKarti } from "./personelKarti";

/**
 * Bir kerelik veri düzeltmeleri. Sunucu açılınca çalışır; her biri Setting tablosuna anahtar yazar, bir daha çalışmaz.
 * Yalnız veri ekler/işaretler (hareket ekler, depoyu pasif yapar), hiçbir şeyi silmez.
 */
const ESKI_FATURALAR = "veri.eskiFaturaBekleyenler";

/**
 * "Faturası kesilmeyenler" listesi işin bitişinde PENDING işaretiyle doluyor (lib/finishWork.ts).
 * Bu kural gelmeden önce biten işler ve müşterili satışlar listede görünmüyordu; onları bir kez PENDING yapar.
 * Atlananlar: tutarı 0 olanlar, iptal edilen satışlar, kesilmiş (SENT) faturası olanlar ve fatura durumuna
 * daha önce elle dokunulanlar (iş geçmişinde "Fatura" olayı ya da satışta fatura durumu kaydı olan; ör. "Faturalanmayacak").
 */
export async function eskiFaturaBekleyenleri() {
  if (await db.setting.findUnique({ where: { key: ESKI_FATURALAR }, select: { key: true } })) return;
  const [isler, satislar] = await db.$transaction([
    db.$executeRaw`
      UPDATE \`WorkOrder\` w SET \`invoiceStatus\` = 'PENDING'
      WHERE w.\`invoiceStatus\` = 'NONE' AND w.status IN ('DONE', 'COMPLETED') AND w.\`totalAmount\` > 0
        AND NOT EXISTS (SELECT 1 FROM \`WorkOrderEvent\` e WHERE e.\`workOrderId\` = w.id AND e.type = 'Fatura')
        AND NOT EXISTS (SELECT 1 FROM \`Invoice\` i WHERE i.status = 'SENT' AND JSON_CONTAINS(i.\`workOrderIds\`, JSON_QUOTE(w.id)))`,
    db.$executeRaw`
      UPDATE \`Sale\` s SET \`invoiceStatus\` = 'PENDING'
      WHERE s.\`invoiceStatus\` = 'NONE' AND s.\`customerId\` IS NOT NULL AND s.total > 0 AND s.\`cancelledAt\` IS NULL
        AND NOT EXISTS (SELECT 1 FROM \`AuditLog\` a WHERE a.\`entityType\` = 'Sale' AND a.\`entityId\` = s.id AND a.\`entityLabel\` LIKE '%fatura%')
        AND NOT EXISTS (SELECT 1 FROM \`Invoice\` i WHERE i.status = 'SENT' AND i.\`saleId\` = s.id)`,
  ]);
  await db.setting.create({ data: { key: ESKI_FATURALAR, value: { tarih: new Date().toISOString(), is: isler, satis: satislar } } });
  if (isler || satislar) console.log(`[veri] Eski biten ${isler} servis ve ${satislar} satış "Faturası kesilmeyenler" listesine alındı.`);
}

const KISISEL_DEPO = "veri.kisiselDepoKaldir";

/**
 * [MÜŞTERİ 2026-12-17] Teknisyenlere / çalışanlara ait (araç) depolar kaldırıldı; yalnız depolar ve proje depoları var.
 * Her kişisel depodaki stok, o kişinin şubesinin deposuna (yoksa merkez depoya) transfer hareketiyle taşınır
 * (firma ve partner malı ayrı ayrı; seri / lot numaralarının bakiyesi de), depoya bağlı ayırmalar o depoya geçer
 * ve kişisel depo pasif yapılır. Hareket geçmişi silinmez; eski hareketler eski depo adıyla görünür.
 * İşlerdeki eski kalemler değişirse fark işin deposuna işlenir (lib/wo.ts syncItemStock).
 */
export async function kisiselDepolariKaldir() {
  if (await db.setting.findUnique({ where: { key: KISISEL_DEPO }, select: { key: true } })) return;
  const vans = await db.warehouse.findMany({ where: { type: "ARAC", isActive: true }, select: { id: true, name: true, vanOwnerId: true } });
  const ozet: { depo: string; hedef: string; satir: number }[] = [];
  for (const w of vans) {
    const r = await db.$transaction(async (tx) => {
      const target = await workWarehouseId(tx, w.vanOwnerId);
      if (!target || target === w.id) return null;
      const hedef = (await tx.warehouse.findUnique({ where: { id: target }, select: { name: true } }))?.name ?? "Merkez depo";
      const note = `Kişisel depo kaldırıldı: ${w.name} → ${hedef}`;
      const levels = await tx.stockLevel.findMany({ where: { warehouseId: w.id, NOT: { quantity: 0 } } });
      for (const l of levels) {
        const q = n(l.quantity);
        await applyStock(tx, { productId: l.productId, warehouseId: w.id, quantity: -q, kind: "TRANSFER", owner: l.owner, ownerPartnerId: l.ownerPartnerId, note });
        await applyStock(tx, { productId: l.productId, warehouseId: target, quantity: q, kind: "TRANSFER", owner: l.owner, ownerPartnerId: l.ownerPartnerId, note });
      }
      const ser = await tx.stockSerialMove.groupBy({ by: ["serialId"], where: { warehouseId: w.id }, _sum: { quantity: true } });
      for (const s of ser) {
        const q = n(s._sum.quantity);
        if (Math.abs(q) < 1e-9) continue;
        await tx.stockSerialMove.create({ data: { serialId: s.serialId, warehouseId: w.id, quantity: -q } });
        await tx.stockSerialMove.create({ data: { serialId: s.serialId, warehouseId: target, quantity: q } });
      }
      await tx.stockReservation.updateMany({ where: { warehouseId: w.id }, data: { warehouseId: target } });
      await tx.warehouse.update({ where: { id: w.id }, data: { isActive: false } });
      return { depo: w.name, hedef, satir: levels.length };
    });
    if (r) ozet.push(r);
  }
  await db.setting.create({ data: { key: KISISEL_DEPO, value: { tarih: new Date().toISOString(), depolar: ozet } } });
  for (const o of ozet) console.log(`[veri] Kişisel depo kaldırıldı: ${o.depo} → ${o.hedef} (${o.satir} stok satırı taşındı)`);
}

const PERSONEL_KARTI = "veri.girisPersonelKarti";

/** [MÜŞTERİ 2026-12-18] Var olan giriş hesaplarına (yönetici ve partner hariç) bir kez bağlı personel kartı açar. Kartı olan hesaba dokunmaz. */
export async function girisHesaplarinaPersonelKarti() {
  if (await db.setting.findUnique({ where: { key: PERSONEL_KARTI }, select: { key: true } })) return;
  const users = await db.user.findMany({ select: { id: true, name: true }, orderBy: { createdAt: "asc" } });
  const ozet: { ad: string; sonuc: string }[] = [];
  for (const u of users) {
    const r = await kullaniciPersonelKarti(u.id);
    if (r === "acildi" || r === "baglandi") ozet.push({ ad: u.name, sonuc: r });
  }
  await db.setting.create({ data: { key: PERSONEL_KARTI, value: { tarih: new Date().toISOString(), kartlar: ozet } } });
  for (const o of ozet) console.log(`[veri] ${o.ad}: personel kartı ${o.sonuc === "acildi" ? "açıldı" : "girişe bağlandı"}`);
}

export async function veriDuzelt() {
  try {
    await eskiFaturaBekleyenleri();
  } catch (e) {
    console.error("[veri] Bir kerelik düzeltme yapılamadı:", e instanceof Error ? e.message : e);
  }
  try {
    await kisiselDepolariKaldir();
  } catch (e) {
    console.error("[veri] Bir kerelik düzeltme yapılamadı:", e instanceof Error ? e.message : e);
  }
  try {
    await girisHesaplarinaPersonelKarti();
  } catch (e) {
    console.error("[veri] Bir kerelik düzeltme yapılamadı:", e instanceof Error ? e.message : e);
  }
}
