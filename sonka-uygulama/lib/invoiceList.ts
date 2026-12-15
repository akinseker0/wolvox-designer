import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { isoDate } from "./format";
import { addDays } from "./finance";

export type InvListParams = { kind?: "EFATURA" | "EARSIV"; q?: string; durum?: string; tip?: string; bas?: string; bit?: string };

const day = (s?: string) => (s && /^\d{4}-\d{2}-\d{2}$/.test(s) ? new Date(`${s}T00:00:00+03:00`) : null);

/** Giden satış / iade faturaları: arama, durum, tip (iade, itirazlı), tarih aralığı. Liste ve Excel aynı sorguyu kullanır. */
export async function invoiceListQuery(p: InvListParams) {
  const term = (p.q ?? "").trim();
  const from = day(p.bas), to = day(p.bit);
  const and: Prisma.InvoiceWhereInput[] = [];
  if (term) and.push({ OR: [{ buyerName: { contains: term, mode: "insensitive" } }, { invoiceNo: { contains: term, mode: "insensitive" } }, { docNo: { contains: term, mode: "insensitive" } }, { buyerTaxNo: { contains: term.replace(/\D/g, "") || term } }] });
  if (from || to) and.push({ OR: [{ issuedAt: { ...(from ? { gte: from } : {}), ...(to ? { lt: addDays(to, 1) } : {}) } }, { issuedAt: null, createdAt: { ...(from ? { gte: from } : {}), ...(to ? { lt: addDays(to, 1) } : {}) } }] });
  const where: Prisma.InvoiceWhereInput = {
    direction: "GIDEN", docType: null, ...(p.kind ? { kind: p.kind } : {}),
    // "Hatalı": eski hatalı kayıtlar ve entegratöre gönderilemeyen (einvStatus HATA) kesilmiş faturalar
    ...(p.durum === "ERROR" ? { OR: [{ status: "ERROR" as const }, { status: "SENT" as const, einvStatus: "HATA" }] } : { status: p.durum && ["SENT", "CANCELLED"].includes(p.durum) ? (p.durum as never) : { not: "DRAFT" } }),
    ...(p.tip === "IADE" ? { type: "IADE" as const } : p.tip === "ITIRAZ" ? { objectionStatus: { not: null } } : p.tip === "DOVIZ" ? { currency: { not: "TRY" } } : {}),
    ...(and.length ? { AND: and } : {}),
  };
  return db.invoice.findMany({ where, orderBy: [{ issuedAt: "desc" }, { createdAt: "desc" }], take: 2000 });
}

export const qs = (p: Record<string, string | undefined>) => new URLSearchParams(Object.entries(p).filter(([, v]) => v) as [string, string][]).toString();
export const defaultFrom = () => isoDate(addDays(new Date(), -365));
