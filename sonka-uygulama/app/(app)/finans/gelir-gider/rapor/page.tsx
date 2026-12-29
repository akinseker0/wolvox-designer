import { Fragment } from "react";
import Link from "next/link";
import { FIN_TAB_GROUPS } from "@/lib/menu";
import { requirePerm } from "@/lib/auth";
import { d, tl } from "@/lib/format";
import { finTabs, monthKey, validMonth } from "@/lib/finance";
import { incomeExpenseReport, LEDGER_KIND, type Donem, type Grup } from "@/lib/incomeExpense";
import { PageHead, Card, SubTabs, Table, Empty } from "@/components/ui";

const pct = (cur: number, prev: number) => (prev > 0.009 ? `${cur >= prev ? "+" : ""}${Math.round(((cur - prev) / prev) * 100)}%` : cur > 0.009 ? "yeni" : "—");

/** [MÜŞTERİ 12c.1-7] Gelir / gider raporu: günlük, aylık, yıllık; kategori ya da masraf merkezi kırılımı, önceki dönem ve bütçe karşılaştırması. */
export default async function GelirGiderRapor({ searchParams }: { searchParams: Promise<{ donem?: string; ay?: string; yil?: string; grup?: string; kayit?: string }> }) {
  const u = await requirePerm("finance.incomeExpense");
  const sp = await searchParams;
  const donem: Donem = sp.donem === "gun" || sp.donem === "yil" ? sp.donem : "ay";
  const ay = validMonth(sp.ay);
  const yil = /^\d{4}$/.test(sp.yil ?? "") ? Number(sp.yil) : Number(monthKey().slice(0, 4));
  const grup: Grup = sp.grup === "merkez" ? "merkez" : "kategori";
  const kayit = /^\d{4}(-\d{2}){0,2}$/.test(sp.kayit ?? "") ? sp.kayit : undefined;
  const r = await incomeExpenseReport({ donem, ay, yil, grup, kayit });
  const qs = (o: Record<string, string | number>) => `/finans/gelir-gider/rapor?${new URLSearchParams(Object.entries({ donem, ay, yil: String(yil), grup, ...o }).map(([k, v]) => [k, String(v)])).toString()}`;
  const shiftAy = (k: number) => { const [y, m] = ay.split("-").map(Number); const d = new Date(Date.UTC(y, m - 1 + k, 1)); return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`; };
  const exp = r.breakdown.filter((b) => b.kind === "EXPENSE"), inc = r.breakdown.filter((b) => b.kind === "INCOME");
  const anyBudget = exp.some((b) => b.budget != null);
  const sumB = (a: typeof exp, k: "cur" | "prev") => a.reduce((s, b) => s + b[k], 0);
  const budgetTotal = exp.reduce((s, b) => s + (b.budget ?? 0), 0);

  const Break = ({ list, kind }: { list: typeof exp; kind: "EXPENSE" | "INCOME" }) => list.length === 0 ? <Empty>Bu dönemde {LEDGER_KIND[kind].toLocaleLowerCase("tr-TR")} yok.</Empty> : (
    <Table head={[grup === "kategori" ? "Kategori" : "Masraf merkezi", <span key="c" className="r">{r.title}</span>, <span key="p" className="r">{r.prevTitle}</span>, <span key="d" className="r">Değişim</span>, ...(kind === "EXPENSE" && anyBudget ? [<span key="b" className="r">Bütçe</span>, <span key="f" className="r">Bütçe farkı</span>] : [])]}
      foot={<tr><td><b>Toplam</b></td><td className="r"><b>{tl(sumB(list, "cur"))}</b></td><td className="r">{tl(sumB(list, "prev"))}</td><td className="r">{pct(sumB(list, "cur"), sumB(list, "prev"))}</td>{kind === "EXPENSE" && anyBudget ? <><td className="r">{tl(budgetTotal)}</td><td className={`r ${sumB(list, "cur") > budgetTotal ? "neg" : ""}`}>{tl(budgetTotal - sumB(list, "cur"))}</td></> : null}</tr>}>
      {list.map((b) => (
        <tr key={b.key}>
          <td>{b.label}</td><td className="r">{tl(b.cur)}</td><td className="r muted">{tl(b.prev)}</td>
          <td className={`r ${kind === "EXPENSE" ? (b.cur > b.prev ? "neg" : "") : b.cur < b.prev ? "neg" : ""}`}>{pct(b.cur, b.prev)}</td>
          {kind === "EXPENSE" && anyBudget ? <><td className="r">{b.budget != null ? tl(b.budget) : "—"}</td><td className={`r ${b.budget != null && b.cur > b.budget ? "neg" : ""}`}>{b.budget != null ? tl(b.budget - b.cur) : "—"}</td></> : null}
        </tr>
      ))}
    </Table>
  );

  return (
    <>
      <PageHead title="Gelir / gider raporu" sub="İşletme giderleri ve iş dışı gelirler: gelir / gider listesi, işlenmiş masraf faturaları (KDV hariç), banka / kasa fişiyle girilen masraf, komisyon ve faiz, personel kartlarındaki maaş ve SGK (TL). İş, satış ve proje kârı burada yoktur; onlar Kâr / Zarar ve proje ekranlarındadır."><Link className="btn" href={qs({}).replace("/rapor?", "/rapor/excel?")}>Excel&apos;e aktar</Link></PageHead>
      <SubTabs items={finTabs(u)} groups={FIN_TAB_GROUPS} active="/finans/gelir-gider/rapor" />
      <div className="inline" style={{ marginBottom: 12, flexWrap: "wrap" }}>
        <Link className={`btn sm ${donem === "gun" ? "primary" : ""}`} href={qs({ donem: "gun" })}>Günlük</Link>
        <Link className={`btn sm ${donem === "ay" ? "primary" : ""}`} href={qs({ donem: "ay" })}>Aylık</Link>
        <Link className={`btn sm ${donem === "yil" ? "primary" : ""}`} href={qs({ donem: "yil" })}>Yıllık</Link>
        <span className="muted">·</span>
        {donem === "gun"
          ? <><Link className="btn sm" href={qs({ ay: shiftAy(-1) })}>‹</Link><b>{r.title}</b><Link className="btn sm" href={qs({ ay: shiftAy(1) })}>›</Link></>
          : <><Link className="btn sm" href={qs({ yil: yil - 1 })}>‹</Link><b>{donem === "yil" ? `${yil - 4} – ${yil}` : yil}</b><Link className="btn sm" href={qs({ yil: yil + 1 })}>›</Link></>}
        <span className="muted">·</span>
        <Link className={`btn sm ${grup === "kategori" ? "primary" : ""}`} href={qs({ grup: "kategori" })}>Kategoriye göre</Link>
        <Link className={`btn sm ${grup === "merkez" ? "primary" : ""}`} href={qs({ grup: "merkez" })}>Masraf merkezine göre</Link>
        <Link className="btn sm" href="/finans/gelir-gider/butce">Bütçe</Link>
        <Link className="btn sm" href="/finans/gelir-gider/kategoriler">Kategoriler</Link>
      </div>
      {r.duplicates.length ? <div className="warnbox"><b>Olası çift kayıt ({r.duplicates.length}):</b> {r.duplicates.slice(0, 8).map((x, i) => <span key={i}>{i ? " · " : " "}{x.period} <Link href={x.a.href}>{x.a.title}</Link> {tl(x.a.amount)}{x.b ? <> ↔ <Link href={x.b.href}>{x.b.title}</Link></> : <> (personel kartlarından da maaş yazılmış)</>}</span>)}{r.duplicates.length > 8 ? " …" : ""}. Aynı gider iki yerden girildiyse biri silinmeli; ayrı giderse yok sayın.</div> : null}
      <Card title={donem === "gun" ? "Gün gün" : donem === "ay" ? "Ay ay" : "Yıl yıl"}>
        <Table head={["Dönem", <span key="i" className="r">Gelir</span>, <span key="e" className="r">Gider</span>, <span key="n" className="r">Fark</span>]}
          foot={<tr><td><b>Toplam</b></td><td className="r"><b>{tl(r.totals.income)}</b></td><td className="r"><b>{tl(r.totals.expense)}</b></td><td className={`r ${r.totals.net < 0 ? "neg" : ""}`}><b>{tl(r.totals.net)}</b></td></tr>}>
          {r.rows.filter((x) => donem !== "gun" || x.income || x.expense).map((x) => (
            <Fragment key={x.key}>
              <tr>
                {/* [MÜŞTERİ 2026-12-28] satıra basınca tutarı oluşturan kayıtlar satırın altında açılır; tekrar basınca kapanır */}
                <td>{x.income || x.expense ? <Link href={kayit === x.key ? qs({}) : qs({ kayit: x.key })} aria-expanded={kayit === x.key}>{kayit === x.key ? <b>{x.label}</b> : x.label}</Link> : x.label}</td>
                <td className="r">{tl(x.income)}</td><td className="r">{tl(x.expense)}</td><td className={`r ${x.net < 0 ? "neg" : ""}`}>{tl(x.net)}</td>
              </tr>
              {kayit === x.key ? r.records.map((e, i) => (
                <tr key={`${x.key}-${i}`} className="small" style={{ background: "var(--panel-2)" }}>
                  <td style={{ paddingLeft: 18 }}>{d(e.day)} · <Link href={e.href}>{e.title}</Link><div className="muted">{grup === "merkez" ? e.costCenter ?? "Masraf merkezi yok" : e.category}</div></td>
                  <td className="r">{e.kind === "INCOME" ? tl(e.amount) : ""}</td><td className="r">{e.kind === "EXPENSE" ? tl(e.amount) : ""}</td><td />
                </tr>
              )) : null}
            </Fragment>
          ))}
        </Table>
        {donem === "gun" && r.rows.every((x) => !x.income && !x.expense) ? <Empty>Bu ay kayıt yok.</Empty> : null}
      </Card>
      <Card title={`Giderler · ${r.title} ile ${r.prevTitle}`}><Break list={exp} kind="EXPENSE" /></Card>
      <Card title={`Gelirler · ${r.title} ile ${r.prevTitle}`}><Break list={inc} kind="INCOME" /></Card>
    </>
  );
}
