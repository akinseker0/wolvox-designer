import Link from "next/link";
import { FileDown } from "lucide-react";
import type { Prisma } from "@prisma/client";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table, Empty } from "@/components/ui";
import { tl, money } from "@/lib/format";
import { QUOTE_STATUS, QUOTE_BADGE } from "@/lib/quoteCalc";
import { quoteInclude, quoteParty, totals, quoteNoText, quoteTotalTl } from "@/lib/quoteData";
import {  } from "@/lib/jsonList";

/** Görünüm sekmeleri (8d.4-8d.6). Eski revizyonlar varsayılan olarak gizlidir. */
const VIEWS: Record<string, string> = { "": "Tümü", acik: "Açık", sure: "Süresi geçmiş", onay: "Onaylı", ret: "Reddedilen", donmemis: "Onaylı, siparişe dönmemiş", fatura: "Onaylı, faturalanmamış" };

async function unbilledQuoteIds(ids: string[]) {
  const orders = await db.salesOrder.findMany({ where: { quoteId: { in: ids }, cancelledAt: null }, select: { quoteId: true, lines: { select: { quantity: true, invoicedQty: true, cancelledQty: true } } } });
  const billed = new Map<string, boolean>();
  for (const o of orders) {
    const open = o.lines.some((l) => Number(l.invoicedQty) < Number(l.quantity) - Number(l.cancelledQty) - 1e-9);
    billed.set(o.quoteId!, (billed.get(o.quoteId!) ?? true) && !open);
  }
  return new Set(ids.filter((id) => billed.get(id) !== true));
}

export default async function Teklifler({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePerm("quotes.manage");
  const sp = await searchParams;
  const term = sp.q?.trim() ?? "";
  const view = sp.g && sp.g in VIEWS ? sp.g : "";
  const revs = sp.rev === "1";
  const now = new Date();
  const digits = term.replace(/\D/g, "").replace(/^0/, "");
  const viewWhere: Prisma.QuoteWhereInput =
    view === "acik" ? { status: { in: ["DRAFT", "SENT"] }, OR: [{ validUntil: null }, { validUntil: { gte: now } }] }
    : view === "sure" ? { status: { in: ["DRAFT", "SENT"] }, validUntil: { lt: now } }
    : view === "onay" ? { status: "ACCEPTED" }
    : view === "ret" ? { status: "REJECTED" }
    : view === "donmemis" ? { status: "ACCEPTED", salesOrders: { none: {} } }
    : view === "fatura" ? { status: "ACCEPTED" }
    : {};
  const where: Prisma.QuoteWhereInput = {
    AND: [
      viewWhere,
      revs ? {} : { supersededAt: null },
      term ? { OR: [
        ...(/^\d+$/.test(term) ? [{ quoteNo: Number(term) }] : []),
        { subject: { contains: term } },
        { customer: { name: { contains: term } } },
        { manualCustomer: { path: "$.name", string_contains: term } },
        ...(digits.length >= 3 ? [{ customer: { phone: { contains: digits } } }, { manualCustomer: { path: "$.phone", string_contains: digits } }] : []),
      ] } : {},
    ],
  };
  const found = await db.quote.findMany({ where, include: quoteInclude, orderBy: [{ quoteNo: "desc" }, { revisionNo: "desc" }], take: view === "fatura" ? 1000 : 200 });
  // [MÜŞTERİ 8d.6] Teklif yalnız siparişle faturalanır: siparişi yoksa ya da iptal edilmemiş siparişinde faturalanmamış miktar kaldıysa faturalanmamış sayılır.
  const unbilled = view === "fatura" ? await unbilledQuoteIds(found.map((q) => q.id)) : null;
  const qs = unbilled ? found.filter((q) => unbilled.has(q.id)).slice(0, 200) : found;
  const sum = qs.reduce((a, q) => a + quoteTotalTl(q), 0);
  const href = (g: string) => `/teklifler?${new URLSearchParams({ ...(g ? { g } : {}), ...(term ? { q: term } : {}), ...(revs ? { rev: "1" } : {}) })}`;
  return (
    <>
      <PageHead title="Teklifler" sub="Logolu PDF fiyat teklifi hazırlayın, indirin veya müşteriye gönderin.">
        <Link className="btn primary" href="/teklifler/yeni">Teklif hazırla</Link>
      </PageHead>
      <div className="tabs">{Object.entries(VIEWS).map(([k, v]) => <Link key={k} href={href(k)} className={view === k ? "on" : ""}>{v}</Link>)}</div>
      <Card>
        <form className="inline filters">
          {view ? <input type="hidden" name="g" value={view} /> : null}
          <input name="q" defaultValue={term} placeholder="Teklif no, müşteri, konu, telefon" style={{ minWidth: 260 }} />
          <label className="inline small"><input type="checkbox" name="rev" value="1" defaultChecked={revs} /> Eski revizyonları da göster</label>
          <button>Filtrele</button>
          {term || view || revs ? <Link href="/teklifler" className="btn">Temizle</Link> : null}
        </form>
        {!qs.length ? <Empty add={term || view ? null : { href: "/teklifler/yeni", label: "İlk teklifi hazırla" }}>{term || view ? "Uyan teklif yok." : "Henüz teklif yok. Müşteriye verdiğiniz fiyat teklifleri burada listelenir."}</Empty> : (
          <>
            <p className="small muted">{qs.length} teklif · TL karşılığı toplam {tl(sum)}</p>
            <Table head={["Teklif no", "Tarih", "Müşteri", "Konu", "Toplam", "Geçerlilik", "Durum", ""]}>
              {qs.map((q) => {
                const p = quoteParty(q);
                const exp = q.validUntil && q.validUntil < now && (q.status === "DRAFT" || q.status === "SENT");
                return (
                  <tr key={q.id}>
                    <td><Link href={`/teklifler/${q.id}`}>#{quoteNoText(q)}</Link>{q.supersededAt ? <div className="small muted">eski revizyon</div> : null}</td>
                    <td>{q.createdAt.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" })}</td>
                    <td>{p.name}{p.phoneShow ? <div className="small muted">{p.phoneShow}</div> : null}</td>
                    <td>{q.subject ?? "—"}</td>
                    <td className="r">{money(totals(q).total, q.currency)}{q.currency !== "TRY" ? <div className="small muted">{tl(quoteTotalTl(q))}</div> : null}</td>
                    <td>{q.validUntil ? q.validUntil.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" }) : "—"}{exp ? <div><span className="badge b-warn">Süresi geçti</span></div> : null}</td>
                    <td><span className={`badge ${QUOTE_BADGE[q.status]}`}>{QUOTE_STATUS[q.status]}</span></td>
                    <td className="c"><a href={`/teklif-pdf/${q.id}/indir`} title="PDF indir"><FileDown size={16} /></a></td>
                  </tr>
                );
              })}
            </Table>
          </>
        )}
      </Card>
    </>
  );
}
