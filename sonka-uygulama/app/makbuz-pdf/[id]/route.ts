import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, n } from "@/lib/format";
import { CARI_KIND } from "@/lib/cari-core";
import { renderPdf, money, pdfResponse } from "@/lib/pdf";
import { companyBlock } from "@/lib/pdfDocs";
import { amountInWords } from "@/lib/cari-statement";

export const runtime = "nodejs";

/** Tahsilat / tediye makbuzu (Wolvox: Tahsilat makbuzu, Tediye makbuzu) — elle girilen cari hareketi için. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  await requirePerm("cari.view");
  const { id } = await params;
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
