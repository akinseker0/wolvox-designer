import "server-only";
import type { Prisma } from "@prisma/client";
import { n } from "./format";

export const saleInclude = {
  customer: { select: { id: true, name: true, phone: true, customerNo: true } },
  seller: { select: { name: true } },
  lines: { include: { product: { select: { name: true, code: true } } }, orderBy: { id: "asc" } },
  payments: { where: { reversedAt: null, method: { not: "OPEN" } }, orderBy: { createdAt: "asc" }, include: { createdBy: { select: { name: true } } } },
} satisfies Prisma.SaleInclude;
export type FullSale = Prisma.SaleGetPayload<{ include: typeof saleInclude }>;

export const salePaidSum = (s: { payments: { amount: Prisma.Decimal }[] }) => Math.round(s.payments.reduce((a, p) => a + n(p.amount), 0) * 100) / 100;
export const saleRest = (s: { total: Prisma.Decimal; cancelledAt: Date | null; payments: { amount: Prisma.Decimal }[] }) => (s.cancelledAt ? 0 : Math.max(0, Math.round((n(s.total) - salePaidSum(s)) * 100) / 100));
export const lineName = (l: { name: string | null; product: { name: string } | null }) => l.product?.name ?? l.name ?? "—";
