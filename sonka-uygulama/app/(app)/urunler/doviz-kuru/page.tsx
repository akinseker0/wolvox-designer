import Link from "next/link";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { dt, n, tl } from "@/lib/format";
import { PageHead, Card, Table, Empty, SubTabs, CATALOG_TABS } from "@/components/ui";
import { Submit } from "@/components/client";
import { fetchTcmbRate, saveManualRate } from "@/app/actions/catalog";

const day = (d: Date) => new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" }).format(d);

export default async function DovizKuru() {
  const u = await requirePerm("catalog.manage", "fx.manual");
  const [rates, usd] = await Promise.all([
    db.exchangeRate.findMany({ orderBy: { createdAt: "desc" }, take: 60 }),
    db.product.findMany({ where: { deletedAt: null, purchaseCurrency: "USD" }, orderBy: { name: "asc" } }),
  ]);
  const cur = rates[0];
  // Günde bir kayıt göster (günün son kuru)
  const seen = new Set<string>();
  const daily = rates.filter((r) => { const k = r.createdAt.toISOString().slice(0, 10); if (seen.has(k)) return false; seen.add(k); return true; });
  return (
    <>
      <PageHead title="Dolar kuru" sub="Dolarla alınan ürünlerin TL alış fiyatı her yeni kurda kendiliğinden güncellenir.">
        {can(u, "fx.manual") ? <form action={fetchTcmbRate}><Submit>TCMB&apos;den şimdi güncelle</Submit></form> : null}
      </PageHead>
      <SubTabs items={CATALOG_TABS} active="/urunler/doviz-kuru" />
      <div className="grid g2">
        <Card title="Güncel kur (1 USD)">
          {cur ? (
            <>
              <div style={{ fontSize: 28, fontWeight: 600 }}>{n(cur.usdTry).toLocaleString("tr-TR", { minimumFractionDigits: 4 })} ₺</div>
              <div className="small muted">{cur.source === "TCMB" ? cur.note ?? "TCMB" : `Elle girildi${cur.note ? ` · ${cur.note}` : ""}`} · Kayıt: {dt(cur.createdAt)}</div>
            </>
          ) : <Empty>Henüz kur yok. Kur yoksa dolarla alınan ürünlerin TL karşılığı hesaplanamaz.</Empty>}
          <p className="small muted">Sonka&apos;da kur her gün 10:00 ve 16:00&apos;da TCMB&apos;den otomatik alınıyor; bu kopyada zamanlanmış görev yok, düğmeyle ya da elle güncellenir.</p>
        </Card>
        {can(u, "fx.manual") ? (
          <Card title="Kuru elle gir">
            <form action={saveManualRate} className="inline">
              <label className="f">1 USD (TL)<input name="rate" inputMode="decimal" required placeholder="Örn. 49,7892" /></label>
              <label className="f">Not<input name="note" placeholder="Örn. Banka kuru" /></label>
              <Submit className="primary">Kuru kaydet</Submit>
            </form>
            <p className="small muted">Elle kur, bir sonraki güncellemeye kadar kullanılır.</p>
          </Card>
        ) : null}
      </div>
      <div className="grid g2">
        <Card title="Günlük kur geçmişi">
          {daily.length === 0 ? <Empty>Kayıt yok.</Empty> : (
            <Table head={["Gün", "Kaynak", "Satış kuru"]}>
              {daily.map((r) => <tr key={r.id}><td>{day(r.createdAt)}</td><td>{r.source === "TCMB" ? r.note ?? "TCMB" : "Elle"}</td><td className="r">{n(r.usdTry).toLocaleString("tr-TR", { minimumFractionDigits: 4 })}</td></tr>)}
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
