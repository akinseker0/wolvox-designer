import Link from "next/link";
import { FEATURES } from "@/lib/features";
import { Prisma } from "@prisma/client";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { n, qty, tl, isoDate, parseDateEnd } from "@/lib/format";
import { averageCosts } from "@/lib/stock-cost";
import { PageHead, Card, Table, Empty, SubTabs, Stat, stockTabs } from "@/components/ui";

type SP = { q?: string; tarih?: string };

/** [WOLVOX] Stok maliyet raporu: firmanın elindeki miktar, son alış fiyatı, ağırlıklı ortalama maliyet ve stok değeri. */
export default async function Maliyet({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requirePerm("stock.manage", "finance.reports");
  const sp = await searchParams;
  const q = sp.q?.trim();
  const until = parseDateEnd(sp.tarih);
  const products = await db.product.findMany({
    where: { deletedAt: null, ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { code: { contains: q, mode: "insensitive" } }] } : {}) },
    select: { id: true, name: true, code: true, purchasePrice: true, purchaseCurrency: true, unit: { select: { name: true } } },
    orderBy: { name: "asc" },
  });
  const ids = products.map((p) => p.id);
  // Bugünkü miktar depo seviyelerinden; tarih verilirse o güne kadarki hareketlerin toplamından (firma stoğu).
  const qtyRows = until
    ? await db.$queryRaw<{ productId: string; q: Prisma.Decimal }[]>`
        SELECT "productId", sum("quantity") AS q FROM "StockMovement"
        WHERE "owner" = 'FIRMA' AND coalesce("date", "createdAt") <= ${until} AND "productId" IN (${Prisma.join(ids.length ? ids : [""])})
        GROUP BY "productId"`
    : (await db.stockLevel.groupBy({ by: ["productId"], where: { owner: "FIRMA", productId: { in: ids } }, _sum: { quantity: true } })).map((g) => ({ productId: g.productId, q: g._sum.quantity }));
  const onHand = new Map(qtyRows.map((r) => [r.productId, n(r.q)]));
  const costs = await averageCosts(db, { productIds: ids, until });
  const rows = products
    .map((p) => {
      const stock = onHand.get(p.id) ?? 0;
      const c = costs.get(p.id);
      const last = p.purchaseCurrency === "TRY" && p.purchasePrice != null ? n(p.purchasePrice) : null;
      const unit = c?.avg ?? last;
      return { p, stock, avg: c?.avg ?? null, last, unit, fromLast: c?.avg == null && last != null, value: unit != null && stock > 0 ? Math.round(stock * unit * 100) / 100 : null };
    })
    .filter((r) => r.stock !== 0 || r.avg != null);
  const total = rows.reduce((s, r) => s + (r.value ?? 0), 0);
  const withAvg = rows.filter((r) => r.avg != null).length;
  const noCost = rows.filter((r) => r.stock > 0 && r.unit == null).length;

  return (
    <>
      <PageHead title="Stok maliyeti" sub={until ? `${isoDate(until)} günü sonu itibarıyla firma stoğu ve maliyeti.` : "Firmanın depolarındaki stok, ağırlıklı ortalama maliyet ve stok değeri." + (FEATURES.partner ? " Partner stoğu dahil değil." : "")} />
      <SubTabs items={stockTabs(can(u, "stock.manage"))} active="/stok/maliyet" />
      <div className="grid g3">
        <Stat label="Stok değeri (KDV hariç)" value={tl(total)} />
        <Stat label="Ortalama maliyeti olan ürün" value={String(withAvg)} />
        <Stat label="Maliyeti bilinmeyen ürün" value={String(noCost)} />
      </div>
      <Card>
        <form className="inline" action="/stok/maliyet" style={{ marginBottom: 8 }}>
          <input name="q" defaultValue={sp.q} placeholder="Ürün adı veya kodu..." />
          <label className="f">Tarihe kadar<input type="date" name="tarih" defaultValue={sp.tarih} /></label>
          <button>Göster</button>
          {sp.q || sp.tarih ? <Link href="/stok/maliyet">Temizle</Link> : null}
        </form>
        {rows.length === 0 ? <Empty>Stokta ürün yok.</Empty> : (
          <Table head={["Kod", "Ürün", "Miktar", "Son alış fiyatı", "Ortalama maliyet", "Stok değeri"]} foot={<tr><td colSpan={5} className="r"><b>Toplam</b></td><td className="r"><b>{tl(total)}</b></td></tr>}>
            {rows.map((r) => (
              <tr key={r.p.id}>
                <td className="small">{r.p.code ?? "—"}</td>
                <td><Link href={`/stok/hareketler?q=${encodeURIComponent(r.p.code ?? r.p.name)}`}>{r.p.name}</Link></td>
                <td className="r">{qty(r.stock)} {r.p.unit?.name ?? ""}</td>
                <td className="r">{r.last != null ? tl(r.last) : r.p.purchasePrice != null ? <span className="small muted">{r.p.purchaseCurrency}</span> : "—"}</td>
                <td className="r">{r.avg != null ? tl(r.avg) : "—"}</td>
                <td className="r">{r.value != null ? <>{tl(r.value)}{r.fromLast ? <span className="small muted"> *</span> : null}</> : "—"}</td>
              </tr>
            ))}
          </Table>
        )}
        <p className="small muted">* Ortalama maliyeti olmayan ürünlerde stok değeri son alış fiyatıyla hesaplandı.</p>
      </Card>
      <Card title="Nasıl hesaplanır">
        <p className="small">Ortalama maliyet, birim maliyeti bilinen hareketlerden hesaplanır: alış faturası girişleri, alış iadesi çıkışları ve maliyet yazılarak yapılan elle girişler. Hepsinin miktar × birim maliyet toplamı, miktar toplamına bölünür. Satış ve iş emri çıkışları ortalamayı değiştirmez. Tutarlar KDV hariçtir.</p>
        <p className="small muted">Wolvox&apos;un hangi maliyet yöntemini kullandığı (ortalama, FIFO) form sorgularında görünmüyor; burada ağırlıklı ortalama kullanıldı (doğrulanmadı).</p>
      </Card>
    </>
  );
}
