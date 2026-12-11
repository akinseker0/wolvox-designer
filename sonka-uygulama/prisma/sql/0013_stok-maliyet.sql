-- stok-maliyet (2026-12-11)
-- AlterTable
ALTER TABLE "StockMovement" ADD COLUMN     "amount" DECIMAL(14,2),
ADD COLUMN     "date" TIMESTAMP(3),
ADD COLUMN     "docLineId" TEXT,
ADD COLUMN     "unitCost" DECIMAL(14,4);

-- CreateIndex
CREATE INDEX "StockMovement_productId_createdAt_idx" ON "StockMovement"("productId", "createdAt");

-- Veri: işlenmiş alış / alış iade faturalarının stok hareketlerine birim maliyet, tutar, belge tarihi ve satır bağı.
-- Birim maliyet = satırın indirimli KDV hariç tutarı / miktarı (uygulamadaki hesapla aynı). Doldurulmuş satıra dokunmaz; iki kez çalışsa da aynı sonucu verir.
UPDATE "StockMovement" m
SET "unitCost" = s."unitCost",
    "amount" = round(abs(m."quantity") * s."unitCost", 2),
    "date" = s."d",
    "docLineId" = s."lineId"
FROM (
  SELECT m2."id" AS "mid", l."id" AS "lineId", round(l."net" / l."quantity", 4) AS "unitCost", coalesce(i."issuedAt", i."createdAt") AS "d"
  FROM "StockMovement" m2
  JOIN "Invoice" i ON i."id" = m2."refId" AND i."docType" IN ('ALIS', 'ALIS_IADE')
  JOIN LATERAL (
    SELECT x."id", x."net", x."quantity" FROM "InvoiceLine" x
    WHERE x."invoiceId" = i."id" AND x."productId" = m2."productId" AND x."quantity" > 0
    ORDER BY x."lineNo" LIMIT 1
  ) l ON true
  WHERE m2."refType" = 'Invoice' AND m2."unitCost" IS NULL
) s
WHERE m."id" = s."mid";
