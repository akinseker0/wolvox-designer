import { can, requirePerm, requireUser } from "@/lib/auth";
import { CATEGORY_LABEL } from "@/lib/bank-labels";
import { CASH_KIND } from "@/lib/finance";
import { db } from "@/lib/db";
import { d, n } from "@/lib/format";
import { CARI_KIND } from "@/lib/cari-core";
import { renderPdf, money, pdfResponse } from "@/lib/pdf";
import { companyBlock } from "@/lib/pdfDocs";
import { amountInWords } from "@/lib/cari-statement";

export const runtime = "nodejs";

/** Tahsilat / tediye makbuzu (Wolvox: Tahsilat makbuzu, Tediye makbuzu) — elle girilen cari hareketi için. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  let { id } = await params;
  // ?kasa=1: kasa / banka hareketinin makbuzu (kasa fişi, banka fişi, belge tahsilatı)
  if (new URL(req.url).searchParams.get("kasa")) {
    const u = await requireUser();
    if (!can(u, "finance.allCash")) return new Response("Yetkiniz yok", { status: 403 });
    const cm = await db.cashMovement.findUnique({ where: { id }, include: { cashbox: { select: { name: true } }, bankAccount: { select: { name: true, currency: true } }, user: { select: { name: true } } } });
    if (!cm) return new Response("Hareket bulunamadı", { status: 404 });
    if (cm.refType === "AccountMovement" && cm.refId && can(u, "cari.view")) id = cm.refId;
    else return cashReceipt(cm);
  } else await requirePerm("cari.view");
  const m = await db.accountMovement.findUnique({ where: { id }, include: { customer: { select: { name: true, taxNumber: true, taxOffice: true, phone: true } } } });
  if (!m) return new Response("Hareket bulunamadı", { status: 404 });
  const cm = m.cashMovementId ? await db.cashMovement.findUnique({ where: { id: m.cashMovementId }, include: { cashbox: { select: { name: true } }, bankAccount: { select: { name: true } } } }) : null;
  const user = m.userId ? await db.user.findUnique({ where: { id: m.userId }, select: { name: true } }) : null;
  const amount = n(m.debit) || n(m.credit);
  const incoming = n(m.credit) > 0; // cari alacaklandı = bize para geldi
  const title = m.kind === "CARI_TAHSILAT" ? "TAHSİLAT MAKBUZU" : m.kind === "CARI_ODEME" ? "TEDİYE MAKBUZU" : (CARI_KIND[m.kind] ?? "CARİ HAREKET").toLocaleUpperCase("tr");
  const where = cm ? (cm.cashbox?.name ?? cm.bankAccount?.name ?? "") : "";
  const fx = m.currency !== "TRY" && m.fxRate ? `${n(m.fxDebit) || n(m.fxCredit)} ${m.currency} × ${n(m.fxRate)}` : null;
  const buf = await renderPdf({
    title,
    company: await companyBlock(),
    meta: [["Makbuz no", m.docNo ?? "—"], ["Tarih", d(m.date)], ...(where ? [["Kasa / banka", where] as [string, string]] : [])],
    toLabel: incoming ? "Ödeyen" : "Ödenen",
    to: { name: m.customer.name, lines: [m.customer.taxNumber ? `Vergi no: ${m.customer.taxNumber}${m.customer.taxOffice ? ` · ${m.customer.taxOffice}` : ""}` : ""].filter(Boolean) },
    cols: [{ h: "Açıklama", w: 70 }, { h: "Tutar", w: 30, align: "right" }],
    rows: [{ cells: [m.note || (CARI_KIND[m.kind] ?? m.kind), money(amount)], sub: fx }],
    totals: [["Toplam", money(amount), true]],
    notesLabel: "Yalnız",
    notes: `${amountInWords(amount)}.${incoming ? " Yukarıdaki tutar tahsil edilmiştir." : " Yukarıdaki tutar ödenmiştir."}`,
    footer: `Düzenleyen: ${user?.name ?? "—"}          Teslim eden / alan imza: ____________________`,
  });
  return pdfResponse(buf, `makbuz-${m.docNo ?? m.id}.pdf`, true);
}

type Cm = { id: string; amount: unknown; createdAt: Date; docNo: string | null; note: string | null; kind: string; category: string | null; customerId: string | null; cashbox: { name: string } | null; bankAccount: { name: string; currency: string } | null; user: { name: string } | null };

async function cashReceipt(cm: Cm) {
  const amt = n(cm.amount as never);
  const amount = Math.abs(amt);
  const incoming = amt > 0;
  const c = cm.customerId ? await db.customer.findUnique({ where: { id: cm.customerId }, select: { name: true, taxNumber: true, taxOffice: true } }) : null;
  const cur = cm.bankAccount?.currency ?? "TRY";
  const what = (cm.category && CATEGORY_LABEL[cm.category]) || CASH_KIND[cm.kind] || cm.kind;
  const title = cm.bankAccount ? (incoming ? "BANKA GİRİŞ FİŞİ" : "BANKA ÇIKIŞ FİŞİ") : incoming ? "KASA TAHSİLAT FİŞİ" : "KASA TEDİYE FİŞİ";
  const shown = cur === "TRY" ? money(amount) : `${amount.toLocaleString("tr-TR", { minimumFractionDigits: 2 })} ${cur}`;
  const buf = await renderPdf({
    title,
    company: await companyBlock(),
    meta: [["Belge no", cm.docNo ?? cm.id.slice(-8).toUpperCase()], ["Tarih", d(cm.createdAt)], ["Kasa / banka", cm.cashbox?.name ?? cm.bankAccount?.name ?? "—"]],
    toLabel: incoming ? "Ödeyen" : "Ödenen",
    to: { name: c?.name ?? "—", lines: [c?.taxNumber ? `Vergi no: ${c.taxNumber}${c.taxOffice ? ` · ${c.taxOffice}` : ""}` : ""].filter(Boolean) },
    cols: [{ h: "Açıklama", w: 70 }, { h: "Tutar", w: 30, align: "right" }],
    rows: [{ cells: [cm.note || what, shown], sub: what }],
    totals: [["Toplam", shown, true]],
    notesLabel: "Yalnız",
    notes: cur === "TRY" ? `${amountInWords(amount)}.` : `${shown}.`,
    footer: `Düzenleyen: ${cm.user?.name ?? "—"}          Teslim eden / alan imza: ____________________`,
  });
  return pdfResponse(buf, `fis-${cm.docNo ?? cm.id}.pdf`, true);
}
