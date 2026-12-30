import Link from "next/link";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, n, qty } from "@/lib/format";
import { PageHead, Card, Table, Empty, SubTabs } from "@/components/ui";
import { sideTabs } from "@/lib/menu-tabs";
import { priceHistory, priceText, type PriceRow } from "@/lib/priceHistory";

type SP = { u?: string; q?: string };
const money = priceText;

/** Ürünün alış ve satış fiyat geçmişi: alış faturaları, maliyetli girişler, satış faturaları, mağaza satışları ve kart fiyatı değişiklikleri */
export default async function FiyatGecmisi({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requirePerm("stock.viewAll", "stock.manage", "catalog.manage");
  const sp = await searchParams;
  const q = sp.q?.trim();
  const found = !sp.u && q ? await db.product.findMany({ where: { deletedAt: null, OR: [{ name: { contains: q } }, { code: { contains: q } }, { barcode: { contains: q } }] }, select: { id: true, name: true, code: true }, take: 20, orderBy: { name: "asc" } }) : [];
  const p = sp.u ? await db.product.findFirst({ where: { id: sp.u }, select: { id: true, name: true, code: true, purchasePrice: true, purchaseCurrency: true, salePrice: true, vatRate: true, unit: { select: { name: true } } } }) : null;

  let buys: PriceRow[] = [];
  let sells: PriceRow[] = [];
  let logs: { id: string; createdAt: Date; field: string; oldValue: unknown; newValue: unknown; currency: string; userId: string | null }[] = [];
  let users = new Map<string, string>();
  if (p) {
    const [h, lg] = await Promise.all([priceHistory(p.id, p.vatRate), db.productPriceLog.findMany({ where: { productId: p.id }, orderBy: { createdAt: "desc" }, take: 200 })]);
    ({ buys, sells } = h);
    logs = lg;
    const uids = [...new Set(lg.flatMap((x) => (x.userId ? [x.userId] : [])))];
    users = new Map((uids.length ? await db.user.findMany({ where: { id: { in: uids } }, select: { id: true, name: true } }) : []).map((x) => [x.id, x.name]));
  }
  const stats = (rows: typeof buys) => {
    const tr = rows.filter((r) => r.cur === "TRY");
    if (!tr.length) return null;
    const ps = tr.map((r) => r.price);
    return `Son ${money(tr[0].price)} · en düşük ${money(Math.min(...ps))} · en yüksek ${money(Math.max(...ps))}`;
  };
  const list = (rows: typeof buys, who: string) => rows.length === 0 ? <Empty>Kayıt yok.</Empty> : (
    <Table head={["Tarih", "Belge", who, "Miktar", "Birim fiyat (KDV hariç, iskontolu)"]}>
      {rows.map((r) => <tr key={r.key}><td>{d(r.date)}</td><td>{r.href ? <Link href={r.href}>{r.doc}</Link> : r.doc}</td><td>{r.who}</td><td className="r">{qty(r.q)}</td><td className="r">{money(r.price, r.cur)}</td></tr>)}
    </Table>
  );
  return (
    <>
      <PageHead title={p ? `Fiyat geçmişi · ${p.name}` : "Fiyat geçmişi"} sub={p ? `Kart fiyatı: alış ${p.purchasePrice == null ? "—" : money(n(p.purchasePrice), p.purchaseCurrency)}, satış ${p.salePrice == null ? "—" : money(n(p.salePrice))}` : "Bir ürün seçin: alış ve satış fiyatlarının belge belge geçmişi."}>
        {p ? <Link className="btn" href={`/urunler?id=${p.id}`}>Ürün kartı</Link> : null}
      </PageHead>
      <SubTabs items={await sideTabs("stock", "/stok")} active="/stok/fiyat-gecmisi" />
      {!p ? (
        <Card>
          <form className="inline" action="/stok/fiyat-gecmisi"><input name="q" defaultValue={q ?? ""} placeholder="Ürün adı, kodu ya da barkodu" /><button className="btn">Ara</button></form>
          {q ? (found.length ? <ul>{found.map((f) => <li key={f.id}><Link href={`/stok/fiyat-gecmisi?u=${f.id}`}>{f.code ? `${f.code} · ` : ""}{f.name}</Link></li>)}</ul> : <Empty>Ürün bulunamadı.</Empty>) : null}
        </Card>
      ) : (
        <>
          <Card title="Alış fiyatları" right={<span className="small muted">{stats(buys)}</span>}>{list(buys, "Tedarikçi / not")}</Card>
          <Card title="Satış fiyatları" right={<span className="small muted">{stats(sells)}</span>}>{list(sells, "Müşteri")}</Card>
          <Card title="Kart fiyatı değişiklikleri">
            {logs.length === 0 ? <Empty>Kartta fiyat değişikliği kaydı yok.</Empty> : (
              <Table head={["Tarih", "Fiyat", "Eski", "Yeni", "Değiştiren"]}>
                {logs.map((l) => <tr key={l.id}><td>{d(l.createdAt)}</td><td>{l.field === "PURCHASE" ? "Alış" : "Satış"}</td><td className="r">{l.oldValue == null ? "—" : money(n(l.oldValue), l.currency)}</td><td className="r">{l.newValue == null ? "—" : money(n(l.newValue), l.currency)}</td><td>{l.userId ? users.get(l.userId) ?? "—" : "—"}</td></tr>)}
              </Table>
            )}
          </Card>
        </>
      )}
    </>
  );
}
