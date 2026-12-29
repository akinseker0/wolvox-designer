import { PrismaClient } from "@prisma/client";
import { foldWhere } from "./trSearch";

// [MYSQL] Aramalar Türkçe harf düzeninde zaten büyük / küçük harf duyarsız; i / I biçimleri lib/trSearch.ts ile eklenir.
// Sorgu eklentisi tipleri değiştirmez; istemci PrismaClient olarak kullanılmaya devam eder.
function make() {
  return new PrismaClient().$extends({
    query: {
      $allModels: {
        async $allOperations({ model, operation, args, query }) {
          const res = await query((args && typeof args === "object" ? foldWhere(args as object) : args) as typeof args);
          // [2026-12-29] kasadan nakit çıkışı: kasa eksiye düşerse işlem sonunda uyarılır (lib/negStock.ts)
          if (model === "CashMovement" && (operation === "create" || operation === "createMany")) await markCash(args);
          return res;
        },
      },
    },
  }) as unknown as PrismaClient;
}

async function markCash(args: unknown) {
  const raw = (args as { data?: unknown })?.data;
  const rows = (Array.isArray(raw) ? raw : [raw]) as { cashboxId?: string | null; amount?: unknown; method?: string }[];
  const ids = [...new Set(rows.filter((r) => r && r.cashboxId && r.method === "CASH" && Number(r.amount) < 0).map((r) => r.cashboxId!))];
  if (!ids.length) return;
  try { const { noteCashCheck } = await import("./negStock"); for (const id of ids) await noteCashCheck(id); } catch { /* istek dışı (betik) */ }
}

const g = globalThis as unknown as { prisma?: PrismaClient };
export const db = g.prisma ?? make();
if (process.env.NODE_ENV !== "production") g.prisma = db;
