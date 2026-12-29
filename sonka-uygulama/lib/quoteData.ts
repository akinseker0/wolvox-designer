import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { n, isoDate, showPhone } from "./format";
import { getSettings } from "./settings";
import { CO_ADDR, CO_KEYS } from "./company";
import { quoteCalc, type QLine } from "./quoteCalc";
import { priceFor } from "./pricing";
import { taxDefs } from "./taxCodes";
import { allRates } from "./fx";
import type { PickItem, DocInit } from "@/app/(app)/teklifler/quote-form";

export type Manual = { name: string; phone: string; address: string; tax: string };
export const quoteInclude = { lines: { orderBy: { sort: "asc" } }, customer: { include: { addresses: { where: { isPrimary: true }, take: 1 } } } } satisfies Prisma.QuoteInclude;
export type FullQuote = Prisma.QuoteGetPayload<{ include: typeof quoteInclude }>;

export const toLines = (q: { lines: { productId: string | null; name: string; description: string | null; quantity: Prisma.Decimal; unit: string | null; unitPrice: Prisma.Decimal; vatRate: number; discountPct: Prisma.Decimal }[] }): QLine[] =>
  q.lines.map((l) => ({ productId: l.productId, name: l.name, description: l.description, quantity: n(l.quantity), unit: l.unit, unitPrice: n(l.unitPrice), vatRate: l.vatRate, discountPct: n(l.discountPct) }));

export const totals = (q: FullQuote | (Parameters<typeof toLines>[0] & { pricesIncludeVat: boolean; generalDiscount: Prisma.Decimal })) => quoteCalc(toLines(q), q.pricesIncludeVat, n(q.generalDiscount));

/** Teklifteki müşteri: kayıtlı müşteri ya da elle girilen bilgiler */
export function quoteParty(q: FullQuote) {
  const m = (q.manualCustomer ?? null) as Manual | null;
  if (q.customer) {
    const a = q.customer.addresses[0];
    const addr = a ? [a.neighborhood, a.avenue, a.street, a.buildingNo ? `No ${a.buildingNo}` : "", a.district, a.city].filter(Boolean).join(" ") : "";
    return { name: q.customer.name, phone: q.customer.phone, phoneShow: showPhone(q.customer.phone), email: q.customer.email, address: addr, tax: [q.customer.taxOffice, q.customer.taxNumber].filter(Boolean).join(" / "), customerNo: q.customer.customerNo };
  }
  return { name: m?.name ?? "—", phone: m?.phone ?? null, phoneShow: m?.phone ? showPhone(m.phone) : "", email: null as string | null, address: m?.address ?? "", tax: m?.tax ?? "", customerNo: null as number | null };
}

export async function pickItems(customerId?: string | null): Promise<PickItem[]> {
  const [ps, ss] = await Promise.all([
    db.product.findMany({ where: { deletedAt: null }, select: { id: true, name: true, code: true, vatRate: true, description: true, unit: { select: { name: true } } }, orderBy: { name: "asc" } }),
    db.service.findMany({ where: { active: true }, select: { id: true, name: true, defaultPrice: true, vatRate: true }, orderBy: { name: "asc" } }),
  ]);
  const prices = await priceFor(customerId, ps.map((p) => p.id));
  return [
    ...ps.map((p) => { const pr = prices.get(p.id)!; return { id: p.id, kind: "P" as const, name: p.name, code: p.code, unit: p.unit?.name ?? "adet", price: pr.price, currency: pr.currency, vatRate: p.vatRate, incl: pr.incl, discountPct: pr.discountPct, source: pr.source, description: p.description }; }),
    ...ss.map((s) => ({ id: s.id, kind: "S" as const, name: s.name, code: null, unit: "adet", price: n(s.defaultPrice ?? 0), currency: "TRY", vatRate: s.vatRate, incl: true, discountPct: 0, source: "Hizmet" })),
  ];
}

