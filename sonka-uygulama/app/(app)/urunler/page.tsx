import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { dt, n, parseDate, qty, tl } from "@/lib/format";
import { MOVE_KIND, stockRefs } from "@/lib/stockView";
import { PageHead, Card, Table, Empty, SubTabs, CATALOG_TABS } from "@/components/ui";
import { Submit } from "@/components/client";
import { deleteProduct, uploadProductImage } from "@/app/actions/catalog";
import { ProductForm } from "./product-form";
import { StockOps } from "../stok/stock-ops";

type SP = { q?: string; grup?: string; id?: string; bas?: string; bit?: string };

export default async function Urunler({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requirePerm("catalog.manage");
  const sp = await searchParams;
  const q = sp.q?.trim();
  const where: Prisma.ProductWhereInput = {
    deletedAt: null,
    ...(sp.grup ? { categoryId: sp.grup } : {}),
    ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { code: { contains: q, mode: "insensitive" } }, { barcode: { contains: q } }] } : {}),
  };
  const [rate, cats, total, products, firmaSums] = await Promise.all([
    db.exchangeRate.findFirst({ orderBy: { createdAt: "desc" } }),
    db.category.findMany({ orderBy: { name: "asc" } }),
    db.product.count({ where: { deletedAt: null } }),
    db.product.findMany({ where, orderBy: { name: "asc" }, take: 500, include: { category: true, unit: true } }),
    db.stockLevel.groupBy({ by: ["productId"], where: { owner: "FIRMA" }, _sum: { quantity: true } }),
  ]);
  const bal = new Map(firmaSums.map((s) => [s.productId, n(s._sum.quantity)]));
  const r = rate ? n(rate.usdTry) : null;
  const sel = sp.id ? await db.product.findFirst({ where: { id: sp.id, deletedAt: null }, include: { unit: true, stockLevels: { include: { warehouse: true } } } }) : null;
  const refs = sel ? await stockRefs() : null;
  const bas = parseDate(sp.bas ?? "");
  const bit = parseDate(sp.bit ?? "");
  if (bit) bit.setHours(23, 59, 59, 999);
  const moves = sel ? await db.stockMovement.findMany({
    where: { productId: sel.id, ...(bas || bit ? { createdAt: { ...(bas ? { gte: bas } : {}), ...(bit ? { lte: bit } : {}) } } : {}) },
    orderBy: { createdAt: "desc" }, take: 200, include: { warehouse: true, user: { select: { name: true } } },
  }) : [];
  const firmaIn = moves.filter((m) => m.owner === "FIRMA" && n(m.quantity) > 0).reduce((s, m) => s + n(m.quantity), 0);
  const firmaOut = moves.filter((m) => m.owner === "FIRMA" && n(m.quantity) < 0).reduce((s, m) => s + n(m.quantity), 0);
  const keep = new URLSearchParams(Object.entries({ q: sp.q, grup: sp.grup }).filter(([, v]) => v) as [string, string][]);
  const link = (id: string) => { const k = new URLSearchParams(keep); k.set("id", id); return `/urunler?${k}`; };

  return (
    <>
      <PageHead title={`Stok kartları (${total})`}>
        <Link className="btn" href="/urunler/doviz-kuru">Dolar kuru: {r ? `${r.toLocaleString("tr-TR", { minimumFractionDigits: 4 })} ₺` : "—"}</Link>
        <Link className="btn primary" href="/urunler/yeni">Yeni stok kartı</Link>
      </PageHead>
      <SubTabs items={CATALOG_TABS} active="/urunler" />
      <div className="grid g2" style={{ alignItems: "start" }}>
        <Card>
          <form className="inline" action="/urunler" style={{ marginBottom: 8 }}>
            <input name="q" defaultValue={sp.q} placeholder="Stok adı, kodu veya barkod ara..." />
            <select name="grup" defaultValue={sp.grup ?? ""}><option value="">Tüm gruplar</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
            <button>Ara</button>
          </form>
          {products.length === 0 ? <Empty>Stok kartı yok. Yeni stok kartı ile başlayın.</Empty> : (
            <Table head={["Kod", "Grup", "Stok adı", "Satış F.", "Bakiye"]}>
              {products.map((p) => (
                <tr key={p.id} style={p.id === sel?.id ? { background: "var(--hl, #eef4ff)" } : undefined}>
                  <td>{p.code ?? "—"}</td><td>{p.category?.name ?? "—"}</td><td><Link href={link(p.id)}>{p.name}</Link></td>
                  <td className="r">{p.salePrice != null ? tl(p.salePrice) : "—"}</td>
                  <td className="r" style={(bal.get(p.id) ?? 0) < 0 ? { color: "var(--bad)" } : undefined}>{qty(bal.get(p.id) ?? 0)}</td>
                </tr>
              ))}
            </Table>
          )}
        </Card>
        <div>
          {!sel ? <Card><Empty>Düzenlemek için soldan bir stok kartı seçin.</Empty></Card> : (
            <>
              <Card title={sel.name} right={<span className="small">{qty(bal.get(sel.id) ?? 0)} {sel.unit?.name ?? ""} · {refs!.company} malı</span>}>
                <div className="row-between" style={{ marginBottom: 8 }}>
                  {sel.imageUrl ? <img src={sel.imageUrl} alt="" style={{ maxHeight: 90, borderRadius: 6 }} /> : <span className="muted small">Resim yok</span>}
                  <form action={uploadProductImage} className="inline"><input type="hidden" name="id" value={sel.id} /><input type="file" name="file" accept="image/*" required /><Submit className="sm">Resim ekle</Submit></form>
                </div>
                <ProductForm p={sel} rate={r} />
                {can(u, "catalog.delete") ? <form action={deleteProduct} style={{ marginTop: 8 }}><input type="hidden" name="id" value={sel.id} /><Submit className="sm danger" confirm="Ürün silinsin mi?">Sil</Submit></form> : null}
              </Card>
              {can(u, "stock.manage") ? <Card title="Stok işlemleri"><StockOps refs={refs!} productId={sel.id} /></Card> : null}
              <Card title="Depolardaki miktar">
                {sel.stockLevels.length === 0 ? <Empty>Hiçbir depoda kayıt yok.</Empty> : sel.stockLevels.map((l) => (
                  <div key={l.id} className="row-between small"><span>{l.warehouse.name} · {refs!.ownerName(l.owner, l.ownerPartnerId)}</span><b style={n(l.quantity) < 0 ? { color: "var(--bad)" } : undefined}>{qty(l.quantity)}</b></div>
                ))}
              </Card>
            </>
          )}
        </div>
      </div>
      {sel ? (
        <Card title={`Stok hareketleri · ${sel.name}`}>
          <form className="inline" action="/urunler" style={{ marginBottom: 8 }}>
            {[...keep.entries()].map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
            <input type="hidden" name="id" value={sel.id} />
            <label className="f">Başlangıç<input type="date" name="bas" defaultValue={sp.bas} /></label>
            <label className="f">Bitiş<input type="date" name="bit" defaultValue={sp.bit} /></label>
            <button>Göster</button>
          </form>
          {moves.length === 0 ? <Empty>Hareket yok.</Empty> : (
            <Table head={["Tarih", "İşlem", "Miktar", "Açıklama", "Depo", "Sahibi", "Yapan"]}
              foot={<tr><td colSpan={7} className="small">{refs!.company} malı giren: <b>{qty(firmaIn)}</b> · çıkan: <b>{qty(-firmaOut)}</b> · kalan (tüm depolar): <b>{qty(bal.get(sel.id) ?? 0)}</b></td></tr>}>
              {moves.map((m) => <tr key={m.id}><td>{dt(m.createdAt)}</td><td>{MOVE_KIND[m.kind]}</td><td className="r">{qty(m.quantity)}</td><td className="small">{m.note}</td><td>{m.warehouse.name}</td><td>{refs!.ownerName(m.owner, m.ownerPartnerId)}</td><td>{m.user?.name ?? "—"}</td></tr>)}
            </Table>
          )}
        </Card>
      ) : null}
    </>
  );
}
