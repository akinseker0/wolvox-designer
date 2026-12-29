import Link from "next/link";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { dt, n, tl } from "@/lib/format";
import { PageHead, Card, Table, Empty, SubTabs } from "@/components/ui";
import { sideTabs } from "@/lib/menu-tabs";
import { Submit } from "@/components/client";
import { fetchTcmbRate, saveManualRate, saveManualOtherRate } from "@/app/actions/catalog";
import { CURRENCIES } from "@/lib/fx";
import { getSetting } from "@/lib/settings";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

const istDay = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
const fx4 = (v: Parameters<typeof n>[0]) => n(v).toLocaleString("tr-TR", { minimumFractionDigits: 4 });
const bday = (d: Date) => new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", day: "2-digit", month: "2-digit", year: "numeric" }).format(d);
const day = (d: Date) => new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" }).format(d);

export default async function DovizKuru() {
  const u = await requirePerm("catalog.manage", "fx.manual");
  const [rates, usd, checkedAt, others] = await Promise.all([
    db.exchangeRate.findMany({ orderBy: { createdAt: "desc" }, take: 400 }),
    db.product.findMany({ where: { deletedAt: null, purchaseCurrency: "USD" }, orderBy: { name: "asc" } }),
    getSetting<string | null>("fx.usd.checkedAt", null),
    Promise.all(CURRENCIES.filter((c) => c !== "TRY" && c !== "USD").map((c) => db.currencyRate.findFirst({ where: { currency: c }, orderBy: { createdAt: "desc" } }).then((r) => [c, r] as const))),
  ]);
  const cur = rates[0];
  // Günde bir kayıt göster (günün son kuru)
  const seen = new Set<string>();
  const daily = rates.filter((r) => { const k = istDay(r.createdAt); if (seen.has(k)) return false; seen.add(k); return true; });
  return (
    <>
      <PageHead title="Dolar kuru" sub="Dolarla alınan ürünlerin TL alış fiyatı her yeni kurda kendiliğinden güncellenir.">
        {can(u, "fx.manual") ? <KeepForm action={fetchTcmbRate}><Submit>TCMB&apos;den şimdi güncelle</Submit></KeepForm> : null}
      </PageHead>
      <SubTabs items={await sideTabs("stock", "/urunler")} active="/urunler/doviz-kuru" />
      <div className="grid g2">
        <Card title="Güncel kur (1 USD)">
          {cur ? (
            <>
              <div style={{ fontSize: 28, fontWeight: 600 }}>{fx4(cur.usdTry)} ₺ <span className="small muted">satış</span></div>
              {cur.buyRate != null ? <div>Alış: {fx4(cur.buyRate)} ₺</div> : null}
              {cur.bulletinDate ? <div className="small">TCMB bülten tarihi: {bday(cur.bulletinDate)}</div> : null}
              <div className="small muted">{cur.source === "TCMB" ? cur.note ?? "TCMB" : `Elle girildi${cur.note ? ` · ${cur.note}` : ""}`} · Kayıt: {dt(cur.createdAt)}</div>
            </>
          ) : <Empty>Henüz kur yok. Kur yoksa dolarla alınan ürünlerin TL karşılığı hesaplanamaz.</Empty>}
          <p className="small muted">Son TCMB kontrolü: {checkedAt ? dt(new Date(checkedAt)) : "henüz yok"}</p>
          <p className="small muted">Kur her gün 10:00 ve 16:00&apos;da TCMB&apos;den otomatik alınır; istenirse düğmeyle ya da elle de güncellenir.</p>
        </Card>
        {can(u, "fx.manual") ? (
          <Card title="Kuru elle gir">
            <KeepForm action={saveManualRate} className="inline">
              <label className="f">1 USD (TL)<NumInput kind="rate" name="rate" required placeholder="Örn. 49,7892" /></label>
              <label className="f">Not<input name="note" placeholder="Örn. Banka kuru" /></label>
              <Submit className="primary">Kuru kaydet</Submit>
            </KeepForm>
            <p className="small muted">Elle kur, bir sonraki güncellemeye kadar kullanılır.</p>
          </Card>
        ) : null}
      </div>
      <Card title="Diğer dövizler (dövizli cari, fatura ve kasa için)">
        <Table head={["Döviz", "Alış", "Satış", "Kaynak", "Kayıt"]}>
          {others.map(([c, r]) => <tr key={c}><td>{c}</td><td className="r">{r?.buyRate != null ? fx4(r.buyRate) : "—"}</td><td className="r">{r ? fx4(r.rate) : "—"}</td><td>{r ? (r.source === "TCMB" ? r.note ?? "TCMB" : `Elle${r.note ? ` · ${r.note}` : ""}`) : "Kur yok"}</td><td>{r ? dt(r.createdAt) : ""}</td></tr>)}
        </Table>
        {can(u, "fx.manual") ? (
          <KeepForm action={saveManualOtherRate} className="inline" style={{ marginTop: 8 }}>
            <select name="currency">{CURRENCIES.filter((c) => c !== "TRY" && c !== "USD").map((c) => <option key={c} value={c}>{c}</option>)}</select>
            <label className="f">Kur (TL)<NumInput kind="rate" name="rate" required /></label>
            <label className="f">Not<input name="note" /></label>
            <Submit>Kuru kaydet</Submit>
          </KeepForm>
        ) : null}
        <p className="small muted">EUR, GBP ve CHF kurları TCMB&apos;den dolarla birlikte alınır.</p>
      </Card>
      <div className="grid g2">
        <Card title="Günlük kur geçmişi">
          {daily.length === 0 ? <Empty>Kayıt yok.</Empty> : (
            <Table head={["Gün", "Kaynak", "Alış kuru", "Satış kuru"]}>
              {daily.map((r) => <tr key={r.id}><td>{day(r.createdAt)}</td><td>{r.source === "TCMB" ? r.note ?? "TCMB" : "Elle"}</td><td className="r">{r.buyRate != null ? fx4(r.buyRate) : "—"}</td><td className="r">{fx4(r.usdTry)}</td></tr>)}
            </Table>
          )}
        </Card>
        <Card title={`Dolarla alınan ürünler (${usd.length})`}>
          {usd.length === 0 ? <Empty>Alış fiyatı dolar olan ürün yok. Ürün kartında alış fiyatının yanındaki para birimini $ USD seçin.</Empty> : (
            <Table head={["Ürün", "Alış ($)", "Alış (₺)"]}>
              {usd.map((p) => <tr key={p.id}><td><Link href={`/urunler?id=${p.id}`}>{p.name}</Link></td><td className="r">{n(p.purchasePriceUsd).toLocaleString("tr-TR", { maximumFractionDigits: 4 })}</td><td className="r">{p.purchasePrice != null ? tl(p.purchasePrice) : "—"}</td></tr>)}
            </Table>
          )}
        </Card>
      </div>
    </>
  );
}
