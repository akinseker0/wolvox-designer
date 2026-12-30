import Link from "next/link";
import { FEATURES } from "@/lib/features";
import { Prisma } from "@prisma/client";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { n, qty, tl, isoDate, parseDateEnd } from "@/lib/format";
import { averageCosts } from "@/lib/stock-cost";
import { PageHead, Card, Table, Empty, SubTabs } from "@/components/ui";
import { sideTabs } from "@/lib/menu-tabs";
import { canReprice, repricePlan } from "@/lib/fxPrices";
import { planGroups } from "@/lib/fxPlan";
import { repricePreview, repriceByRate } from "@/app/actions/catalog";
import { Submit } from "@/components/client";

const kur = (v: number) => v.toLocaleString("tr-TR", { minimumFractionDigits: 4, maximumFractionDigits: 4 });

type SP = { q?: string; tarih?: string; kurOnay?: string };

/** [WOLVOX] Stok maliyet raporu: firmanın elindeki miktar, son alış fiyatı, ağırlıklı ortalama maliyet ve stok değeri. */
export default async function Maliyet({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requirePerm("stock.manage", "finance.reports");
  const sp = await searchParams;
  const q = sp.q?.trim();
  const until = parseDateEnd(sp.tarih);
  const products = await db.product.findMany({
    where: { deletedAt: null, ...(q ? { OR: [{ name: { contains: q } }, { code: { contains: q } }] } : {}) },
    select: { id: true, name: true, code: true, purchasePrice: true, purchasePriceUsd: true, purchaseCurrency: true, unit: { select: { name: true } } },
    orderBy: { name: "asc" },
  });
  const ids = products.map((p) => p.id);
  // Bugünkü miktar depo seviyelerinden; tarih verilirse o güne kadarki hareketlerin toplamından (firma stoğu).
  const qtyRows = until
    ? await db.$queryRaw<{ productId: string; q: Prisma.Decimal }[]>`
        SELECT \`productId\`, sum(\`quantity\`) AS q FROM \`StockMovement\`
        WHERE \`owner\` = 'FIRMA' AND coalesce(\`date\`, \`createdAt\`) <= ${until} AND \`productId\` IN (${Prisma.join(ids.length ? ids : [""])})
        GROUP BY \`productId\``
    : (await db.stockLevel.groupBy({ by: ["productId"], where: { owner: "FIRMA", productId: { in: ids } }, _sum: { quantity: true } })).map((g) => ({ productId: g.productId, q: g._sum.quantity }));
  const onHand = new Map(qtyRows.map((r) => [r.productId, n(r.q)]));
  const costs = await averageCosts(db, { productIds: ids, until });
  const rows = products
    .map((p) => {
      const stock = onHand.get(p.id) ?? 0;
      const c = costs.get(p.id);
      // dolarla alınan kartta TL alış, kayıtlı son kurla hesaplanmış karşılıktır
      const last = p.purchasePrice != null ? n(p.purchasePrice) : null;
      const unit = c?.avg ?? last;
      return { p, stock, avg: c?.avg ?? null, last, unit, fromLast: c?.avg == null && last != null, value: unit != null && stock > 0 ? Math.round(stock * unit * 100) / 100 : null };
    })
    .filter((r) => r.stock !== 0 || r.avg != null);
  const total = rows.reduce((s, r) => s + (r.value ?? 0), 0);
  const withAvg = rows.filter((r) => r.avg != null).length;
  const noCost = rows.filter((r) => r.stock > 0 && r.unit == null).length;
  const reprice = canReprice(u);
  const askRate = reprice && sp.kurOnay ? Number(sp.kurOnay) : NaN;
  const plan = askRate > 0 ? await repricePlan(askRate) : null;

  return (
    <>
      <PageHead title="Stok maliyeti" sub={until ? `${isoDate(until)} günü sonu itibarıyla firma stoğu ve maliyeti.` : "Firmanın depolarındaki stok, ağırlıklı ortalama maliyet ve stok değeri." + (FEATURES.partner ? " Partner stoğu dahil değil." : "")}>
        {reprice && !plan ? <form action={repricePreview}><Submit>Kura göre fiyat güncelle</Submit></form> : null}
      </PageHead>
      <SubTabs items={await sideTabs("stock", "/stok")} active="/stok/maliyet" />
      {plan ? (
        <Card title="Kura göre fiyat güncellensin mi?">
          <p className="small">TCMB'nin güncel dolar kuru <b>{kur(plan.rate)}</b>{plan.current != null ? <> (kayıtlı kur {kur(plan.current)})</> : null}.</p>
          <ul className="small">
            <li>Dolarla alınan {plan.buyCount} ürünün TL alış fiyatı {kur(plan.rate)} kurla yeniden hesaplanır; dolar fiyatı aynı kalır.</li>
            {plan.rows.length ? planGroups(plan).map((g) => <li key={g.from}>{g.count} ürünün satış fiyatı {kur(g.from)} → {kur(plan.rate)} kuruna göre değişir.</li>) : <li>Değişecek satış fiyatı yok{plan.same ? `; ${plan.same} ürünün satış fiyatı zaten bu kura göre` : ""}.</li>}
            {plan.empty ? <li>Satış fiyatı boş {plan.empty} ürün boş kalır.</li> : null}
            {plan.unknown ? <li>{plan.unknown} ürünün satış fiyatı girildiğinde kayıtlı kur olmadığı için değişmez.</li> : null}
            {plan.inLists ? <li>Fiyat listelerindeki {plan.inLists} ürünün liste fiyatı değişmez.</li> : null}
          </ul>
          <p className="small muted">TL ile alınan ürünlere, ortalama maliyete ve geçmiş hareketlerin maliyetine dokunulmaz. Değişiklikler fiyat geçmişine yazılır.</p>
          <form action={repriceByRate} className="inline">
            <input type="hidden" name="rate" value={plan.rate} />
            <Submit className="primary">Fiyatları güncelle</Submit>
            <Link href="/stok/maliyet">Vazgeç</Link>
          </form>
        </Card>
      ) : null}
      <Card>
        <form className="inline" action="/stok/maliyet" style={{ marginBottom: 8 }}>
          <input name="q" defaultValue={sp.q} placeholder="Ürün adı veya kodu..." />
          <label className="f">Tarihe kadar<input type="date" name="tarih" defaultValue={sp.tarih} /></label>
          <button>Filtrele</button>
          {sp.q || sp.tarih ? <Link href="/stok/maliyet">Temizle</Link> : null}
        </form>
        {rows.length === 0 ? <Empty>Stokta ürün yok.</Empty> : (
          <Table head={["Kod", "Ürün", "Miktar", "Son alış fiyatı", "Ortalama maliyet", "Stok değeri"]} foot={<tr><td colSpan={5} className="r"><b>Toplam</b> <span className="small muted">· ortalama maliyeti olan {withAvg} ürün{noCost ? ` · maliyeti bilinmeyen ${noCost} ürün` : ""}</span></td><td className="r"><b>{tl(total)}</b></td></tr>}>
            {rows.map((r) => (
              <tr key={r.p.id}>
                <td className="small">{r.p.code ?? "—"}</td>
                <td><Link href={`/stok/hareketler?urun=${r.p.id}${sp.tarih ? `&bit=${sp.tarih}` : ""}`}>{r.p.name}</Link></td>
                <td className="r">{qty(r.stock)} {r.p.unit?.name ?? ""}</td>
                <td className="r">{r.p.purchaseCurrency === "USD" && r.p.purchasePriceUsd != null ? <>{n(r.p.purchasePriceUsd).toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 4 })} USD{r.last != null ? <div className="small muted">{tl(r.last)}</div> : null}</> : r.last != null ? tl(r.last) : "—"}</td>
                <td className="r">{r.avg != null ? tl(r.avg) : "—"}</td>
                <td className="r">{r.value != null ? <>{tl(r.value)}{r.fromLast ? <span className="small muted"> *</span> : null}</> : "—"}</td>
              </tr>
            ))}
          </Table>
        )}
        <p className="small muted">* Ortalama maliyeti olmayan ürünlerde stok değeri son alış fiyatıyla hesaplandı.</p>
      </Card>
      <Card title="Nasıl hesaplanır">
        <p className="small">Ortalama maliyet, birim maliyeti bilinen hareketlerden hesaplanır: alış faturası girişleri, alış iadesi çıkışları ve maliyet yazılarak yapılan elle girişler. Hepsinin miktar × birim maliyet toplamı, miktar toplamına bölünür. Satış ve servis çıkışları ortalamayı değiştirmez. Tutarlar KDV hariçtir.</p>
        {/* Wolvox'un hangi maliyet yöntemini kullandığı (ortalama, FIFO) form sorgularında görünmüyor; ağırlıklı ortalama seçildi (doğrulanmadı). */}
      </Card>
    </>
  );
}