/** Form için KDV oranları (Ayarlar > Fatura tanımları) ve güncel kurlar. */
export async function docFormRefs() {
  const [defs, rates] = await Promise.all([taxDefs(), allRates()]);
  return { vatRates: defs.vatRates, rates };
}

export const QUOTE_TERM_KEYS = ["quoteTerms", "quotePaymentTerms", "quoteDeliveryTerms", "quoteWarrantyTerms"] as const;

export async function quoteDefaults() {
  const s = await getSettings(["quoteValidDays", ...QUOTE_TERM_KEYS]);
  const days = Number(s.quoteValidDays) || 15;
  const t = (k: string) => (s[k] as string | undefined) ?? "";
  return { validUntil: isoDate(new Date(Date.now() + days * 86400000)), notes: t("quoteTerms"), paymentTerms: t("quotePaymentTerms"), deliveryTerms: t("quoteDeliveryTerms"), warrantyTerms: t("quoteWarrantyTerms") };
}

export async function companyInfo() {
  const s = await getSettings([...CO_KEYS, "companyLogoKey"]);
  const addr = [CO_ADDR.neighborhood, CO_ADDR.avenue, CO_ADDR.street, CO_ADDR.buildingNo, CO_ADDR.district, CO_ADDR.city].map((k) => s[k] as string | undefined).filter(Boolean).join(" ");
  return {
    name: (s.companyName as string | undefined) || "", logo: (s.companyLogoKey as string | undefined) ?? null, address: addr,
    phones: ((s.companyPhones as { number: string }[] | undefined) ?? []).map((p) => showPhone(p.number)).filter(Boolean),
    emails: ((s.companyEmails as { email: string }[] | undefined) ?? []).map((e) => e.email).filter(Boolean),
    website: (s.companyWebsite as string | undefined) ?? "", tax: [s.companyTaxOffice, s.companyTaxNumber].filter(Boolean).join(" / "),
    // TTK md. 39/2: ticari belgelerde MERSİS no (ve ticaret sicil no)
    legal: [s.companyMersisNo ? `MERSİS no: ${s.companyMersisNo}` : "", s.companyTradeRegistryNo ? `Ticaret sicil no: ${s.companyTradeRegistryNo}` : ""].filter(Boolean).join(" · "),
  };
}

/** Kayıtlı tekliften form başlangıcı (düzenleme, kopya, revizyon). */
export function quoteToInit(q: FullQuote, copy = false): DocInit {
  return {
    ...(copy ? {} : { id: q.id }), subject: q.subject ?? "", validUntil: !copy && q.validUntil ? isoDate(q.validUntil) : "", incl: q.pricesIncludeVat, status: copy ? "DRAFT" : q.status,
    notes: q.notes ?? "", generalDiscount: n(q.generalDiscount), generalDiscountPct: q.generalDiscountPct == null ? null : n(q.generalDiscountPct), manual: (q.manualCustomer as Manual | null) ?? null,
    lines: toLines(q).map((l, i) => ({ ...l, label: l.productId ? q.lines[i].name : "Özel satır" })),
    currency: q.currency, fxRate: q.fxRate == null ? null : n(q.fxRate), paymentTerms: q.paymentTerms ?? "", deliveryTerms: q.deliveryTerms ?? "", warrantyTerms: q.warrantyTerms ?? "", showImages: q.showImages, projectId: q.projectId,
  };
}

/** Teklif no (revizyonlu): 20260012 ya da 20260012-R1 */
export const quoteNoText = (q: { quoteNo: number; revisionNo: number }) => `${q.quoteNo}${q.revisionNo ? `-R${q.revisionNo}` : ""}`;

/** Teklif toplamının TL karşılığı (döviz teklifinde belgedeki kurla). */
export const quoteTotalTl = (q: FullQuote) => totals(q).total * (q.currency === "TRY" ? 1 : n(q.fxRate ?? 0));
