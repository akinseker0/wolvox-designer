import Link from "next/link";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { dt, qty } from "@/lib/format";
import { MOVE_KIND, moveKindLabel, moveSources } from "@/lib/stockView";
import { depoSummary, depoWhere, reportWarehouses, type DepoFilter } from "@/lib/depoReport";
import { PageHead, Card, Table, Empty, SubTabs } from "@/components/ui";
import { sideTabs } from "@/lib/menu-tabs";

const PAGE = 500;

/** [WOLVOX] Depo hareket raporu: bir depoya giren ve çıkan her hareket (giriş, çıkış, transfer, fatura, servis, satış, üretim, sayım) */
export default async function DepoHareketleri({ searchParams }: { searchParams: Promise<DepoFilter & { sayfa?: string }> }) {
  const u = await requirePerm("stock.viewAll", "stock.manage");
  const sp = await searchParams;
  const whs = await reportWarehouses();
  const { sayfa, ...rest } = sp;
  const depo = whs.find((w) => w.id === rest.depo) ?? whs[0];
  const f: DepoFilter = { ...rest, depo: depo?.id };
  const page = Math.max(1, Math.floor(Number(sayfa)) || 1);
  const where = depoWhere(f);
  const [rows, count, summary] = depo
    ? await Promise.all([
        db.stockMovement.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE, take: PAGE, include: { product: { select: { id: true, name: true, code: true, unit: { select: { name: true } } } }, user: { select: { name: true } } } }),
        db.stockMovement.count({ where }),
        depoSummary(f),
      ])
    : [[], 0, []];
  const src = await moveSources(rows);
  const pages = Math.max(1, Math.ceil(count / PAGE));
  const qs = (extra: Record<string, string> = {}) => new URLSearchParams({ ...(Object.fromEntries(Object.entries(f).filter(([, v]) => v)) as Record<string, string>), ...extra }).toString();
  // İşlem ya da yön süzülünce devir ve kalan yanıltıcı olur; o zaman yalnız giren / çıkan gösterilir
  const balance = !f.islem && !f.yon;
  const totIn = summary.reduce((a, r) => a + r.giren, 0);
  const totOut = summary.reduce((a, r) => a + r.cikan, 0);
  return (
    <>
      <PageHead title="Depo hareketleri" sub="Seçilen depoya giren ve depodan çıkan bütün hareketler: giriş, çıkış, transfer, fatura, servis, satış, üretim ve sayım.">
        {can(u, "stock.export") && depo ? <a className="btn" href={`/stok/depo-hareketleri/disa-aktar?${qs()}`}>Excel&apos;e aktar</a> : null}
      </PageHead>
      <SubTabs items={await sideTabs("stock", "/stok")} active="/stok/depo-hareketleri" />
      {!depo ? <Card><Empty>Henüz depo yok.</Empty></Card> : (
        <>
          <Card>
            <form className="inline" action="/stok/depo-hareketleri">
              <label className="f">Depo<select name="depo" defaultValue={depo.id}>{whs.map((w) => <option key={w.id} value={w.id}>{w.name}{w.isActive ? "" : " (kapalı)"}</option>)}</select></label>
              <label className="f">Başlangıç<input type="date" name="bas" defaultValue={f.bas} /></label>
              <label className="f">Bitiş<input type="date" name="bit" defaultValue={f.bit} /></label>
              <label className="f">Yön<select name="yon" defaultValue={f.yon ?? ""}><option value="">Giren ve çıkan</option><option value="giris">Yalnız giren</option><option value="cikis">Yalnız çıkan</option></select></label>
              <label className="f">İşlem<select name="islem" defaultValue={f.islem ?? ""}><option value="">Tüm işlemler</option>{Object.entries(MOVE_KIND).map(([k, v]) => <option key={k} value={k}>{v}</option>)}<option value="FIRE">Fire</option><option value="HURDA">Hurda</option></select></label>
              <label className="f">Ürün<input name="q" defaultValue={f.q} placeholder="Ürün adı, kodu, açıklama" /></label>
              <button>Filtrele</button>
            </form>
          </Card>
          <Card title={`${depo.name}: ürün bazında özet`} right={<span className="small muted">{summary.length} ürün · giren {qty(totIn)} · çıkan {qty(totOut)}</span>}>
            {summary.length === 0 ? <Empty>Bu süzgeçle hareket yok.</Empty> : (
              <Table head={["Stok kodu", "Ürün adı", "Birim", ...(balance && f.bas ? ["Devir"] : []), "Giren", "Çıkan", ...(balance ? ["Kalan"] : []), "Hareket"]}>
                {summary.map((r) => (
                  <tr key={r.p.id}>
                    <td>{r.p.code ?? "—"}</td>
                    <td><Link href={`/urunler?id=${r.p.id}`}>{r.p.name}</Link></td>
                    <td>{r.p.unit?.name ?? ""}</td>
                    {balance && f.bas ? <td className="r">{qty(r.devir)}</td> : null}
                    <td className="r">{r.giren ? qty(r.giren) : ""}</td>
                    <td className="r">{r.cikan ? qty(r.cikan) : ""}</td>
                    {balance ? <td className="r"><b>{qty(r.kalan)}</b></td> : null}
                    <td className="r">{r.adet}</td>
                  </tr>
                ))}
              </Table>
            )}
          </Card>
          <Card title="Hareketler">
            {rows.length === 0 ? <Empty>Hareket yok.</Empty> : (
              <Table head={["Tarih", "İşlem", "Belge", "Stok kodu", "Ürün adı", "Giren", "Çıkan", "Birim", "Açıklama", "Yapan"]} foot={<tr><td colSpan={10} className="small muted">{count} hareket{pages > 1 ? <> · sayfa {page} / {pages} {page > 1 ? <Link href={`/stok/depo-hareketleri?${qs({ sayfa: String(page - 1) })}`}>← Önceki</Link> : null} {page < pages ? <Link href={`/stok/depo-hareketleri?${qs({ sayfa: String(page + 1) })}`}>Sonraki →</Link> : null}</> : null}</td></tr>}>
                {rows.map((m) => {
                  const ref = src(m);
                  const q = Number(m.quantity);
                  return (
                    <tr key={m.id}>
                      <td>{dt(m.date ?? m.createdAt)}</td><td>{moveKindLabel(m)}</td>
                      <td className="small">{ref ? (ref.href ? <Link href={ref.href}>{ref.label}</Link> : ref.label) : m.manual ? "Elle" : ""}</td>
                      <td>{m.product.code ?? "—"}</td>
                      <td><Link href={`/urunler?id=${m.product.id}`}>{m.product.name}</Link></td>
                      <td className="r">{q > 0 ? qty(q) : ""}</td><td className="r">{q < 0 ? qty(-q) : ""}</td>
                      <td>{m.product.unit?.name ?? ""}</td>
                      <td className="small">{m.note}</td>
                      <td>{m.user?.name ?? "—"}</td>
                    </tr>
                  );
                })}
              </Table>
            )}
          </Card>
        </>
      )}
    </>
  );
}
