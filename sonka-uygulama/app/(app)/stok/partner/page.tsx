import { can, requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { dt, n, parseDate, qty, parseDateEnd } from "@/lib/format";
import { moveKindLabel, stockRefs } from "@/lib/stockView";
import Link from "next/link";
import { PageHead, Card, Stat, Table, Empty, SubTabs } from "@/components/ui";
import { sideTabs } from "@/lib/menu-tabs";
import { partnerStockReport } from "@/lib/partnerStock";

type SP = { partner?: string; bas?: string; bit?: string };

/** Partnerin gönderdiği ürünler: kaç geldi, kime verildi, kim kullandı, şu an kimde */
export default async function PartnerStok({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requirePerm("stock.viewAll", "stock.manage");
  const sp = await searchParams;
  const refs = await stockRefs();
  const pid = sp.partner ?? refs.partners[0]?.id;
  const partner = refs.partners.find((p) => p.id === pid);
  const bas = parseDate(sp.bas ?? "");
  const bit = parseDateEnd(sp.bit ?? "");
  
  const range = bas || bit ? { createdAt: { ...(bas ? { gte: bas } : {}), ...(bit ? { lte: bit } : {}) } } : {};
  const own = { owner: "PARTNER" as const, ownerPartnerId: pid };
  const [incoming, used, loaned, now, moves, levels] = partner ? await Promise.all([
    db.stockMovement.aggregate({ where: { ...own, kind: "IN" }, _sum: { quantity: true } }),
    db.stockMovement.aggregate({ where: { ...own, refType: "WorkOrderItem", kind: { in: ["OUT", "IN"] } }, _sum: { quantity: true } }),
    // Firmaya geçen: ödünç kapatma (LOAN) + iş kaleminde otomatik stok transferi
    db.stockMovement.aggregate({ where: { ...own, OR: [{ kind: "LOAN", quantity: { lt: 0 } }, { refType: "WorkOrderItem", kind: "TRANSFER" }] }, _sum: { quantity: true } }),
    db.stockLevel.aggregate({ where: own, _sum: { quantity: true } }),
    db.stockMovement.findMany({ where: { ...own, ...range }, orderBy: { createdAt: "desc" }, take: 300, include: { product: true, warehouse: true, user: { select: { name: true } } } }),
    db.stockLevel.findMany({ where: { ...own, NOT: { quantity: 0 } }, include: { product: true, warehouse: true } }),
  ]) : [null, null, null, null, [], []];
  const report = partner ? await partnerStockReport(partner.id) : { rows: [], debt: [] };
  const holders = [...new Map(report.rows.map((r) => [r.warehouseId, { id: r.warehouseId, name: r.holder ? `${r.holder} (${r.warehouse})` : r.warehouse }])).values()];
  return (
    <>
      <PageHead title="Partner stoğu" sub="Partnerin gönderdiği ürünler: kaç geldi, hangi depoya / personele verildi, kim kullandı, şu an kimde.">
        {partner ? <a className="btn" href={`/stok/partner/disa-aktar?partner=${partner.id}`}>Excel&apos;e aktar</a> : null}
      </PageHead>
      <SubTabs items={await sideTabs("stock", "/stok")} active="/stok/partner" />
      <Card>
        <form className="inline" action="/stok/partner">
          <label className="f">Partner<select name="partner" defaultValue={pid}>{refs.partners.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
          <label className="f">Başlangıç<input type="date" name="bas" defaultValue={sp.bas} /></label>
          <label className="f">Bitiş<input type="date" name="bit" defaultValue={sp.bit} /></label>
          <button>Filtrele</button>
        </form>
      </Card>
      {!partner ? <Card><Empty>Partner yok. Partnerler Ayarlar → Partnerler&apos;den açılır.</Empty></Card> : (
        <>
          <div className="grid g4" style={{ marginBottom: 14 }}>
            <Stat color="aqua" label={`${partner.name}'dan gelen · tüm zamanlar`} value={qty(n(incoming?._sum.quantity))} />
            <Stat color="green" label="Servislerde kullanılan · tüm zamanlar" value={qty(-n(used?._sum.quantity))} />
            <Stat color="yellow" label="Borca sayılan (firmaya geçen) · tüm zamanlar" value={qty(-n(loaned?._sum.quantity))} />
            <Stat color="purple" label={`${partner.name} malı şu an (tüm depolar)`} value={qty(n(now?._sum.quantity))} />
          </div>
          {report.debt.length ? (
            <section className="card" style={{ borderColor: "var(--red, #d33)" }}>
              <h2 style={{ margin: "0 0 8px", color: "var(--red, #d33)" }}>{partner.name} borcu (firma malından kullanılan, kapatılmamış ödünç)</h2>
              <Table head={["Ürün", "Borç adedi", "Kullanıldığı servisler"]}>
                {report.debt.map((d) => <tr key={d.productId}><td>{d.product}</td><td className="r" style={{ color: "var(--red, #d33)", fontWeight: 600 }}>{qty(d.quantity)}</td><td className="small">{d.jobs.map((j) => <Link key={j.id} href={`/is-emirleri/${j.id}`} style={{ marginRight: 8 }}>Servis #{j.orderNo}</Link>)}{d.manual ? <span className="muted">{d.jobs.length ? " · " : ""}{d.manual} kayıt servise bağlı değil (eksi stoktan elle)</span> : null}</td></tr>)}
              </Table>
              <p className="small muted">Partner kendi malını gönderince Stok → Eksi stok / ödünç sayfasından ödüncü kapatın.</p>
            </section>
          ) : null}
          {holders.map((h) => (
            <Card key={h.id} title={h.name}>
              <Table head={["Ürün", "Alınan", "Verilen", "Serviste kullanılan", "Elde duran", "Borç"]}>
                {report.rows.filter((r) => r.warehouseId === h.id).map((r) => <tr key={r.productId}><td>{r.product}</td><td className="r">{qty(r.received)}</td><td className="r">{qty(r.given)}</td><td className="r">{qty(r.used)}</td><td className="r"><b>{qty(r.onHand)}</b></td><td className="r" style={r.debt ? { color: "var(--red, #d33)" } : undefined}>{r.debt ? qty(r.debt) : ""}</td></tr>)}
              </Table>
            </Card>
          ))}
          <Card title="Şu an kimde">
            {levels.length === 0 ? <Empty>Partner malı girişini Hareketler veya Toplu giriş ekranında &quot;Stok sahibi: {partner.name}&quot; seçerek yapın.</Empty> : (
              <Table head={["Depo", "Ürün", "Miktar"]}>{levels.map((l) => <tr key={l.id}><td>{l.warehouse.name}</td><td>{l.product.name}</td><td className="r">{qty(l.quantity)}</td></tr>)}</Table>
            )}
          </Card>
          <Card title="Hareketler">
            {moves.length === 0 ? <Empty>Hareket yok.</Empty> : (
              <Table head={["Tarih", "İşlem", "Ürün", "Miktar", "Depo", "Açıklama", "Yapan"]}>
                {moves.map((m) => <tr key={m.id}><td>{dt(m.createdAt)}</td><td>{moveKindLabel(m)}</td><td>{m.product.name}</td><td className="r">{qty(m.quantity)}</td><td>{m.warehouse.name}</td><td className="small">{m.note}</td><td>{m.user?.name ?? "—"}</td></tr>)}
              </Table>
            )}
          </Card>
        </>
      )}
    </>
  );
}
