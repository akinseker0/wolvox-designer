import Link from "next/link";
import { FIN_TAB_GROUPS } from "@/lib/menu";
import { can, requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, tl } from "@/lib/format";
import { finTabs, monthLabel, payoutSources, validMonth } from "@/lib/finance";
import { partnerStatement } from "@/lib/partnerStatement";
import { getSetting } from "@/lib/settings";
import { PageHead, Card, SubTabs, Stat, Table, Empty } from "@/components/ui";
import { Submit } from "@/components/client";
import { savePartnerSettlement } from "@/app/actions/finance";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

export default async function PartnerOzet({ searchParams }: { searchParams: Promise<{ partner?: string; ay?: string }> }) {
  const u = await requirePerm("finance.reports", "partners.manage");
  const sp = await searchParams;
  const month = validMonth(sp.ay);
  const partners = await db.partner.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });
  const pid = sp.partner && partners.some((p) => p.id === sp.partner) ? sp.partner : partners[0]?.id;
  const st = pid ? await partnerStatement(pid, month) : null;
  const [sources, company] = await Promise.all([payoutSources(), getSetting<string>("companyName", "Firma")]);
  const balText = (v: number) => (Math.abs(v) < 0.005 ? "Hesap kapalı (borç / alacak yok)" : v > 0 ? `Borcumuz ${tl(v)}` : `Alacağımız ${tl(-v)}`);
  const mail = st ? `mailto:${st.partner.email ?? ""}?subject=${encodeURIComponent(`${company} · ${monthLabel(month)} hesap özeti`)}&body=${encodeURIComponent(
    `Merhaba,\n\n${monthLabel(month)} hesap özeti:\nİş sayısı: ${st.jobs.length}\nToplam servis tutarı: ${tl(st.totals.total)}\nTahsil edilen: ${tl(st.totals.us + st.totals.them)}\nMüşterilerin kalan borcu: ${tl(st.totals.remaining)}\nFirma hakedişi: ${tl(st.totals.share)}\nGüncel bakiye: ${balText(st.balance)}\n\n${company}`)}` : "";
  return (
    <>
      <PageHead title="Partner hesap özeti" sub="Partner servisleri, firma hakedişi ve cari hareketler." />
      <SubTabs items={finTabs(u)} groups={FIN_TAB_GROUPS} active="/finans/partner-ozet" />
      <Card>
        <form className="inline" action="/finans/partner-ozet">
          <label className="f">Partner<select name="partner" defaultValue={pid ?? ""}>{partners.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
          <label className="f">Ay<input type="month" name="ay" defaultValue={month} /></label>
          <button>Filtrele</button>
          {st ? (
            <span className="inline" style={{ marginLeft: "auto" }}>
              <a className="btn" target="_blank" href={`/partner-ekstre/${st.partner.id}?ay=${month}`}>PDF / Yazdır</a>
              {can(u, "finance.export") ? <a className="btn" href={`/finans/partner-ozet/disa-aktar?partner=${st.partner.id}&ay=${month}`}>Excel&apos;e aktar</a> : null}
              <a className="btn" href={mail}>E-posta hazırla</a>
            </span>
          ) : null}
        </form>
        {st && !st.partner.email ? <p className="small warn">Partnerin e-posta adresi yok; <Link href="/ayarlar/partnerler">partner ayarlarından</Link> eklenebilir.</p> : null}
      </Card>
      {!st ? <Card><Empty>Partner tanımlı değil.</Empty></Card> : (
        <>
          <div className="warnbox" style={{ fontSize: 15 }}><b>{balText(st.balance)}</b> <span className="small muted">· Personelimizin partner işlerinde aldığı tahsilat (+), firma hakedişi (−), ödeşmeler (±).</span></div>
          <div className="grid g3" style={{ marginBottom: 14 }}>
            <Stat color="blue" label="Servis sayısı" value={String(st.jobs.length)} />
            <Stat color="orange" label="Toplam servis tutarı" value={tl(st.totals.total)} />
            <Stat color="red" label="Müşterilerin kalan borcu" value={tl(st.totals.remaining)} />
            <Stat color="purple" label="Firma hakedişi" value={tl(st.totals.share)} />
            <Stat color="green" label="Bizim tahsil ettiğimiz" value={tl(st.totals.us)} />
            <Stat color="aqua" label="Partnerin tahsil ettiği" value={tl(st.totals.them)} />
          </div>
          <p className="small muted">{monthLabel(month)}: müşterilerden tahsil edilen {tl(st.totals.us + st.totals.them)}</p>
          <Card title="Servisler">
            {st.jobs.length === 0 ? <Empty>Bu ay partner servisi yok.</Empty> : (
              <Table head={["Tarih", "Servis", "Müşteri", "İlçe", "Hizmet / işlemler", <span key="1" className="r">Tutar</span>, <span key="2" className="r">Biz aldık</span>, <span key="3" className="r">Partner aldı</span>, <span key="4" className="r">Kalan</span>, <span key="5" className="r">Firma hakedişi</span>]}>
                {st.jobs.map((j) => (
                  <tr key={j.id}>
                    <td>{d(j.doneAt)}</td><td><Link href={`/is-emirleri/${j.id}`}>{j.orderNo}</Link></td><td>{j.customer}</td><td>{j.district}</td><td>{j.what}</td>
                    <td className="r">{tl(j.total)}</td><td className="r">{tl(j.us)}</td><td className="r">{tl(j.them)}</td><td className="r">{tl(j.remaining)}</td><td className="r">{j.shareSet ? tl(j.share) : <span className="muted">girilmedi</span>}</td>
                  </tr>
                ))}
              </Table>
            )}
          </Card>
          <Card title={`Cari hareketler · ${monthLabel(month)}`} right={<span className="small">Dönem başı {tl(st.start)} · dönem sonu {tl(st.end)}</span>}>
            {st.moves.length === 0 ? <Empty>Bu ay cari hareket yok.</Empty> : (
              <Table head={["Tarih", "Hareket", "Açıklama", <span key="b" className="r">Borcumuz (+) / alacağımız (−)</span>]}>
                {st.moves.map((m, i) => <tr key={i}><td>{d(m.at)}</td><td>{m.label}</td><td>{m.note}</td><td className={`r ${m.amount < 0 ? "neg" : "pos"}`}>{tl(m.amount)}</td></tr>)}
              </Table>
            )}
          </Card>
          <Card title="Ödeşme kaydı">
            <KeepForm action={savePartnerSettlement} className="form-grid">
              <input type="hidden" name="partnerId" value={st.partner.id} />
              <label className="f">İşlem<select name="direction" defaultValue="BIZ_ODEDIK"><option value="BIZ_ODEDIK">{st.partner.name} firmasına ödeme yaptık</option><option value="BIZ_ALDIK">{st.partner.name} firmasından ödeme aldık</option></select></label>
              <label className="f">Tutar<NumInput kind="money" name="amount" min="0.01" required /></label>
              <label className="f">Kasa / banka<select name="source" required defaultValue={sources[0]?.id ?? ""}>{sources.map((s) => <option key={s.id} value={s.id}>{s.label} ({tl(s.balance)})</option>)}</select></label>
              <label className="f">Açıklama<input name="note" placeholder="Örn. Ekim mahsubu" /></label>
              <div className="wide"><Submit className="primary">Kaydet</Submit></div>
            </KeepForm>
          </Card>
        </>
      )}
    </>
  );
}
