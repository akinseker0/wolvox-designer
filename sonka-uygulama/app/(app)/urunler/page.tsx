import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, dt, monthsText, n, parseDate, qty, tl, parseDateEnd } from "@/lib/format";
import { moveKindLabel, moveSources, stockRefs } from "@/lib/stockView";
import { PageHead, Card, Table, Empty, SubTabs } from "@/components/ui";
import { sideTabs } from "@/lib/menu-tabs";
import { Submit } from "@/components/client";
import { deleteProduct, removeProductImage, saveProductWarranty, uploadProductImage } from "@/app/actions/catalog";
import { WarrantyField } from "./warranty-field";
import { deleteMovement, saveLocation } from "@/app/actions/stock";
import { PRODUCT_KIND, reservedMap, serialBalances } from "@/lib/stockExtra";
import { ProductForm } from "./product-form";
import { FEATURES } from "@/lib/features";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";
import { priceHistory, priceText, type PriceRow } from "@/lib/priceHistory";

const lastLine = (label: string, r: PriceRow | undefined) => (
  <div>{label}: {r ? <><b>{priceText(r.price, r.cur)}</b> · {d(r.date)} · {r.href ? <Link href={r.href}>{r.doc}</Link> : r.doc} · {r.who}</> : "yok"}</div>
);

type SP = { q?: string; grup?: string; tur?: string; id?: string; bas?: string; bit?: string; sayfa?: string };
const PAGE = 500;

