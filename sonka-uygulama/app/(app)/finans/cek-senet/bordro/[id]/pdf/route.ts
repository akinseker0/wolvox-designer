import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, tl } from "@/lib/format";
import { DOC_TYPE, MOVE_KIND, STATUS, type ChequeStatus, type MoveKind } from "@/lib/cheque";
import { renderPdf, pdfResponse } from "@/lib/pdf";
import { companyBlock } from "@/lib/pdfDocs";
import { BORDRO_KIND } from "../../../nav";

/** Çek / senet bordrosunun yazdırılabilir PDF'i: giriş bordrosunda evraklar, durum bordrosunda hareketler. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  await requirePerm("ceksenet.view", "ceksenet.manage");
  const { id } = await params;
  const b = await db.chequeBordro.findUnique({
    where: { id },
    include: {
      customer: { select: { name: true, taxNumber: true } },
      cheques: { orderBy: { dueDate: "asc" } },
      movements: { orderBy: { createdAt: "asc" }, include: { cheque: { select: { serialNo: true, portfolioNo: true, docType: true, dueDate: true, amount: true, isCollateral: true, customer: { select: { name: true } } } }, customer: { select: { name: true } }, bankAccount: { select: { name: true } }, cashbox: { select: { name: true } } } },
    },
  });
  if (!b) return new Response("Bordro bulunamadı", { status: 404 });
  const entry = b.kind !== "DURUM";
  const docName = (t: string) => DOC_TYPE[t as keyof typeof DOC_TYPE] ?? t;
  const total = entry ? b.cheques.reduce((a, c) => a + Number(c.amount), 0) : b.movements.reduce((a, m) => a + Number(m.cheque.amount), 0);
  const count = entry ? b.cheques.length : b.movements.length;
  const user = b.userId ? await db.user.findUnique({ where: { id: b.userId }, select: { name: true } }) : null;
  const buf = await renderPdf({
    title: "ÇEK / SENET BORDROSU",
    banner: BORDRO_KIND[b.kind] ?? b.kind,
    company: await companyBlock(),
    meta: [["Bordro no", b.bordroNo], ["Tarih", d(b.date)], ["Evrak", String(count)], ...(user ? [["Düzenleyen", user.name] as [string, string]] : [])],
    toLabel: entry ? "Cari" : "Bordro",
    to: { name: b.customer?.name ?? "Durum değişikliği", lines: [b.customer?.taxNumber ? `VKN / TCKN: ${b.customer.taxNumber}` : "", b.note ?? ""].filter(Boolean) },
    cols: entry
      ? [{ h: "Vade", w: 12 }, { h: "Tür", w: 15 }, { h: "Evrak no", w: 15 }, { h: "Borçlu / banka / şube", w: 30 }, { h: "Durum", w: 13 }, { h: "Tutar", w: 15, align: "right" }]
      : [{ h: "Evrak", w: 22 }, { h: "Vade", w: 11 }, { h: "Cari", w: 20 }, { h: "İşlem", w: 18 }, { h: "Kasa / banka / satıcı", w: 15 }, { h: "Tutar", w: 14, align: "right" }],
    rows: entry
      ? b.cheques.map((c) => ({ cells: [d(c.dueDate), docName(c.docType), c.serialNo, [c.debtorName, c.drawerBank, c.drawerBranch, c.drawerAccount].filter(Boolean).join(" · ") || "-", (STATUS[c.status as ChequeStatus] ?? c.status) + (c.isCollateral ? " · teminat" : ""), tl(c.amount)], sub: c.portfolioNo }))
      : b.movements.map((m) => ({ cells: [`${docName(m.cheque.docType)} ${m.cheque.serialNo}`, d(m.cheque.dueDate), m.cheque.customer.name, MOVE_KIND[m.kind as MoveKind] ?? m.kind, [m.customer?.name, m.cashbox?.name, m.bankAccount?.name].filter(Boolean).join(" · ") || "-", tl(m.cheque.amount)], sub: m.cheque.portfolioNo })),
    totals: [["Toplam", tl(total), true]],
    notes: "Teslim eden: ....................................        Teslim alan: ....................................\n\nİmza: ....................................        İmza: ....................................",
    notesLabel: "Teslim",
  });
  return pdfResponse(buf, `bordro-${b.bordroNo}.pdf`, true);
}
