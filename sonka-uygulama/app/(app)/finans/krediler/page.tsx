import Link from "next/link";
import { FIN_TAB_GROUPS } from "@/lib/menu";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, tl } from "@/lib/format";
import { finTabs } from "@/lib/finance";
import { PageHead, Card, SubTabs, Table, Empty, Badge } from "@/components/ui";
import { LoanForm } from "./form";
import { loans } from "./query";

type SP = Record<string, string | undefined>;

/** Banka kredileri (Wolvox BANKA_KREDI_KUL): kullanım, taksit planı, ödeme, kredi raporu. */
export default async function Krediler({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requirePerm("finance.allCash");
  const sp = await searchParams;
  const durum = sp.durum === "kapali" ? false : sp.durum === "tumu" ? undefined : true;
  const [rows, banks] = await Promise.all([
    loans(durum),
    db.bankAccount.findMany({ where: { kind: { not: "KREDI_KARTI" }, closedAt: null, currency: "TRY" }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  const totLeft = rows.reduce((s, r) => s + r.leftPrincipal, 0), totLeftAll = rows.reduce((s, r) => s + r.leftTotal, 0);
  const in30 = rows.flatMap((r) => r.l.installments.filter((i) => !i.paidAt && !i.cancelledAt && i.dueDate.getTime() < Date.now() + 30 * 86400000)).reduce((s, i) => s + Number(i.total), 0);
  const tab = (k: string, l: string) => <Link className={(sp.durum ?? "") === k ? "on" : ""} href={k ? `/finans/krediler?durum=${k}` : "/finans/krediler"}>{l}</Link>;
  return (
    <>
      <PageHead title="Krediler" sub="Bankadan kullanılan krediler ve taksitleri. Kullanımda para seçilen hesaba girer, taksit ödemesinde anapara ve faiz ayrı satırla çıkar.">
        <a className="btn" href={`/finans/krediler/disa-aktar${sp.durum ? `?durum=${sp.durum}` : ""}`}>Excel&apos;e aktar</a>
      </PageHead>
      <SubTabs items={finTabs(u)} groups={FIN_TAB_GROUPS} active="/finans/krediler" />
      <div className="grid g3" style={{ marginBottom: 14 }}>
        <div className="stat"><div className="v">{tl(totLeft)}</div><div className="l">Kalan anapara</div></div>
        <div className="stat"><div className="v">{tl(totLeftAll)}</div><div className="l">Kalan toplam borç (faiz ve vergi dahil)</div></div>
        <div className="stat"><div className="v">{tl(in30)}</div><div className="l">30 gün içinde ödenecek (gecikenler dahil)</div></div>
      </div>
      <Card title="Kredi raporu" right={<span className="pills">{tab("", "Açık")}{tab("kapali", "Kapanan")}{tab("tumu", "Tümü")}</span>}>
        {rows.length === 0 ? <Empty>{sp.durum ? "Kredi yok." : "Henüz kredi yok. Bankadan çekilen krediler aşağıdaki Yeni kredi bölümünden eklenir."}</Empty> : (
          <Table head={["Kredi", "Banka", "Kullanım", <span key="a" className="r">Anapara</span>, "Taksit", <span key="o" className="r">Ödenen</span>, <span key="k" className="r">Kalan</span>, "Sıradaki taksit"]} foot={`${rows.length} kredi`}>
            {rows.map(({ l, paidCount, paidTotal, leftTotal, overdue, next, early }) => (
              <tr key={l.id}>
                <td><Link href={`/finans/krediler/${l.id}`}>{l.name}</Link>{l.loanNo ? <span className="small muted"> · {l.loanNo}</span> : null}</td>
                <td>{l.bankAccount.name}</td>
                <td>{d(l.startDate)}</td>
                <td className="r">{tl(l.principal)}</td>
                <td>{paidCount} / {l.installmentCount}{overdue ? <> <Badge kind="bad">{overdue} gecikmiş</Badge></> : null}</td>
                <td className="r">{tl(paidTotal)}</td>
                <td className="r">{tl(leftTotal)}</td>
                <td>{next ? `${d(next.dueDate)} · ${tl(next.total)}` : <Badge kind="ok">{early ? "Erken kapandı" : "Kapandı"}</Badge>}</td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
      <details className="card">
        <summary><b>Yeni kredi</b></summary>
        {banks.length === 0 ? <p className="small">Önce Muhasebe → Bankalar'dan TL banka hesabı ekleyin.</p> : (
          <LoanForm banks={banks} />
        )}
      </details>
    </>
  );
}
