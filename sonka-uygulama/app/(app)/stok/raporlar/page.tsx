import Link from "next/link";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, isoDate, n, parseDate, parseDateEnd, qty, tl } from "@/lib/format";
import { stockRefs } from "@/lib/stockView";
import { PRODUCT_KIND, SCRAP_REASON, reservedMap } from "@/lib/stockExtra";
import { averageCosts } from "@/lib/stock-cost";
import { PageHead, Card, Table, Empty, SubTabs, Stat } from "@/components/ui";
import { sideTabs } from "@/lib/menu-tabs";

type SP = { r?: string; gun?: string; bas?: string; bit?: string; depo?: string };

/** Stok raporları: kritik stok (min altı), hareketsiz stok, fire / hurda */
export default async function StokRaporlari({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requirePerm("stock.viewAll", "stock.manage");
  const sp = await searchParams;
  const r = ["kritik", "hareketsiz", "fire"].includes(sp.r ?? "") ? sp.r! : "kritik";
  const refs = await stockRefs();
  const wm = new Map(refs.warehouses.map((w) => [w.id, w.name]));
  const tab = (v: string, label: string) => <Link className={`btn sm${r === v ? " primary" : ""}`} href={`/stok/raporlar?r=${v}`}>{label}</Link>;
  let body: React.ReactNode = null;

  if (r === "kritik") {
    // ürün geneli min (firma malı toplam) ve depo bazında min (ProductLocation)
    const prods = await db.product.findMany({ where: { deletedAt: null, OR: [{ minQty: { not: null } }, { maxQty: { not: null } }, { locations: { some: { OR: [{ minQty: { not: null } }, { maxQty: { not: null } }] } } }] }, select: { id: true, name: true, code: true, kind: true, minQty: true, maxQty: true, unit: { select: { name: true } }, locations: true } });
    const ids = prods.map((p) => p.id);
    const [lv, res] = await Promise.all([
      db.stockLevel.groupBy({ by: ["productId", "warehouseId"], where: { productId: { in: ids }, owner: "FIRMA" }, _sum: { quantity: true } }),
      reservedMap(db, ids),
    ]);
    const tot = new Map<string, number>(), byWh = new Map<string, number>();
    for (const l of lv) { const v = n(l._sum.quantity); tot.set(l.productId, (tot.get(l.productId) ?? 0) + v); byWh.set(`${l.productId}:${l.warehouseId}`, v); }
    type Row = { key: string; p: (typeof prods)[number]; where: string; onHand: number; free: number; min: number | null; max: number | null };
    const rows: Row[] = [];
    for (const p of prods) {
      const onHand = tot.get(p.id) ?? 0, free = onHand - (res.get(p.id) ?? 0);
      const min = p.minQty == null ? null : n(p.minQty), max = p.maxQty == null ? null : n(p.maxQty);
      if ((min != null && free < min) || (max != null && onHand > max)) rows.push({ key: p.id, p, where: "Tüm depolar", onHand, free, min, max });
      for (const l of p.locations) {
        const lmin = l.minQty == null ? null : n(l.minQty), lmax = l.maxQty == null ? null : n(l.maxQty);
        const q = byWh.get(`${p.id}:${l.warehouseId}`) ?? 0;
        if ((lmin != null && q < lmin) || (lmax != null && q > lmax)) rows.push({ key: `${p.id}:${l.warehouseId}`, p, where: wm.get(l.warehouseId) ?? "?", onHand: q, free: q, min: lmin, max: lmax });
      }
    }
    rows.sort((a, b) => a.p.name.localeCompare(b.p.name, "tr"));
    body = rows.length === 0 ? <Empty>Min altında ya da max üstünde ürün yok. Min / max ürün kartında, depo bazında ürün kartındaki depo satırında yazılır.</Empty> : (
      <Table head={["Ürün", "Tür", "Depo", "Eldeki", "Min", "Max", "Durum", "Önerilen sipariş"]}>
        {rows.map((x) => {
          const low = x.min != null && x.free < x.min;
          const need = low ? (x.max ?? x.min!) - x.free : 0;
          return (
            <tr key={x.key}>
              <td><Link href={`/urunler?id=${x.p.id}`}>{x.p.name}</Link>{x.p.code ? <div className="small muted">{x.p.code}</div> : null}</td>
              <td>{PRODUCT_KIND[x.p.kind] ?? x.p.kind}</td><td>{x.where}</td>
              <td className="r">{qty(x.onHand)}</td>
              <td className="r">{x.min == null ? "—" : qty(x.min)}</td><td className="r">{x.max == null ? "—" : qty(x.max)}</td>
              <td style={{ color: low ? "var(--bad)" : "var(--warn, orange)" }}>{low ? "Min altında" : "Max üstünde"}</td>
              <td className="r">{need > 0 ? `${qty(need)} ${x.p.unit?.name ?? ""}` : "—"}</td>
            </tr>
          );
        })}
      </Table>
    );
  }

  if (r === "hareketsiz") {
    const gun = Math.min(Math.max(Number(sp.gun) || 90, 7), 3650);
    const since = new Date(Date.now() - gun * 86400000);
    const lv = await db.stockLevel.groupBy({ by: ["productId"], where: { owner: "FIRMA", product: { deletedAt: null }, ...(sp.depo ? { warehouseId: sp.depo } : {}) }, _sum: { quantity: true } });
    const stocked = lv.filter((l) => n(l._sum.quantity) > 0);
    const ids = stocked.map((l) => l.productId);
    // son çıkış: satış, fatura, servis, üretim tüketimi, fire (transfer ve sayım düzeltmesi sayılmaz)
    const last = ids.length ? await db.stockMovement.groupBy({ by: ["productId"], where: { productId: { in: ids }, owner: "FIRMA", quantity: { lt: 0 }, kind: { notIn: ["TRANSFER", "ADJUST"] }, ...(sp.depo ? { warehouseId: sp.depo } : {}) }, _max: { createdAt: true } }) : [];
    const lm = new Map(last.map((l) => [l.productId, l._max.createdAt]));
    const idle = stocked.filter((l) => { const t = lm.get(l.productId); return !t || t < since; });
    const [prods, costs] = await Promise.all([
      db.product.findMany({ where: { id: { in: idle.map((l) => l.productId) } }, select: { id: true, name: true, code: true, createdAt: true, unit: { select: { name: true } } } }),
      averageCosts(db, { productIds: idle.map((l) => l.productId) }),
    ]);
    const pm = new Map(prods.map((p) => [p.id, p]));
    const rows = idle.map((l) => { const q = n(l._sum.quantity), c = costs.get(l.productId)?.avg ?? 0; return { id: l.productId, p: pm.get(l.productId), q, last: lm.get(l.productId) ?? null, value: Math.round(q * c * 100) / 100 }; })
      .sort((a, b) => b.value - a.value);
    const total = rows.reduce((s, x) => s + x.value, 0);
    body = (
      <>
        <form className="inline" action="/stok/raporlar" style={{ marginBottom: 8 }}>
          <input type="hidden" name="r" value="hareketsiz" />
          <label className="f">Son kaç gün çıkış olmayan<input name="gun" inputMode="numeric" defaultValue={String(gun)} style={{ width: 70 }} /></label>
          <label className="f">Depo<select name="depo" defaultValue={sp.depo ?? ""}><option value="">Tümü</option>{refs.warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></label>
          <button className="btn">Filtrele</button>
        </form>
        <div className="grid g3"><Stat color="blue" label="Hareketsiz ürün" value={String(rows.length)} /><Stat color="orange" label="Bağlı stok değeri (ort. maliyet)" value={tl(total)} /><Stat label="Eşik" value={`${gun} gün`} /></div>
        {rows.length === 0 ? <Empty>{gun} gündür çıkışı olmayan stoklu ürün yok.</Empty> : (
          <Table head={["Ürün", "Miktar", "Son çıkış", "Değer"]}>
            {rows.map((x) => <tr key={x.id}><td><Link href={`/urunler?id=${x.id}`}>{x.p?.name ?? "?"}</Link>{x.p?.code ? <div className="small muted">{x.p.code}</div> : null}</td><td className="r">{qty(x.q)} {x.p?.unit?.name ?? ""}</td><td>{x.last ? d(x.last) : "Hiç çıkış yok"}</td><td className="r">{tl(x.value)}</td></tr>)}
          </Table>
        )}
      </>
    );
  }

  if (r === "fire") {
    const from = sp.bas ? parseDate(sp.bas) : parseDate(`${isoDate(new Date()).slice(0, 7)}-01`); // İstanbul ayının ilk günü
    const to = sp.bit ? parseDateEnd(sp.bit) : new Date();
    const [mv, prodLines, prods] = await Promise.all([
      db.stockMovement.findMany({ where: { reason: { in: ["FIRE", "HURDA"] }, createdAt: { gte: from ?? undefined, lte: to ?? undefined } }, orderBy: { createdAt: "desc" }, take: 2000, include: { product: { select: { id: true, name: true, unit: { select: { name: true } } } }, warehouse: { select: { name: true } } } }),
      db.productionLine.findMany({ where: { scrapQty: { gt: 0 }, production: { cancelledAt: null, date: { gte: from ?? undefined, lte: to ?? undefined } } }, include: { production: { select: { id: true, docNo: true, date: true } } } }),
      db.production.findMany({ where: { scrapQty: { gt: 0 }, cancelledAt: null, date: { gte: from ?? undefined, lte: to ?? undefined } }, include: { product: { select: { name: true } } } }),
    ]);
    const costs = await averageCosts(db, { productIds: [...new Set(mv.map((m) => m.productId))] });
    const rows = [
      ...mv.map((m) => { const q = -n(m.quantity), c = m.unitCost != null ? n(m.unitCost) : costs.get(m.productId)?.avg ?? 0; return { key: m.id, date: m.createdAt, kind: SCRAP_REASON[m.reason!] ?? m.reason!, name: m.product.name, where: m.warehouse.name, q, unit: m.product.unit?.name ?? "", value: Math.round(q * c * 100) / 100, src: m.note ?? "", href: `/urunler?id=${m.product.id}` }; }),
      ...prodLines.map((l) => ({ key: l.id, date: l.production.date, kind: "Üretim malzeme firesi", name: l.name, where: "", q: n(l.scrapQty), unit: "", value: Math.round(n(l.scrapQty) * n(l.unitCost) * 100) / 100, src: `Üretim ${l.production.docNo}`, href: `/stok/uretim/${l.production.id}` })),
      ...prods.map((p) => ({ key: p.id, date: p.date, kind: "Mamul firesi", name: p.product.name, where: "", q: n(p.scrapQty), unit: "", value: Math.round(n(p.scrapQty) * n(p.unitCost) * 100) / 100, src: `Üretim ${p.docNo}`, href: `/stok/uretim/${p.id}` })),
    ].sort((a, b) => b.date.getTime() - a.date.getTime());
    const total = rows.reduce((s, x) => s + x.value, 0);
    body = (
      <>
        <form className="inline" action="/stok/raporlar" style={{ marginBottom: 8 }}>
          <input type="hidden" name="r" value="fire" />
          <label className="f">Başlangıç<input type="date" name="bas" defaultValue={from ? isoDate(from) : ""} /></label>
          <label className="f">Bitiş<input type="date" name="bit" defaultValue={to ? isoDate(to) : ""} /></label>
          <button className="btn">Filtrele</button>
        </form>
        <div className="grid g3"><Stat color="red" label="Fire / hurda tutarı" value={tl(total)} /><Stat label="Kayıt" value={String(rows.length)} /></div>
        {rows.length === 0 ? <Empty>Bu aralıkta fire ya da hurda yok. Stok çıkışında neden "Fire" ya da "Hurda" seçilince buraya düşer.</Empty> : (
          <Table head={["Tarih", "Tür", "Ürün", "Depo", "Miktar", "Maliyet", "Kaynak"]}>
            {rows.map((x) => <tr key={x.key}><td>{d(x.date)}</td><td>{x.kind}</td><td><Link href={x.href}>{x.name}</Link></td><td>{x.where || "—"}</td><td className="r">{qty(x.q)} {x.unit}</td><td className="r">{tl(x.value)}</td><td className="small">{x.src || "—"}</td></tr>)}
          </Table>
        )}
      </>
    );
  }

  return (
    <>
      <PageHead title="Stok raporları" sub="Kritik stok, hareketsiz stok ve fire / hurda. Tutarlar ağırlıklı ortalama maliyetle, KDV hariç." />
      <SubTabs items={await sideTabs("stock", "/stok")} active="/stok/raporlar" />
      <Card right={<span className="inline">{tab("kritik", "Kritik stok")}{tab("hareketsiz", "Hareketsiz stok")}{tab("fire", "Fire / hurda")}{!can(u, "stock.manage") && can(u, "finance.reports") ? <Link className="btn sm" href="/stok/maliyet">Maliyet ve değer</Link> : null}</span>}>
        {body}
      </Card>
    </>
  );
}
