import Link from "next/link";
import { FIN_TAB_GROUPS } from "@/lib/menu";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { tl } from "@/lib/format";
import { finTabs } from "@/lib/finance";
import { SOURCE_LABEL } from "@/lib/salesReport";
import { MAX_CODE } from "@/lib/customerGroups";
import { PageHead, Card, SubTabs, Stat, Table, Empty } from "@/components/ui";
import { buildReport, fmt, qsOf, readSp, TABS, type SP } from "./query";


/** [WOLVOX] Satış analizleri: ürüne, kategoriye, markaya, müşteriye, müşteri grubuna ve aya göre satış; ürün bazında kâr. */
export default async function SatisRaporu({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requirePerm("reports.sales");
  const sp = readSp(await searchParams);
  const profit = can(u, "reports.salesProfit");
  const canExport = can(u, "finance.export");
  if (sp.olcu === "kar" && !profit) delete sp.olcu;
  const [{ tab, rep, totals: t, range, data }, cats, brands] = await Promise.all([
    buildReport(sp, profit),
    db.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    db.brand.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  const base = { ...sp, bas: range.bas, bit: range.bit };
  const href = (over: Record<string, string | undefined>) => `/finans/satis-raporu?${qsOf(base, over)}`;
  const drillHref = (dr: Record<string, string>) => href({ ...dr, tab: "satirlar" });
  const pickedCustomer = sp.musteri && sp.musteri !== "CARISIZ" ? data.customer.get(sp.musteri)?.name ?? "Seçili müşteri" : sp.musteri === "CARISIZ" ? "Carisiz faturalar" : null;
  const pickedItem = sp.urun ? data.lines.find((l) => l.itemKey === sp.urun)?.itemName ?? "Seçili ürün" : null;
  const exp = (bicim?: string) => `/finans/satis-raporu/disa-aktar?${qsOf(base, { tab, bicim })}`;
  return (
    <>
      <PageHead title="Satış raporları" sub={`${range.bas.split("-").reverse().join(".")} – ${range.bit.split("-").reverse().join(".")} · Kesilen satış faturalarından; iade faturaları düşülür. Faturası kesilmemiş servisler ve satışlar sayılmaz.`}>
        {canExport ? <a className="btn" href={exp()}>Excel</a> : null}
        {canExport ? <a className="btn" href={exp("pdf")} target="_blank" rel="noreferrer">PDF</a> : null}
      </PageHead>
      <SubTabs items={finTabs(u)} groups={FIN_TAB_GROUPS} active="/finans/satis-raporu" />
      <Card>
        <form className="inline" method="get">
          <input type="hidden" name="tab" value={tab} />
          {sp.musteri ? <input type="hidden" name="musteri" value={sp.musteri} /> : null}
          {sp.urun ? <input type="hidden" name="urun" value={sp.urun} /> : null}
          <label className="f">Başlangıç<input type="date" name="bas" defaultValue={range.bas} /></label>
          <label className="f">Bitiş<input type="date" name="bit" defaultValue={range.bit} /></label>
          <label className="f">Fatura<select name="belge" defaultValue={sp.belge ?? ""}><option value="">Satış ve iade</option><option value="SATIS">Yalnız satış</option><option value="IADE">Yalnız iade</option></select></label>
          <label className="f">Kaynak<select name="kaynak" defaultValue={sp.kaynak ?? ""}><option value="">Hepsi</option>{Object.entries(SOURCE_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
          {data.groups.length ? <label className="f">Müşteri grubu<select name="mgrup" defaultValue={sp.mgrup ?? ""}><option value="">Hepsi</option><option value="-">Grupsuz</option>{data.groups.map((g) => <option key={g.id} value={g.id}>{g.path}</option>)}</select></label> : null}
          <label className="f">Tür<select name="tur" defaultValue={sp.tur ?? ""}><option value="">Ürün ve hizmet</option><option value="URUN">Yalnız ürün</option><option value="HIZMET">Yalnız hizmet</option></select></label>
          {cats.length ? <label className="f">Kategori<select name="kat" defaultValue={sp.kat ?? ""}><option value="">Hepsi</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label> : null}
          {brands.length ? <label className="f">Marka<select name="marka" defaultValue={sp.marka ?? ""}><option value="">Hepsi</option>{brands.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label> : null}
          <label className="f">Ürün / hizmet<input name="q" defaultValue={sp.q ?? ""} placeholder="Ad ya da kod" /></label>
          <label className="f">Özel kod 1<input name="ok1" defaultValue={sp.ok1 ?? ""} maxLength={MAX_CODE} style={{ width: 110 }} /></label>
          <label className="f">Özel kod 2<input name="ok2" defaultValue={sp.ok2 ?? ""} maxLength={MAX_CODE} style={{ width: 110 }} /></label>
          <label className="f">Özel kod 3<input name="ok3" defaultValue={sp.ok3 ?? ""} maxLength={MAX_CODE} style={{ width: 110 }} /></label>
          {tab === "grup" ? <label className="f">Kademe<select name="seviye" defaultValue={sp.seviye ?? "1"}><option value="1">Grup</option><option value="2">Ara grup</option><option value="3">Alt grup</option></select></label> : null}
          {tab === "aylik" ? <label className="f">Satırlar<select name="satir" defaultValue={sp.satir ?? "urun"}><option value="urun">Ürün / hizmet</option><option value="musteri">Müşteri</option><option value="grup">Müşteri grubu</option><option value="kategori">Kategori</option></select></label> : null}
          {tab === "aylik" ? <label className="f">Değer<select name="olcu" defaultValue={sp.olcu ?? "net"}><option value="net">Satış (KDV hariç)</option><option value="gross">Satış (KDV dahil)</option><option value="qty">Miktar</option>{profit ? <option value="kar">Brüt kâr</option> : null}</select></label> : null}
          <button className="primary">Göster</button>
          <Link className="btn" href={`/finans/satis-raporu?tab=${tab}`}>Temizle</Link>
        </form>
        {pickedCustomer || pickedItem ? (
          <p className="small" style={{ marginTop: 8 }}>
            Süzülen: {pickedCustomer ? <><b>{pickedCustomer}</b> <Link href={href({ musteri: undefined })}>kaldır</Link></> : null}
            {pickedCustomer && pickedItem ? " · " : null}
            {pickedItem ? <><b>{pickedItem}</b> <Link href={href({ urun: undefined })}>kaldır</Link></> : null}
          </p>
        ) : null}
      </Card>

      <div className={`grid ${profit ? "g4" : "g3"}`} style={{ marginBottom: 14 }}>
        <Stat color="blue" label={`Satış (KDV hariç) · ${t.docs} fatura`} value={tl(t.net)} />
        <Stat color="aqua" label={`KDV dahil · KDV ${tl(t.vat)}`} value={tl(t.gross)} />
        {profit ? <Stat color="orange" label="Alış maliyeti" value={tl(t.cost)} /> : null}
        {profit ? <Stat color={t.profit < 0 ? "red" : "green"} label={`Brüt kâr · kâr oranı %${t.rate.toLocaleString("tr-TR")}`} value={tl(t.profit)} /> : <Stat color="purple" label="İadeler (KDV hariç)" value={tl(Math.abs(t.returns))} />}
      </div>
      {profit && t.missing ? <div className="warnbox">{t.missing} satırda ürünün alış maliyeti bilinmiyor; bu satırların maliyeti 0 sayıldı. Ürün kartına alış fiyatı girilince ya da alış faturası işlenince maliyet görünür.</div> : null}

      <div className="tabs">{TABS.map(([k, l]) => <Link key={k} href={href({ tab: k })} className={tab === k ? "on" : ""}>{l}</Link>)}</div>

      <Card title={rep.title}>
        {rep.rows.length === 0 ? <Empty>{rep.note && tab === "aylik" ? rep.note : "Bu süzgeçte satış yok."}</Empty> : (
          <Table sort head={rep.cols.map((c, i) => (c.num ? <span key={i} className="r">{c.h}</span> : c.h))} foot={rep.foot ? <tr>{rep.foot.map((v, i) => <td key={i} className={rep.cols[i]?.num ? "r" : ""}><b>{fmt(v, rep.cols[i] ?? { h: "" })}</b></td>)}</tr> : undefined}>
            {rep.rows.map((r, ri) => (
              <tr key={ri}>
                {r.cells.map((v, i) => {
                  const c = rep.cols[i];
                  if (i === 0 && tab !== "satirlar") return (
                    <td key={i}>
                      {r.drill && Object.keys(r.drill).length ? <Link href={drillHref(r.drill)} title="Satırlarını göster">{v}</Link> : v}
                      {r.href ? <> <Link className="small" href={r.href}>kart</Link></> : null}
                      {r.sub ? <div className="small muted">{r.sub}</div> : null}
                    </td>
                  );
                  if (tab === "satirlar" && i === 2 && r.href) return <td key={i}><Link href={r.href}>{v}</Link></td>;
                  return <td key={i} className={c?.num ? `r${typeof v === "number" && v < 0 ? " neg" : ""}` : ""}>{fmt(v, c)}</td>;
                })}
              </tr>
            ))}
          </Table>
        )}
        {rep.note && !(tab === "aylik" && rep.rows.length === 0) ? <p className="small muted">{rep.note}</p> : null}
        <p className="small muted">Satış tutarları KDV hariçtir. {profit ? "Maliyet alış maliyetidir (KDV hariç); hizmetlerin maliyeti 0 sayılır. Brüt kâra personel hakedişi, prim ve işletme giderleri dahil değildir; onlar Kâr / Zarar ve Gelir / gider raporundadır." : ""} Bir satıra tıklayınca o ürünün ya da müşterinin fatura satırları açılır.</p>
      </Card>
    </>
  );
}
