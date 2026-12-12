import type { Prisma } from "@prisma/client";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, isoDate, parseDate } from "@/lib/format";
import { DOC_TYPE, OPEN_STATUSES, STATUS, remaining, type ChequeStatus } from "@/lib/cheque";
import { sheetResponse } from "@/lib/csv";

/** Çek / senet listesinin Excel'i (listedeki süzgeçlerle). */
export async function GET(req: Request) {
  await requirePerm("ceksenet.view", "ceksenet.manage");
  const sp = new URL(req.url).searchParams;
  const tur = sp.get("tur") ?? "hepsi", durum = sp.get("durum") ?? "acik", q = (sp.get("q") ?? "").trim();
  const v1 = parseDate(sp.get("vade1")), v2 = parseDate(sp.get("vade2"));
  const where: Prisma.ChequeWhereInput = {
    ...(tur === "musteri" ? { docType: { in: ["MUSTERI_CEKI", "MUSTERI_SENEDI"] } } : tur === "kendi" ? { docType: { in: ["KENDI_CEKI", "KENDI_SENEDI"] } } : tur in DOC_TYPE ? { docType: tur } : {}),
    ...(durum === "acik" ? { status: { in: OPEN_STATUSES } } : durum === "kapali" ? { status: { notIn: OPEN_STATUSES } } : durum in STATUS ? { status: durum } : {}),
    ...(v1 || v2 ? { dueDate: { ...(v1 ? { gte: v1 } : {}), ...(v2 ? { lte: new Date(v2.getTime() + 86400000 - 1) } : {}) } } : {}),
    ...(sp.get("banka") ? { bankAccountId: sp.get("banka")! } : {}),
    ...(q ? { OR: [{ serialNo: { contains: q, mode: "insensitive" } }, { portfolioNo: { contains: q, mode: "insensitive" } }, { debtorName: { contains: q, mode: "insensitive" } }, { drawerBank: { contains: q, mode: "insensitive" } }, { customer: { name: { contains: q, mode: "insensitive" } } }] } : {}),
  };
  const rows = await db.cheque.findMany({ where, orderBy: [{ dueDate: "asc" }, { portfolioNo: "asc" }], take: 10000, include: { customer: { select: { name: true } }, endorsee: { select: { name: true } }, bankAccount: { select: { name: true } } } });
  const r2 = (x: number) => Math.round(x * 100) / 100;
  return sheetResponse(`cek-senet-${isoDate(new Date())}.csv`, ["Portföy no", "Tür", "Evrak no", "Tarih", "Vade", "Cari", "Ciro edilen", "Asıl borçlu", "Çekin bankası", "Şube", "Banka hesabımız / verilen banka", "Durum", "Protesto", "Tutar", "Ödenen", "Kalan", "Açıklama"],
    rows.map((c) => [c.portfolioNo, DOC_TYPE[c.docType as keyof typeof DOC_TYPE] ?? c.docType, c.serialNo, d(c.issueDate), d(c.dueDate), c.customer.name, c.endorsee?.name, c.debtorName, c.drawerBank, c.drawerBranch, c.bankAccount?.name, STATUS[c.status as ChequeStatus] ?? c.status, c.protested ? "Evet" : "", r2(Number(c.amount)), r2(Number(c.paidAmount)), remaining(c), c.note]));
}