export default async function Urunler({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requirePerm("catalog.manage");
  const sp = await searchParams;
  const q = sp.q?.trim();
  const where: Prisma.ProductWhereInput = {
    deletedAt: null,
    ...(sp.grup ? { OR: [{ categoryId: sp.grup }, { category: { parentId: sp.grup } }] } : {}),
    ...(sp.tur && PRODUCT_KIND[sp.tur] ? { kind: sp.tur } : {}),
    ...(q ? { AND: [{ OR: [{ name: { contains: q } }, { code: { contains: q } }, { barcode: { contains: q } }, { model: { contains: q } }] }] } : {}),
  };
  const page = Math.max(1, Math.floor(Number(sp.sayfa)) || 1);
  const [rate, cats, total, products, firmaSums, found] = await Promise.all([
    db.exchangeRate.findFirst({ orderBy: { createdAt: "desc" } }),
    db.category.findMany({ orderBy: { name: "asc" } }),
    db.product.count({ where: { deletedAt: null } }),
    db.product.findMany({ where, orderBy: { name: "asc" }, skip: (page - 1) * PAGE, take: PAGE, include: { category: true, unit: true } }),
    db.stockLevel.groupBy({ by: ["productId"], where: { owner: "FIRMA" }, _sum: { quantity: true } }),
    db.product.count({ where }),
  ]);
  const pages = Math.max(1, Math.ceil(found / PAGE));
  const bal = new Map(firmaSums.map((s) => [s.productId, n(s._sum.quantity)]));
  const r = rate ? n(rate.usdTry) : null;
  const sel = sp.id ? await db.product.findFirst({ where: { id: sp.id, deletedAt: null }, include: { unit: true, stockLevels: { include: { warehouse: true } }, locations: true } }) : null;
  const unit2 = sel?.unit2Id ? await db.unit.findUnique({ where: { id: sel.unit2Id } }) : null;
  const reserved = sel ? (await reservedMap(db, [sel.id])).get(sel.id) ?? 0 : 0;
  const serialsIn = sel?.trackMode ? (await serialBalances(db, sel.id)).filter((b) => b.qty > 0) : [];
  const serialRows = serialsIn.length ? await db.stockSerial.findMany({ where: { id: { in: [...new Set(serialsIn.map((b) => b.serialId))] } }, orderBy: { code: "asc" } }) : [];
  const refs = sel ? await stockRefs() : null;
  // [MÜŞTERİ 2026-12-30] Son alış / son satış: gerçekleşen son belgeden, fiyat geçmişi sayfasıyla aynı hesap
  const showLast = !!sel && can(u, "prices.view") && (u.isSuper || !can(u, "staff.technician"));
  const lastPrices = showLast ? await priceHistory(sel!.id, sel!.vatRate) : null;
  const bas = parseDate(sp.bas ?? "");
  const bit = parseDateEnd(sp.bit ?? "");
  
  const moves = sel ? await db.stockMovement.findMany({
    where: { productId: sel.id, ...(bas || bit ? { AND: [{ OR: [{ date: { ...(bas ? { gte: bas } : {}), ...(bit ? { lte: bit } : {}) } }, { date: null, createdAt: { ...(bas ? { gte: bas } : {}), ...(bit ? { lte: bit } : {}) } }] }] } : {}) }, // belge tarihi, yoksa kayıt anı
    orderBy: { createdAt: "desc" }, take: 200, include: { warehouse: true, user: { select: { name: true } } },
  }) : [];
  const src = await moveSources(moves);
  const delMove = can(u, "stock.manage");
  const firmaIn = moves.filter((m) => m.owner === "FIRMA" && n(m.quantity) > 0).reduce((s, m) => s + n(m.quantity), 0);
  const firmaOut = moves.filter((m) => m.owner === "FIRMA" && n(m.quantity) < 0).reduce((s, m) => s + n(m.quantity), 0);
  const keep = new URLSearchParams(Object.entries({ q: sp.q, grup: sp.grup, tur: sp.tur }).filter(([, v]) => v) as [string, string][]);
  // [MÜŞTERİ 2026-12-21] Depolardaki miktar tablosu: kullanımdaki depolar (miktarı 0 olsa da, min / max için) + miktarı olan her depo.
  // Kapatılmış depoda 0 kalan eski kayıtlar gösterilmez.
  const whRows = sel && refs ? (() => {
    const rows: { key: string; whId: string; name: string; owner: string; ownerPartnerId: string | null; qty: number }[] = [];
    for (const l of sel.stockLevels) {
      if (!l.warehouse.isActive && n(l.quantity) === 0) continue;
      rows.push({ key: l.id, whId: l.warehouseId, name: l.warehouse.name, owner: l.owner, ownerPartnerId: l.ownerPartnerId, qty: n(l.quantity) });
    }
    for (const w of refs.warehouses) if (w.type !== "PARTNER" && !rows.some((r) => r.whId === w.id)) rows.push({ key: w.id, whId: w.id, name: w.name, owner: "FIRMA", ownerPartnerId: null, qty: 0 });
    return rows;
  })() : [];
  const link = (id: string) => { const k = new URLSearchParams(keep); if (page > 1) k.set("sayfa", String(page)); k.set("id", id); return `/urunler?${k}`; };
  const pageHref = (p: number) => { const k = new URLSearchParams(keep); k.set("sayfa", String(p)); return `/urunler?${k}`; };

  return (
    <>
      <PageHead title={`Ürün kartları (${total})`}>
        <Link className="btn primary" href="/urunler/yeni">Ürün ekle</Link>
      </PageHead>
      <SubTabs items={await sideTabs("stock", "/urunler")} active="/urunler" />
      {/* [2026-12-29 ekran incelemesi 12] kart seçilmemişken liste tam genişlikte; sağda boş "kart seçin" kutusu yok */}
      <div className={sel ? "stok-kart" : undefined} style={{ alignItems: "start" }}>
        <div className={sel ? "sk-list" : undefined}>
        <Card>
          <form className="inline" action="/urunler" style={{ marginBottom: 8 }}>
            <input name="q" defaultValue={sp.q} placeholder="Ürün adı, kodu veya barkod ara..." />
            <select name="grup" defaultValue={sp.grup ?? ""}><option value="">Tüm gruplar</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.parentId ? `  ↳ ${c.name}` : c.name}</option>)}</select>
            <select name="tur" defaultValue={sp.tur ?? ""}><option value="">Tüm türler</option>{Object.entries(PRODUCT_KIND).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
            <button>Filtrele</button>
          </form>
          {products.length === 0 ? <Empty add={!sp.q && !sp.grup && !sp.tur ? { href: "/urunler/yeni", label: "İlk ürünü ekle" } : null}>{!sp.q && !sp.grup && !sp.tur ? "Henüz ürün yok. Sattığınız ve kullandığınız ürünler burada listelenir." : "Aramaya uyan ürün yok."}</Empty> : (
            <Table head={sel ? ["Kod", "Ürün adı", "Bakiye"] : ["Kod", "Grup", "Ürün adı", "Tür", "Satış F.", "Bakiye"]} foot={pages > 1 ? <tr><td colSpan={sel ? 3 : 6} className="small muted">{found} kart · sayfa {page} / {pages} {page > 1 ? <Link href={pageHref(page - 1)}>← Önceki</Link> : null} {page < pages ? <Link href={pageHref(page + 1)}>Sonraki →</Link> : null}</td></tr> : undefined}>
              {products.map((p) => (
                <tr key={p.id} style={p.id === sel?.id ? { background: "var(--hl, #eef4ff)" } : undefined}>
                  {sel ? <><td>{p.code ?? "—"}</td><td><Link href={link(p.id)}>{p.name}</Link><div className="small muted">{[p.category?.name, PRODUCT_KIND[p.kind] ?? p.kind, p.salePrice != null ? tl(p.salePrice) : null, p.warranty ? `garantili${p.warrantyMonths ? " " + monthsText(p.warrantyMonths) : ""}` : null].filter(Boolean).join(" · ")}</div></td></> : <>
                  <td>{p.code ?? "—"}</td><td>{p.category?.name ?? "—"}</td><td><Link href={link(p.id)}>{p.name}</Link></td>
                  <td className="small">{PRODUCT_KIND[p.kind] ?? p.kind}</td>
                  <td className="r">{p.salePrice != null ? tl(p.salePrice) : "—"}</td></>}
                  <td className="r" style={(bal.get(p.id) ?? 0) < 0 || (p.minQty != null && (bal.get(p.id) ?? 0) < n(p.minQty)) ? { color: "var(--bad)" } : undefined}>{qty(bal.get(p.id) ?? 0)}</td>
                </tr>
              ))}
            </Table>
          )}
        </Card>
        </div>
        <div className={sel ? "sk-detail" : undefined}>
          {!sel ? null : (
            <>
              <Card title={sel.name} right={<span className="small">{qty(bal.get(sel.id) ?? 0)} {sel.unit?.name ?? ""} · {refs!.company} malı{reserved ? <> · ayrılan {qty(reserved)} · kullanılabilir <b>{qty((bal.get(sel.id) ?? 0) - reserved)}</b></> : null}</span>}>
                <div className="small" style={{ marginBottom: 6 }}>
                  {PRODUCT_KIND[sel.kind]}{unit2 && sel.unit2Factor ? <> · 1 {unit2.name} = {qty(sel.unit2Factor)} {sel.unit?.name ?? ""}</> : null}
                  {sel.minQty != null && (bal.get(sel.id) ?? 0) < n(sel.minQty) ? <b style={{ color: "var(--bad)" }}> · Kritik: minimum {qty(sel.minQty)}</b> : null}
                  {" · "}<Link href={`/stok/fiyat-gecmisi?u=${sel.id}`}>Fiyat geçmişi</Link>
                  {sel.trackMode ? <> · <Link href={`/stok/seri?urun=${sel.id}`}>Seri / lot</Link></> : null}
                </div>
                {lastPrices ? (
                  <div className="small" style={{ marginBottom: 6 }}>
                    {lastLine("Son alış (KDV hariç)", lastPrices.buys[0])}
                    {lastLine("Son satış (KDV hariç)", lastPrices.sells[0])}
                  </div>
                ) : null}
                {/* [MÜŞTERİ 2026-12-22] Garantili ürün ve garanti süresi kartın üstünde, kendi Kaydet düğmesiyle */}
                {can(u, "catalog.manage") ? (
                  <KeepForm action={saveProductWarranty} className="warranty-card" key={`${sel.id}-${sel.warranty}-${sel.warrantyMonths}`}>
                    <input type="hidden" name="id" value={sel.id} />
                    <WarrantyField defaultOn={sel.warranty} defaultMonths={sel.warrantyMonths} save={<Submit className="sm primary">Kaydet</Submit>} />
                  </KeepForm>
                ) : sel.warranty ? <p className="small"><b>Garantili ürün{sel.warrantyMonths ? ` · ${monthsText(sel.warrantyMonths)}` : ""}</b></p> : null}
                {/* [MÜŞTERİ 2026-12-21] Ürün resmi kalır (teklifte de görünür); teknik doküman bölümü kapalı */}
                <div className="row-between" style={{ marginBottom: 8, gap: 8, flexWrap: "wrap" }}>
                  {sel.imageUrl ? <img src={sel.imageUrl} alt={`${sel.name} resmi`} style={{ maxHeight: 90, borderRadius: 6 }} /> : <span className="muted small">Ürün resmi yok</span>}
                  {can(u, "catalog.manage") ? (
                    <span className="inline">
                      <KeepForm action={uploadProductImage} className="inline"><input type="hidden" name="id" value={sel.id} /><input type="file" name="file" accept="image/*" required aria-label="Ürün resmi" /><Submit className="sm">{sel.imageUrl ? "Resmi değiştir" : "Resim ekle"}</Submit></KeepForm>
                      {sel.imageUrl ? <KeepForm action={removeProductImage}><input type="hidden" name="id" value={sel.id} /><Submit className="sm danger" confirm="Ürün resmi kaldırılsın mı? Tekliflerde de görünmez.">Resmi kaldır</Submit></KeepForm> : null}
                    </span>
                  ) : null}
                </div>
                <ProductForm p={sel} rate={r} />
                {can(u, "catalog.delete") ? <KeepForm action={deleteProduct} style={{ marginTop: 8 }}><input type="hidden" name="id" value={sel.id} /><Submit className="sm danger" confirm="Ürün silinsin mi?">Sil</Submit></KeepForm> : null}
              </Card>
              {can(u, "stock.manage") ? <p className="actions"><Link className="btn" href={`/stok?urun=${sel.id}&islem=IN#stok-islem`}>Stok girişi</Link><Link className="btn" href={`/stok?urun=${sel.id}&islem=OUT#stok-islem`}>Stok çıkışı</Link><Link className="btn" href={`/stok?urun=${sel.id}&islem=TRANSFER#stok-islem`}>Transfer</Link></p> : null}
              <Card title="Depolardaki miktar" right={<span className="small muted">Toplam {qty(bal.get(sel.id) ?? 0)} {sel.unit?.name ?? ""}</span>}>
                {whRows.length === 0 ? <Empty>Hiçbir depoda kayıt yok.</Empty> : (
                  <Table head={["Depo", ...(FEATURES.partner ? ["Sahibi"] : []), "Miktar", "Min / max"]}>
                    {whRows.map((w) => {
                      const loc = sel.locations.find((x) => x.warehouseId === w.whId);
                      const low = loc?.minQty != null && w.owner === "FIRMA" && w.qty < n(loc.minQty);
                      return (
                        <tr key={w.key}>
                          <td>{w.name}</td>
                          {FEATURES.partner ? <td>{refs!.ownerName(w.owner as never, w.ownerPartnerId)}</td> : null}
                          <td className="r"><b style={w.qty < 0 || low ? { color: "var(--bad)" } : undefined}>{qty(w.qty)}</b> {sel.unit?.name ?? ""}{low ? <div className="small" style={{ color: "var(--bad)" }}>min {qty(loc!.minQty!)} altında</div> : null}</td>
                          <td>{can(u, "stock.manage") && w.owner === "FIRMA" && refs!.warehouses.some((x) => x.id === w.whId && x.type !== "PARTNER") ? (
                            <KeepForm action={saveLocation} className="inline">
                              <input type="hidden" name="productId" value={sel.id} /><input type="hidden" name="warehouseId" value={w.whId} />
                              <NumInput kind="qty" name="minQty" placeholder="Min" aria-label={`${w.name} min`} defaultValue={loc?.minQty != null ? String(n(loc.minQty)) : ""} style={{ width: 64 }} />
                              <NumInput kind="qty" name="maxQty" placeholder="Max" aria-label={`${w.name} max`} defaultValue={loc?.maxQty != null ? String(n(loc.maxQty)) : ""} style={{ width: 64 }} />
                              <Submit className="sm">Kaydet</Submit>
                            </KeepForm>
                          ) : <span className="small muted">{loc?.minQty != null || loc?.maxQty != null ? `${loc?.minQty != null ? qty(loc.minQty) : "—"} / ${loc?.maxQty != null ? qty(loc.maxQty) : "—"}` : "—"}</span>}</td>
                        </tr>
                      );
                    })}
                  </Table>
                )}
              </Card>
              {sel.trackMode ? (
                <Card title={`Stoktaki ${sel.trackMode === "SERI" ? "seri numaraları" : "lotlar"} (${serialRows.length})`}>
                  {serialRows.length === 0 ? <Empty>Stokta kayıtlı numara yok.</Empty> : (
                    <div className="small">{serialRows.map((r) => {
                      const at = serialsIn.filter((b) => b.serialId === r.id);
                      return <span key={r.id} style={{ marginRight: 10 }}><Link href={`/stok/seri?q=${encodeURIComponent(r.code)}&urun=${sel.id}`}>{r.code}</Link>{sel.trackMode === "LOT" ? ` (${at.map((b) => `${qty(b.qty)} · ${refs!.warehouses.find((w) => w.id === b.warehouseId)?.name ?? ""}`).join(", ")})` : ` · ${at.map((b) => refs!.warehouses.find((w) => w.id === b.warehouseId)?.name ?? "").join(", ")}`}</span>;
                    })}</div>
                  )}
                </Card>
              ) : null}
              {/* [MÜŞTERİ 2026-12-21] Teknik doküman ve görseller bölümü kaldırıldı; kayıtlı dosyalar silinmedi */}
              <Card title={`Stok hareketleri · ${sel.name}`}>
                <form className="inline" action="/urunler" style={{ marginBottom: 8 }}>
                  {[...keep.entries()].map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
                  <input type="hidden" name="id" value={sel.id} />
                  <label className="f">Başlangıç<input type="date" name="bas" defaultValue={sp.bas} /></label>
                  <label className="f">Bitiş<input type="date" name="bit" defaultValue={sp.bit} /></label>
                  <button>Filtrele</button>
                </form>
                {moves.length === 0 ? <Empty>Hareket yok.</Empty> : (
                  <Table head={["Tarih", "İşlem", "Miktar", "Açıklama", "Depo", ...(FEATURES.partner ? ["Sahibi"] : []), "Yapan", ""]}
                    foot={<tr><td colSpan={FEATURES.partner ? 8 : 7} className="small">{FEATURES.partner ? `${refs!.company} malı giren` : "Giren"}: <b>{qty(firmaIn)}</b> · çıkan: <b>{qty(firmaOut ? -firmaOut : 0)}</b> · kalan (tüm depolar): <b>{qty(bal.get(sel.id) ?? 0)}</b></td></tr>}>
                    {moves.map((m) => <tr key={m.id}><td>{dt(m.date ?? m.createdAt)}</td><td>{moveKindLabel(m)}</td><td className="r">{qty(m.quantity)}</td><td className="small">{(() => { const r = src(m); return r ? (r.href ? <Link href={r.href}>{r.label}</Link> : r.label) : null; })()} {m.note}</td><td>{m.warehouse.name}</td>{FEATURES.partner ? <td>{refs!.ownerName(m.owner, m.ownerPartnerId)}</td> : null}<td>{m.user?.name ?? "—"}</td>
                      <td>{delMove && m.manual && m.kind !== "LOAN" ? <KeepForm action={deleteMovement}><input type="hidden" name="id" value={m.id} /><Submit className="sm danger" confirm="Hareket silinsin mi? Miktar geri alınır.">Sil</Submit></KeepForm> : null}</td></tr>)}
                  </Table>
                )}
              </Card>
            </>
          )}
        </div>
      </div>
    </>
  );
}
