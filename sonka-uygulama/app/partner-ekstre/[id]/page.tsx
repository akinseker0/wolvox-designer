import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { d, tl } from "@/lib/format";
import { monthLabel, validMonth } from "@/lib/finance";
import { partnerStatement } from "@/lib/partnerStatement";
import { getSetting } from "@/lib/settings";
import { PrintButton } from "@/app/servis-formu/[id]/print";

/** Yazdırılabilir partner hesap özeti (/partner-ekstre/<id>?ay=yyyy-mm) */
export default async function PartnerEkstre({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ay?: string }> }) {
  await requirePerm("finance.reports", "partners.manage");
  const { id } = await params;
  const month = validMonth((await searchParams).ay);
  const st = await partnerStatement(id, month);
  if (!st) notFound();
  const company = await getSetting<string>("companyName", "Firma");
  return (
    <div className="sf">
      <div className="noprint" style={{ marginBottom: 12 }}><PrintButton /></div>
      <header>
        <div><h1>{company}</h1><div>{st.partner.name} · hesap özeti</div></div>
        <div style={{ textAlign: "right" }}><h2>{monthLabel(month)}</h2><div>Dönem başı {tl(st.start)} · dönem sonu {tl(st.end)}</div></div>
      </header>
      <table className="items">
        <thead><tr><th>Tarih</th><th>Servis</th><th>Müşteri</th><th>Hizmet</th><th>Tutar</th><th>Biz aldık</th><th>Partner aldı</th><th>Kalan</th><th>Firma hakedişi</th></tr></thead>
        <tbody>{st.jobs.map((j) => <tr key={j.id}><td>{d(j.doneAt)}</td><td>{j.orderNo}</td><td>{j.customer}</td><td>{j.what}</td><td>{tl(j.total)}</td><td>{tl(j.us)}</td><td>{tl(j.them)}</td><td>{tl(j.remaining)}</td><td>{j.shareSet ? tl(j.share) : "girilmedi"}</td></tr>)}</tbody>
        <tfoot><tr><th colSpan={4}>Toplam ({st.jobs.length} servis)</th><th>{tl(st.totals.total)}</th><th>{tl(st.totals.us)}</th><th>{tl(st.totals.them)}</th><th>{tl(st.totals.remaining)}</th><th>{tl(st.totals.share)}</th></tr></tfoot>
      </table>
      <h3 style={{ marginTop: 16 }}>Hesap hareketleri</h3>
      <table className="items">
        <thead><tr><th>Tarih</th><th>Hareket</th><th>Açıklama</th><th>Borcumuz (+) / alacağımız (−)</th></tr></thead>
        <tbody>{st.moves.map((m, i) => <tr key={i}><td>{d(m.at)}</td><td>{m.label}</td><td>{m.note}</td><td>{tl(m.amount)}</td></tr>)}</tbody>
      </table>
      <p style={{ marginTop: 12 }}><b>Güncel bakiye: {Math.abs(st.balance) < 0.005 ? "Hesap kapalı" : st.balance > 0 ? `${company} borçlu ${tl(st.balance)}` : `${st.partner.name} borçlu ${tl(-st.balance)}`}</b></p>
    </div>
  );
}
