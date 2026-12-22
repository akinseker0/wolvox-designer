import Link from "next/link";
import { d, tl } from "@/lib/format";
import { monthBounds, monthLabel, validMonth } from "@/lib/finance";
import { requirePartner } from "@/lib/partnerPortal";
import { partnerStatement } from "@/lib/partnerStatement";
import { PageHead, Card, Stat, Table, Empty } from "@/components/ui";
import { PrintButton } from "@/app/servis-formu/[id]/print";

export default async function OrtakCari({ searchParams }: { searchParams: Promise<{ ay?: string }> }) {
  const { partner } = await requirePartner();
  const month = validMonth((await searchParams).ay);
  const b = monthBounds(month);
  const st = (await partnerStatement(partner.id, month))!;
  const bal = st.balance;
  return (
    <>
      <PageHead title="Cari hesap" sub="Firmanın aldığı tahsilat (+), firma payı (−) ve ödeşmeler. Bakiye artıysa firma size, eksiyse siz firmaya borçlusunuz."><PrintButton /></PageHead>
      <div className="inline noprint" style={{ marginBottom: 12 }}>
        <Link className="btn sm" href={`/ortak/cari?ay=${b.prev}`}>‹</Link><b>{monthLabel(month)}</b><Link className="btn sm" href={`/ortak/cari?ay=${b.next}`}>›</Link>
      </div>
      <div className="g4" style={{ marginBottom: 12 }}>
        <Stat color={bal >= 0 ? "aqua" : "red"} label="Güncel bakiye" value={Math.abs(bal) < 0.005 ? "Kapalı" : bal > 0 ? `Firma borçlu ${tl(bal)}` : `Siz borçlusunuz ${tl(-bal)}`} />
        <Stat label="Dönem başı" value={tl(st.start)} />
        <Stat label="Dönem sonu" value={tl(st.end)} />
        <Stat color="green" label="Bu ay yapılan servis" value={st.jobs.length} />
      </div>
      <Card title="Bu ay yapılan servisler">
        {st.jobs.length ? (
          <Table head={["Tarih", "Servis", "Müşteri", "Servis türü", "Tutar", "Firma aldı", "Siz aldınız", "Kalan", "Firma payı"]} foot={<tr><th colSpan={4}>Toplam</th><th className="r">{tl(st.totals.total)}</th><th className="r">{tl(st.totals.us)}</th><th className="r">{tl(st.totals.them)}</th><th className="r">{tl(st.totals.remaining)}</th><th className="r">{tl(st.totals.share)}</th></tr>}>
            {st.jobs.map((j) => <tr key={j.id}><td>{d(j.doneAt)}</td><td><Link href={`/ortak/isler/${j.id}`}>{j.orderNo}</Link></td><td>{j.customer}</td><td>{j.what}</td><td className="r">{tl(j.total)}</td><td className="r">{tl(j.us)}</td><td className="r">{tl(j.them)}</td><td className="r">{tl(j.remaining)}</td><td className="r">{j.share ? tl(j.share) : "girilmedi"}</td></tr>)}
          </Table>
        ) : <Empty>Bu ay yapılan servis yok.</Empty>}
      </Card>
      <Card title="Hesap hareketleri">
        {st.moves.length ? (
          <Table head={["Tarih", "Hareket", "Açıklama", "Tutar"]}>
            {st.moves.map((m, i) => <tr key={i}><td>{d(m.at)}</td><td>{m.label === "Bizim tahsilat" ? "Firmanın aldığı tahsilat" : m.label === "Firma hakedişi" ? "Firma payı" : m.label === "Ödeme yaptık" ? "Firma size ödedi" : m.label === "Ödeme aldık" ? "Siz firmaya ödediniz" : m.label}</td><td>{m.note}</td><td className="r">{tl(m.amount)}</td></tr>)}
          </Table>
        ) : <Empty>Bu ay hareket yok.</Empty>}
      </Card>
    </>
  );
}
