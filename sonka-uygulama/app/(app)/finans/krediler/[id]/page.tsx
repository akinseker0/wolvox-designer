import Link from "next/link";
import { FIN_TAB_GROUPS } from "@/lib/menu";
import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, isoDate, n, tl } from "@/lib/format";
import { finTabs, payoutSources } from "@/lib/finance";
import { PageHead, Card, SubTabs, Table, Badge, F } from "@/components/ui";
import { Submit } from "@/components/client";
import { deleteLoan, payLoanInstallment, saveLoanInstallment, undoLoanEarlyClose, undoLoanInstallment } from "@/app/actions/bank";
import { EarlyCloseForm } from "../form";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

export default async function KrediDetay({ params }: { params: Promise<{ id: string }> }) {
  const u = await requirePerm("finance.allCash");
  const { id } = await params;
  const l = await db.bankLoan.findUnique({ where: { id }, include: { bankAccount: { select: { id: true, name: true } }, installments: { orderBy: { no: "asc" } } } });
  if (!l) notFound();
  const sources = (await payoutSources()).filter((s) => s.id.startsWith("bank:") || s.id.startsWith("box:"));
  const path = `/finans/krediler/${id}`;
  const paid = l.installments.filter((i) => i.paidAt);
  const left = l.installments.filter((i) => !i.paidAt && !i.cancelledAt);
  const early = l.installments.find((i) => i.earlyClose);
  const sum = (a: typeof l.installments, k: "principal" | "interest" | "tax" | "total") => a.reduce((s, i) => s + n(i[k]), 0);
  const plan = l.installments.filter((i) => !i.earlyClose);
  const now = Date.now();
  return (
    <>
      <PageHead title={l.name} sub={`${l.bankAccount.name}${l.loanNo ? ` · ${l.loanNo}` : ""} · kullanım ${d(l.startDate)}${l.annualRate != null ? ` · yıllık %${n(l.annualRate)}` : ""}`}>
        <Link className="btn" href="/finans/krediler">Tüm krediler</Link>
      </PageHead>
      <SubTabs items={finTabs(u)} groups={FIN_TAB_GROUPS} active="/finans/krediler" />
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <div className="stat"><div className="v">{tl(l.principal)}</div><div className="l">Anapara</div></div>
        <div className="stat"><div className="v">{tl(n(l.interest) + n(l.tax) + n(l.fee))}</div><div className="l">Faiz, vergi ve masraf</div></div>
        <div className="stat"><div className="v pos">{tl(sum(paid, "total"))}</div><div className="l">Ödenen ({paid.filter((i) => !i.earlyClose).length} taksit{early ? " ve erken kapatma" : ""})</div></div>
        <div className="stat"><div className="v">{tl(sum(left, "total"))}</div><div className="l">Kalan ({left.length} taksit, anapara {tl(sum(left, "principal"))})</div></div>
      </div>
      <Card title="Taksitler">
        <Table head={["No", "Vade", <span key="a" className="r">Anapara</span>, <span key="f" className="r">Faiz</span>, <span key="v" className="r">Vergi</span>, <span key="t" className="r">Taksit</span>, "Durum", ""]}>
          {l.installments.map((i) => (
            <tr key={i.id}>
              <td>{i.earlyClose ? "Kapatma" : i.no}</td>
              <td>{d(i.dueDate)}</td>
              <td className="r">{tl(i.principal)}</td>
              <td className="r">{tl(i.interest)}</td>
              <td className="r">{tl(i.tax)}</td>
              <td className="r"><b>{tl(i.total)}</b></td>
              <td>{i.earlyClose ? <Badge kind="ok">Erken kapatıldı {d(i.paidAt)}</Badge> : i.cancelledAt ? <Badge kind="">Erken kapatmayla kapandı</Badge> : i.paidAt ? <Badge kind="ok">Ödendi {d(i.paidAt)}</Badge> : i.dueDate.getTime() < now ? <Badge kind="bad">Gecikti</Badge> : <Badge kind="">Bekliyor</Badge>}</td>
              <td><div className="actions">
                {i.earlyClose ? (
                  <KeepForm action={undoLoanEarlyClose}><input type="hidden" name="id" value={l.id} /><Submit className="sm danger" confirm="Erken kapatma geri alınsın mı? Ödeme ters hareketle kapanır, taksitler yeniden açılır.">Geri al</Submit></KeepForm>
                ) : i.cancelledAt ? null : i.paidAt && early ? null : i.paidAt ? (
                  <KeepForm action={undoLoanInstallment}><input type="hidden" name="id" value={i.id} /><input type="hidden" name="back" value={path} /><Submit className="sm danger" confirm="Taksit ödemesi geri alınsın mı?">Geri al</Submit></KeepForm>
                ) : (
                  <details>
                    <summary className="btn sm">Öde / düzelt</summary>
                    <KeepForm action={payLoanInstallment} className="form-grid" style={{ marginTop: 8 }}>
                      <input type="hidden" name="id" value={i.id} /><input type="hidden" name="back" value={path} />
                      <F label="Ödeme yeri"><select name="source" defaultValue={`bank:${l.bankAccount.id}`}>{sources.map((s) => <option key={s.id} value={s.id}>{s.label} · {tl(s.balance)}</option>)}</select></F>
                      <F label="Tarih"><input name="date" type="date" defaultValue={isoDate(new Date())} /></F>
                      <div className="wide"><Submit className="primary sm">{tl(i.total)} öde</Submit></div>
                    </KeepForm>
                    <KeepForm action={saveLoanInstallment} className="form-grid" style={{ marginTop: 8 }}>
                      <input type="hidden" name="id" value={i.id} /><input type="hidden" name="back" value={path} />
                      <F label="Vade"><input name="dueDate" type="date" defaultValue={isoDate(i.dueDate)} /></F>
                      <F label="Anapara"><NumInput kind="money" name="principal" min="0" defaultValue={n(i.principal)} /></F>
                      <F label="Faiz"><NumInput kind="money" name="interest" min="0" defaultValue={n(i.interest)} /></F>
                      <F label="Vergi"><NumInput kind="money" name="tax" min="0" defaultValue={n(i.tax)} /></F>
                      <div className="wide"><Submit className="sm">Taksiti düzelt</Submit></div>
                    </KeepForm>
                  </details>
                )}
              </div></td>
            </tr>
          ))}
        </Table>
        <p className="small muted">Plandaki toplam anapara {tl(sum(plan, "principal"))}, faiz {tl(sum(plan, "interest"))}, vergi {tl(sum(plan, "tax"))}.{Math.abs(sum(plan, "principal") - n(l.principal)) > 0.009 ? " Taksitlerdeki anapara toplamı kredi anaparasından farklı." : ""}</p>
      </Card>
      {left.length ? (
        <details className="card">
          <summary><b>Erken kapatma</b> <span className="small muted">bugün kapatılırsa ödenecek tutar</span></summary>
          <EarlyCloseForm id={l.id} startDate={l.startDate.toISOString()} defaultSource={`bank:${l.bankAccount.id}`} sources={sources.map((s) => ({ id: s.id, label: `${s.label} · ${tl(s.balance)}` }))}
            installments={l.installments.filter((i) => !i.earlyClose).map((i) => ({ no: i.no, dueDate: i.dueDate.toISOString(), principal: n(i.principal), interest: n(i.interest), tax: n(i.tax), open: !i.paidAt && !i.cancelledAt }))} />
        </details>
      ) : null}
      {l.note ? <Card title="Not"><p>{l.note}</p></Card> : null}
      {!paid.length ? <KeepForm action={deleteLoan}><input type="hidden" name="id" value={l.id} /><Submit className="danger" confirm="Kredi silinsin mi? Kullanım girişi ters hareketle kapatılır.">Krediyi sil</Submit></KeepForm> : null}
    </>
  );
}
