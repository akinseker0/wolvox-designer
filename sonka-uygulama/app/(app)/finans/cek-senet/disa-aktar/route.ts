import type { Prisma } from "@prisma/client";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, dayStart, isoDate, parseDate, tl } from "@/lib/format";
import { DOC_TYPE, OPEN_STATUSES, STATUS, remaining, type ChequeStatus } from "@/lib/cheque";
import { sheetResponse } from "@/lib/csv";
import { renderPdf, pdfResponse } from "@/lib/pdf";
import { companyBlock } from "@/lib/pdfDocs";

/** Çek / senet listesinin Excel'i ya da PDF'i (?bicim=pdf), listedeki süzgeçlerle. */
export async function GET(req: Request) {
  await requirePerm("ceksenet.view", "ceksenet.manage");
  const sp = new URL(req.url).searchParams;
  const tur = sp.get("tur") ?? "hepsi", durum = sp.get("durum") ?? "acik", q = (sp.get("q") ?? "").trim();
  const gun = sp.get("gun") === "7" || sp.get("gun") === "30" ? Number(sp.get("gun")) : 0;
  const today = dayStart();
  const v1 = parseDate(sp.get("vade1")) ?? (gun ? today : null), v2 = parseDate(sp.get("vade2")) ?? (gun ? new Date(today.getTime() + gun * 86400000) : null);
  const teminat = sp.get("teminat");
  const where: Prisma.ChequeWhereInput = {
    ...(tur === "musteri" ? { docType: { in: ["MUSTERI_CEKI", "MUSTERI_SENEDI"] } } : tur === "kendi" ? { docType: { in: ["KENDI_CEKI", "KENDI_SENEDI"] } } : tur in DOC_TYPE ? { docType: tur } : {}),
    ...(durum === "acik" ? { status: { in: OPEN_STATUSES } } : durum === "kapali" ? { status: { notIn: OPEN_STATUSES } } : durum in STATUS ? { status: durum } : {}),
    ...(v1 || v2 ? { dueDate: { ...(v1 ? { gte: v1 } : {}), ...(v2 ? { lte: new Date(v2.getTime() + 86400000 - 1) } : {}) } } : {}),
    ...(sp.get("banka") ? { bankAccountId: sp.get("banka")! } : {}),
    ...(teminat === "1" ? { isCollateral: true } : teminat === "0" ? { isCollateral: false } : {}),
    ...(q ? { OR: [{ serialNo: { contains: q, mode: "insensitive" } }, { portfolioNo: { contains: q, mode: "insensitive" } }, { debtorName: { contains: q, mode: "insensitive" } }, { drawerBank: { contains: q, mode: "insensitive" } }, { customer: { name: { contains: q, mode: "insensitive" } } }] } : {}),
  };
  const rows = await db.cheque.findMany({ where, orderBy: [{ dueDate: "asc" }, { portfolioNo: "asc" }], take: 10000, include: { customer: { select: { name: true } }, endorsee: { select: { name: true } }, bankAccount: { select: { name: true } } } });
  const r2 = (x: number) => Math.round(x * 100) / 100;
  const docName = (t: string) => DOC_TYPE[t as keyof typeof DOC_TYPE] ?? t;
  const stName = (s: string) => STATUS[s as ChequeStatus] ?? s;
  if (sp.get("bicim") === "pdf") {
    const total = rows.reduce((a, c) => a + remaining(c), 0);
    const buf = await renderPdf({
      title: "ÇEK / SENET LİSTESİ", company: await companyBlock(),
      meta: [["Tarih", d(new Date())], ["Durum", durum === "acik" ? "Açık" : durum === "kapali" ? "Kapanmış" : durum === "hepsi" ? "Hepsi" : stName(durum)], ["Evrak", String(rows.length)]],
      toLabel: "Süzgeç", to: { name: tur === "musteri" ? "Müşteri evrakı" : tur === "kendi" ? "Kendi evrakımız" : tur in DOC_TYPE ? docName(tur) : "Bütün türler", lines: [v1 || v2 ? `Vade: ${v1 ? d(v1) : "…"} – ${v2 ? d(v2) : "…"}` : "Vade: hepsi", ...(teminat === "1" ? ["Yalnız teminat evrakı"] : teminat === "0" ? ["Teminat hariç"] : [])] },
      cols: [{ h: "Vade", w: 11 }, { h: "Tür / no", w: 19 }, { h: "Cari", w: 22 }, { h: "Borçlu / banka", w: 20 }, { h: "Durum", w: 14 }, { h: "Kalan", w: 14, align: "right" }],
      rows: rows.map((c) => ({ cells: [d(c.dueDate), `${docName(c.docType)} ${c.serialNo}`, c.customer.name + (c.endorsee ? ` (ciro: ${c.endorsee.name})` : ""), [c.debtorName, c.drawerBank, c.bankAccount?.name].filter(Boolean).join(" · ") || "-", stName(c.status) + (c.isCollateral ? " · teminat" : "") + (c.protested ? " · protestolu" : ""), tl(remaining(c))], sub: c.portfolioNo })),
      totals: [["Kalan toplamı", tl(total), true]],
      footer: "Teminat evrakı cari bakiyesine yazılmaz.",
    });
    return pdfResponse(buf, `cek-senet-${isoDate(new Date())}.pdf`, true);
  }
  return sheetResponse(`cek-senet-${isoDate(new Date())}.csv`, ["Portföy no", "Tür", "Evrak no", "Tarih", "Vade", "Cari", "Ciro edilen", "Asıl borçlu", "Çekin bankası", "Şube", "Banka hesabımız / verilen banka", "Durum", "Teminat", "Protesto", "Tutar", "Ödenen", "Kalan", "Açıklama"],
    rows.map((c) => [c.portfolioNo, docName(c.docType), c.serialNo, d(c.issueDate), d(c.dueDate), c.customer.name, c.endorsee?.name, c.debtorName, c.drawerBank, c.drawerBranch, c.bankAccount?.name, stName(c.status), c.isCollateral ? "Evet" : "", c.protested ? "Evet" : "", r2(Number(c.amount)), r2(Number(c.paidAmount)), remaining(c), c.note]));
}
