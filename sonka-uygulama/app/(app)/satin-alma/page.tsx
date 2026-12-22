import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table, Empty, Stat } from "@/components/ui";
import { tl, n } from "@/lib/format";
import { fmtDate } from "@/lib/rental";
import { PO_STATUS, PO_BADGE, poTotal, poLeft } from "@/lib/purchaseOrder";

/** [MÜŞTERİ 11b.2] Satın alma siparişleri */
export default async function SatinAlma({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePerm("purchase.manage");
  const { q, durum } = await searchParams;
  const term = (q ?? "").trim();
  const where: Prisma.PurchaseOrderWhereInput = {
    ...(durum === "acik" ? { status: { in: ["ACIK", "KISMI"] } } : durum && PO_STATUS[durum] ? { status: durum } : {}),
    ...(term ? { OR: [{ docNo: { contains: term, mode: "insensitive" } }, { supplier: { name: { contains: term, mode: "insensitive" } } }, { project: { name: { contains: term, mode: "insensitive" } } }] } : {}),
  };
  const rows = await db.purchaseOrder.findMany({ where, include: { supplier: { select: { id: true, name: true } }, project: { select: { id: true, name: true, code: true } }, lines: true }, orderBy: [{ date: "desc" }, { createdAt: "desc" }], take: 300 });
  const open = rows.filter((o) => o.status === "ACIK" || o.status === "KISMI");
  const late = open.filter((o) => o.deliveryDate && o.deliveryDate < new Date(new Date().toISOString().slice(0, 10)));
  const openAmount = open.reduce((a, o) => a + o.lines.reduce((s, l) => s + poLeft(l) * n(l.unitPrice) * (1 - n(l.discountPct) / 100) * (1 + l.vatRate / 100), 0), 0);
  return (
    <>
      <PageHead title="Satın alma siparişleri" sub="Tedarikçiye verilen siparişler. Mal gelince alış faturası siparişten girilir; stok ve cari faturayla değişir.">
        <Link className="btn primary" href="/satin-alma/yeni">Satın alma siparişi oluştur</Link>
      </PageHead>
      <div className="grid g3" style={{ marginBottom: 14 }}>
        <Stat label="Açık sipariş" value={String(open.length)} color="blue" />
        <Stat label="Gelmesi beklenen (KDV dahil)" value={tl(openAmount)} color="orange" />
        <Stat label="Teslim tarihi geçen" value={String(late.length)} color={late.length ? "red" : "green"} />
      </div>
      <Card>
        <form className="inline" action="/satin-alma">
          <input name="q" defaultValue={q} placeholder="Sipariş no, tedarikçi ya da proje" style={{ minWidth: 240 }} />
          <select name="durum" defaultValue={durum ?? ""}><option value="">Tüm durumlar</option><option value="acik">Açık ve kısmen gelen</option>{Object.entries(PO_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          <button>Ara</button>
        </form>
        {!rows.length ? <Empty add={!term && !durum ? { href: "/satin-alma/yeni", label: "İlk satın alma siparişini oluştur" } : null}>{!term && !durum ? "Henüz satın alma siparişi yok. Tedarikçiye verilen siparişler burada listelenir." : "Satın alma siparişi yok."}</Empty> : (
          <Table head={["No", "Tarih", "Tedarikçi", "Proje", "Teslim", "Durum", "Tutar (KDV dahil)"]}>
            {rows.map((o) => (
              <tr key={o.id}>
                <td><Link href={`/satin-alma/${o.id}`}>{o.docNo}</Link></td>
                <td>{fmtDate(o.date)}</td>
                <td><Link href={`/musteriler/${o.supplier.id}`}>{o.supplier.name}</Link></td>
                <td>{o.project ? <Link href={`/projeler/${o.project.id}`}>{o.project.code ?? o.project.name}</Link> : "—"}</td>
                <td className={late.includes(o) ? "neg" : ""}>{o.deliveryDate ? fmtDate(o.deliveryDate) : "—"}</td>
                <td><span className={`badge ${PO_BADGE[o.status]}`}>{PO_STATUS[o.status]}</span></td>
                <td className="r">{tl(poTotal(o.lines))}</td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
