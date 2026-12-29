import Link from "next/link";
import { FEATURES } from "@/lib/features";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { dt, qty, tl } from "@/lib/format";
import { MOVE_KIND, moveKindLabel, moveSources, stockRefs } from "@/lib/stockView";
import { movementWhere, type MoveFilter } from "@/lib/stockQuery";
import { PageHead, Card, Table, Empty, SubTabs } from "@/components/ui";
import { sideTabs } from "@/lib/menu-tabs";
import { Submit } from "@/components/client";
import { deleteMovement } from "@/app/actions/stock";
import { KeepForm } from "@/components/keep-form";

const PAGE = 500;

export default async function Hareketler({ searchParams }: { searchParams: Promise<MoveFilter & { sayfa?: string }> }) {
  const u = await requirePerm("stock.viewAll", "stock.manage");
  const sp = await searchParams;
  const refs = await stockRefs();
  const manage = can(u, "stock.manage");
  const { sayfa, ...f } = sp;
  const page = Math.max(1, Math.floor(Number(sayfa)) || 1);
  const [rows, count] = await Promise.all([
    db.stockMovement.findMany({ where: movementWhere(f), orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE, take: PAGE, include: { product: true, warehouse: true, user: { select: { name: true } } } }),
    db.stockMovement.count({ where: movementWhere(f) }),
  ]);
  const src = await moveSources(rows);
  const pages = Math.max(1, Math.ceil(count / PAGE));
  const pageHref = (p: number) => `/stok/hareketler?${new URLSearchParams({ ...(Object.fromEntries(Object.entries(f).filter(([, v]) => v)) as Record<string, string>), sayfa: String(p) })}`;
  const exportQs = new URLSearchParams(Object.entries(f).filter(([, v]) => v) as [string, string][]).toString();
  return (
    <>
      <PageHead title="Stok hareketleri" sub="Giriş, çıkış ve transferlerin tamamı. Elle yapılmış hareket silinebilir; servise bağlı hareket servisten düzeltilir.">
        {can(u, "stock.export") ? <a className="btn" href={`/stok/hareketler/disa-aktar${exportQs ? "?" + exportQs : ""}`}>Excel&apos;e aktar</a> : null}
      </PageHead>
      <SubTabs items={await sideTabs("stock", "/stok")} active="/stok/hareketler" />
      {manage ? <p className="small muted">Stok girişi, çıkışı ve transfer: <Link href="/stok#stok-islem">Stok</Link> sayfasında.</p> : null}
      <Card>
        <form className="inline" action="/stok/hareketler" style={{ marginBottom: 8 }}>
          <input name="q" defaultValue={sp.q} placeholder="Ürün, kod, açıklama..." />
          <select name="depo" defaultValue={sp.depo ?? ""}><option value="">Tüm depolar</option>{refs.warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select>
          <select name="islem" defaultValue={sp.islem ?? ""}><option value="">Tüm işlemler</option>{Object.entries(MOVE_KIND).map(([k, v]) => <option key={k} value={k}>{v}</option>)}<option value="FIRE">Fire</option><option value="HURDA">Hurda</option></select>
          <label className="f">Başlangıç<input type="date" name="bas" defaultValue={sp.bas} /></label>
          <label className="f">Bitiş<input type="date" name="bit" defaultValue={sp.bit} /></label>
          <button>Filtrele</button>
        </form>
        {rows.length === 0 ? <Empty>Hareket yok.</Empty> : (
          <Table head={["Tarih", "İşlem", "Ürün", "Miktar", "Birim maliyet", "Tutar", "Depo", ...(FEATURES.partner ? ["Sahibi"] : []), "Açıklama", "Yapan", ""]} foot={<tr><td colSpan={FEATURES.partner ? 11 : 10} className="small muted">{count} hareket{pages > 1 ? <> · sayfa {page} / {pages} {page > 1 ? <Link href={pageHref(page - 1)}>← Önceki</Link> : null} {page < pages ? <Link href={pageHref(page + 1)}>Sonraki →</Link> : null}</> : null}</td></tr>}>
            {rows.map((m) => {
              const ref = src(m);
              return (
                <tr key={m.id}>
                  <td>{dt(m.date ?? m.createdAt)}</td><td>{moveKindLabel(m)}</td>
                  <td><Link href={`/urunler?id=${m.productId}`}>{m.product.name}</Link></td>
                  <td className="r">{qty(m.quantity)}</td><td className="r">{m.unitCost != null ? tl(m.unitCost) : ""}</td><td className="r">{m.amount != null ? tl(m.amount) : ""}</td><td>{m.warehouse.name}</td>{FEATURES.partner ? <td>{refs.ownerName(m.owner, m.ownerPartnerId)}</td> : null}
                  <td className="small">{ref ? (ref.href ? <Link href={ref.href}>{ref.label}</Link> : ref.label) : null} {m.note}</td>
                  <td>{m.user?.name ?? "—"}</td>
                  <td>{manage && m.manual && m.kind !== "LOAN" ? <KeepForm action={deleteMovement}><input type="hidden" name="id" value={m.id} /><Submit className="sm danger" confirm="Hareket silinsin mi? Miktar geri alınır.">Sil</Submit></KeepForm> : null}</td>
                </tr>
              );
            })}
          </Table>
        )}
      </Card>
    </>
  );
}
