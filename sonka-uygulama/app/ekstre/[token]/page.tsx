// Paylaşılan cari ekstre (oturum gerekmez; imzalı, süreli, salt-okunur bağlantı).
import type { Metadata } from "next";
import { companyInfo } from "@/lib/quoteData";
import { d, tl } from "@/lib/format";
import { cariText } from "@/lib/cari-core";
import { Table } from "@/components/ui";
import { cariStatement, readStatementToken } from "@/lib/cari-statement";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Hesap ekstresi", robots: { index: false, follow: false }, referrer: "no-referrer" };

const WRAP: React.CSSProperties = { maxWidth: 820, margin: "0 auto", padding: "18px 12px 40px" };
const MUTED: React.CSSProperties = { color: "#6b7785", fontSize: 12.75 };

export default async function PublicEkstre({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const co = await companyInfo();
  const cid = await readStatementToken(token);
  const s = cid ? await cariStatement(cid) : null;
  const head = <header style={{ marginBottom: 12 }}><h2 style={{ margin: 0 }}>{co.name}</h2>{co.phones[0] && <div style={MUTED}>{co.phones[0]}</div>}</header>;
  if (!s) return <main style={WRAP}>{head}<div className="warnbox">Ekstre bağlantısının süresi dolmuş, bağlantı iptal edilmiş ya da geçersiz. Yeni bağlantı için firmayla görüşün.</div></main>;
  return (
    <main style={WRAP}>
      {head}
      <div className="card">
        <h3 style={{ marginTop: 0 }}>{s.c.name} · cari hesap ekstresi</h3>
        <p>Bugünkü bakiye: <b>{cariText(s.balance)}</b> <span style={MUTED}>((B) firmamıza borçlu, (A) firmamızdan alacaklı)</span></p>
        <Table head={["Tarih", "Vade", "İşlem", "Belge", <span key="b" className="r">Borç</span>, <span key="a" className="r">Alacak</span>, <span key="k" className="r">Bakiye</span>]}>
          {s.lines.map((l) => (
            <tr key={l.id}><td>{d(l.date)}</td><td>{l.dueDate ? d(l.dueDate) : ""}</td><td>{l.kindLabel}</td><td>{l.docNo ?? ""}</td><td className="r">{l.debit ? tl(l.debit) : ""}</td><td className="r">{l.credit ? tl(l.credit) : ""}</td><td className="r">{cariText(l.run)}</td></tr>
          ))}
        </Table>
        <p style={MUTED}>Bu sayfa bilgilendirme amaçlıdır ve kısa süre geçerlidir.</p>
      </div>
    </main>
  );
}
