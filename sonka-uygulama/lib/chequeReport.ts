import "server-only";
// [Müşteri isteği, 2026-12-21] Çek / senet raporu (Wolvox çek / senet analizi karşılığı): durum özeti, açık evrakta vade dağılımı ve cari bazında özet.
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { dayStart, parseDate } from "./format";
import { addDays } from "./finance";
import { DOC_TYPE, OPEN_STATUSES, STATUS, isOwn, remaining } from "./cheque";

export type ChequeReportFilter = { tur?: string; vade1?: string; vade2?: string; giris1?: string; giris2?: string; teminat?: string; q?: string };

export function chequeReportWhere(f: ChequeReportFilter): Prisma.ChequeWhereInput {
  const tur = f.tur ?? "";
  const v1 = parseDate(f.vade1 ?? ""), v2 = parseDate(f.vade2 ?? ""), g1 = parseDate(f.giris1 ?? ""), g2 = parseDate(f.giris2 ?? "");
  const q = (f.q ?? "").trim();
  return {
    ...(tur === "musteri" ? { docType: { in: ["MUSTERI_CEKI", "MUSTERI_SENEDI"] } } : tur === "kendi" ? { docType: { in: ["KENDI_CEKI", "KENDI_SENEDI"] } } : tur in DOC_TYPE ? { docType: tur } : {}),
    ...(v1 || v2 ? { dueDate: { ...(v1 ? { gte: v1 } : {}), ...(v2 ? { lt: addDays(v2, 1) } : {}) } } : {}),
    ...(g1 || g2 ? { issueDate: { ...(g1 ? { gte: g1 } : {}), ...(g2 ? { lt: addDays(g2, 1) } : {}) } } : {}),
    ...(f.teminat === "1" ? { isCollateral: true } : f.teminat === "0" ? { isCollateral: false } : {}),
    ...(q ? { OR: [{ customer: { name: { contains: q, mode: "insensitive" } } }, { debtorName: { contains: q, mode: "insensitive" } }, { serialNo: { contains: q, mode: "insensitive" } }] } : {}),
  };
}

const BUCKETS: [string, string][] = [["gecmis", "Vadesi geçmiş"], ["h7", "0–7 gün"], ["h30", "8–30 gün"], ["h90", "31–90 gün"], ["sonra", "90 günden sonra"]];

export async function chequeReport(f: ChequeReportFilter) {
  const rows = await db.cheque.findMany({ where: chequeReportWhere(f), select: { id: true, docType: true, status: true, amount: true, paidAmount: true, dueDate: true, isCollateral: true, customerId: true, customer: { select: { name: true } } } });
  const today = dayStart();
  const isOpen = (s: string) => (OPEN_STATUSES as string[]).includes(s);
  // Durum özeti: her durumda alınacak (müşteri evrakı) ve ödenecek (kendi evrakımız) adet / tutar; açık evrakta kalan da
  const status = Object.keys(STATUS).map((k) => {
    const l = rows.filter((c) => c.status === k);
    const inn = l.filter((c) => !isOwn(c.docType)), out = l.filter((c) => isOwn(c.docType));
    const s = (x: typeof l, open: boolean) => x.reduce((a, c) => a + (open ? remaining(c) : Number(c.amount)), 0);
    return { key: k, label: STATUS[k as keyof typeof STATUS], open: isOpen(k), inCnt: inn.length, inSum: s(inn, isOpen(k)), outCnt: out.length, outSum: s(out, isOpen(k)) };
  }).filter((r) => r.inCnt + r.outCnt > 0);
  const open = rows.filter((c) => isOpen(c.status));
  const bucketOf = (d: Date) => { const days = Math.floor((+d - +today) / 86400000); return days < 0 ? "gecmis" : days <= 7 ? "h7" : days <= 30 ? "h30" : days <= 90 ? "h90" : "sonra"; };
  const vade = BUCKETS.map(([k, label]) => {
    const l = open.filter((c) => bucketOf(c.dueDate) === k);
    const inn = l.filter((c) => !isOwn(c.docType)), out = l.filter((c) => isOwn(c.docType));
    return { key: k, label, inCnt: inn.length, inSum: inn.reduce((a, c) => a + remaining(c), 0), outCnt: out.length, outSum: out.reduce((a, c) => a + remaining(c), 0) };
  });
  const byCari = new Map<string, { id: string; name: string; inCnt: number; inSum: number; outCnt: number; outSum: number; next: Date | null; overdue: number }>();
  for (const c of open) {
    const r = byCari.get(c.customerId) ?? { id: c.customerId, name: c.customer.name, inCnt: 0, inSum: 0, outCnt: 0, outSum: 0, next: null, overdue: 0 };
    if (isOwn(c.docType)) { r.outCnt++; r.outSum += remaining(c); } else { r.inCnt++; r.inSum += remaining(c); }
    if (c.dueDate < today) r.overdue += remaining(c);
    else if (!r.next || c.dueDate < r.next) r.next = c.dueDate;
    byCari.set(c.customerId, r);
  }
  const cari = [...byCari.values()].sort((a, b) => b.inSum + b.outSum - (a.inSum + a.outSum));
  const tot = {
    portfoy: open.filter((c) => c.status === "PORTFOY" && !isOwn(c.docType)).reduce((a, c) => a + remaining(c), 0),
    banka: open.filter((c) => (c.status === "TAKAS" || c.status === "KREDI") && !isOwn(c.docType)).reduce((a, c) => a + remaining(c), 0),
    gecmis: open.filter((c) => c.dueDate < today && !isOwn(c.docType)).reduce((a, c) => a + remaining(c), 0),
    odenecek: open.filter((c) => isOwn(c.docType)).reduce((a, c) => a + remaining(c), 0),
    count: rows.length,
  };
  return { status, vade, cari, tot };
}
