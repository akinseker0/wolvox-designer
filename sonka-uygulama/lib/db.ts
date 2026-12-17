import { PrismaClient } from "@prisma/client";
import { foldWhere } from "./trSearch";

// Aramalar ("mode: insensitive") Türkçe harflerde de büyük / küçük harf duyarsız çalışsın (lib/trSearch.ts).
// Sorgu eklentisi tipleri değiştirmez; istemci PrismaClient olarak kullanılmaya devam eder.
function make() {
  return new PrismaClient().$extends({
    query: {
      $allModels: {
        async $allOperations({ args, query }) {
          return query((args && typeof args === "object" ? foldWhere(args as object) : args) as typeof args);
        },
      },
    },
  }) as unknown as PrismaClient;
}

const g = globalThis as unknown as { prisma?: PrismaClient };
export const db = g.prisma ?? make();
if (process.env.NODE_ENV !== "production") g.prisma = db;
