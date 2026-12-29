import Link from "next/link";
import { FIN_TAB_GROUPS } from "@/lib/menu";
import { can, requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, tl } from "@/lib/format";
import { finTabs } from "@/lib/finance";
import { receivables } from "@/lib/ledger";
import { FEATURES } from "@/lib/features";
import { technicians } from "@/lib/wo";
import { PageHead, Card, SubTabs, Table, Empty } from "@/components/ui";
import { Submit } from "@/components/client";
import { assignCollector } from "@/app/actions/workorders";
import { FaturaBekleyenler } from "./fatura";
import { KeepForm } from "@/components/keep-form";

/**
 * [Müşteri isteği, 2026-12-17] Bekleyenler: faturası kesilmemiş ve parası alınmamış işler tek yerde.
 * Fatura sekmesi eski "Fatura kesilecekler"in yerini alır; tahsilat sekmesinde "Parayı kim alacak" seçilir
 * (seçilen teknisyenin ana sayfasındaki "Tahsilat bekleyenler" aynen çalışır).
 */
export default async function Bekleyenler({ searchParams }: { searchParams: Promise<{ sekme?: string; q?: string }> }) {
  const u = await requirePerm("invoice.mark", "invoice.view", "invoice.draft", "invoice.issue", "finance.receivables", "workorders.collect");
  const sp = await searchParams;
  const canInv = can(u, "invoice.mark", "invoice.view", "invoice.draft", "invoice.issue");
  const canCol = can(u, "finance.receivables", "workorders.collect");
  const tab = sp.sekme === "tahsilat" && canCol ? "tahsilat" : sp.sekme === "fatura" && canInv ? "fatura" : canInv ? "fatura" : "tahsilat";
  const [invCount, rec] = await Promise.all([
    canInv ? Promise.all([db.workOrder.count({ where: { invoiceStatus: "PENDING", status: { not: "CANCELLED" } } }), db.sale.count({ where: { invoiceStatus: "PENDING", cancelledAt: null } })]).then(([a, b]) => a + b) : Promise.resolve(0),
    canCol ? receivables() : Promise.resolve(null),
  ]);
  const colCount = rec ? rec.woRows.length + rec.saleRows.length : 0;
  const tabs: [string, string][] = [
    ...(canInv ? [["/finans/bekleyenler?sekme=fatura", `Faturası kesilmeyenler (${invCount})`] as [string, string]] : []),
    ...(canCol ? [["/finans/bekleyenler?sekme=tahsilat", `Tahsilatı bekleyenler (${colCount})`] as [string, string]] : []),
  ];
  return (
    <>
      <PageHead title="Fatura bekleyenler" sub="Faturası kesilmemiş ve parası alınmamış servisler. Biten servis faturası kesilene, parası alınana kadar burada durur." />
      <SubTabs items={finTabs(u)} groups={FIN_TAB_GROUPS} active="/finans/bekleyenler" />
      <SubTabs items={tabs} active={`/finans/bekleyenler?sekme=${tab}`} />
      {tab === "fatura" ? <FaturaBekleyenler me={u} q={sp.q} /> : rec ? <TahsilatBekleyenler canAssign={can(u, "finance.receivables")} rec={rec} /> : null}
    </>
  );
}

async function TahsilatBekleyenler({ canAssign, rec }: { canAssign: boolean; rec: Awaited<ReturnType<typeof receivables>> }) {
  const techs = await technicians();
  const techName = new Map(techs.map((t) => [t.id, t.name]));
  const total = rec.total;
  return (
    <Card>
      <div className="row-between"><span className="small muted">&quot;Parayı kim alacak&quot; seçilen personel servisi ana sayfasında &quot;Tahsilat bekleyenler&quot;de görür; kalan alınınca kendiliğinden düşer.</span><span className="small muted">{rec.woRows.length + rec.saleRows.length} kayıt · {tl(total)}</span></div>
      {!rec.woRows.length && !rec.saleRows.length ? <Empty>Parası alınmamış servis ya da satış yok.</Empty> : (
        <Table head={["Servis / satış", "Tarih", "Müşteri", <span key="t" className="r">Tutar</span>, <span key="a" className="r">Alınan</span>, <span key="k" className="r">Kalan</span>, "Parayı kim alacak", ""]}>
          {rec.woRows.map((w) => {
            const partner = FEATURES.partner && !!w.partnerId;
            return (
              <tr key={w.id}>
                <td><Link href={`/is-emirleri/${w.id}`}>Servis #{w.orderNo}</Link>{w.service ? <div className="small muted">{w.service.name}</div> : null}</td>
                <td>{d(w.doneAt)}</td>
                <td><Link href={`/musteriler/${w.customer.id}`}>{w.customer.name}</Link></td>
                <td className="r">{tl(w.totalAmount)}</td>
                <td className="r">{tl(w.paid)}</td>
                <td className="r"><b>{tl(w.remaining)}</b></td>
                <td>{partner ? <span className="small muted">Partner tahsil eder</span> : canAssign ? (
                  <KeepForm action={assignCollector} className="inline"><input type="hidden" name="ids" value={w.id} />
                    <select name="collectorId" defaultValue={w.collectorId ?? ""} aria-label="Parayı kim alacak"><option value="">Merkez (ofis)</option>{techs.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
                    <Submit className="sm">Kaydet</Submit>
                  </KeepForm>
                ) : w.collectorId ? techName.get(w.collectorId) ?? "Personel" : "Merkez (ofis)"}</td>
                <td><Link className="btn sm primary" href={`/is-emirleri/${w.id}#tahsilat`}>Tahsilat al</Link></td>
              </tr>
            );
          })}
          {rec.saleRows.map((s) => (
            <tr key={s.id}>
              <td><Link href={`/satis/${s.id}`}>Satış #{s.saleNo}</Link></td>
              <td>{d(s.createdAt)}</td>
              <td>{s.customer ? <Link href={`/musteriler/${s.customer.id}`}>{s.customer.name}</Link> : "Müşteri seçilmedi"}</td>
              <td className="r">{tl(s.total)}</td>
              <td className="r">{tl(s.paid)}</td>
              <td className="r"><b>{tl(s.remaining)}</b></td>
              <td><span className="small muted">Mağaza</span></td>
              <td><Link className="btn sm primary" href={`/satis/${s.id}#tahsil`}>Tahsilat al</Link></td>
            </tr>
          ))}
        </Table>
      )}
    </Card>
  );
}
