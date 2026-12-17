import { db } from "./db";

/**
 * Bir kerelik veri düzeltmeleri. Sunucu açılınca çalışır; her biri Setting tablosuna anahtar yazar, bir daha çalışmaz.
 * Yalnız veri ekler/işaretler, hiçbir şeyi silmez.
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
      UPDATE "WorkOrder" w SET "invoiceStatus" = 'PENDING'
      WHERE w."invoiceStatus" = 'NONE' AND w.status IN ('DONE', 'COMPLETED') AND w."totalAmount" > 0
        AND NOT EXISTS (SELECT 1 FROM "WorkOrderEvent" e WHERE e."workOrderId" = w.id AND e.type = 'Fatura')
        AND NOT EXISTS (SELECT 1 FROM "Invoice" i WHERE i.status = 'SENT' AND w.id = ANY(i."workOrderIds"))`,
    db.$executeRaw`
      UPDATE "Sale" s SET "invoiceStatus" = 'PENDING'
      WHERE s."invoiceStatus" = 'NONE' AND s."customerId" IS NOT NULL AND s.total > 0 AND s."cancelledAt" IS NULL
        AND NOT EXISTS (SELECT 1 FROM "AuditLog" a WHERE a."entityType" = 'Sale' AND a."entityId" = s.id AND a."entityLabel" ILIKE '%fatura%')
        AND NOT EXISTS (SELECT 1 FROM "Invoice" i WHERE i.status = 'SENT' AND i."saleId" = s.id)`,
  ]);
  await db.setting.create({ data: { key: ESKI_FATURALAR, value: { tarih: new Date().toISOString(), is: isler, satis: satislar } } });
  if (isler || satislar) console.log(`[veri] Eski biten ${isler} iş ve ${satislar} satış "Faturası kesilmeyenler" listesine alındı.`);
}

export async function veriDuzelt() {
  try {
    await eskiFaturaBekleyenleri();
  } catch (e) {
    console.error("[veri] Bir kerelik düzeltme yapılamadı:", e instanceof Error ? e.message : e);
  }
}
