import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, dt, n, qty, tl } from "@/lib/format";
import { COST_SOURCE } from "@/lib/production";
import { PageHead, Card, Table, Badge } from "@/components/ui";
import { Submit } from "@/components/client";
import { cancelProduction } from "@/app/actions/production";
import { UretimNav } from "../nav";
import { KeepForm } from "@/components/keep-form";

/** [WOLVOX] Üretim fişi (BASIT_URETIM fiili üretim + S_* maliyet alanları) ve stok hareketleri. */
export default async function Uretim({ params }: { params: Promise<{ id: string }> }) {
  await requirePerm("stock.manage");
  const { id } = await params;
  const p = await db.production.findUnique({
    where: { id },
    include: {
      product: { select: { id: true, name: true, code: true, unit: { select: { name: true } } } }, recipe: { select: { id: true, code: true, name: true } }, warehouse: { select: { name: true } },
      createdBy: { select: { name: true } }, cancelledBy: { select: { name: true } }, project: { select: { id: true, code: true, name: true } },
      lines: { orderBy: { lineNo: "asc" }, include: { warehouse: { select: { name: true } }, product: { select: { unit: { select: { name: true } } } } } },
    },
  });
  if (!p) notFound();
  const moves = await db.stockMovement.findMany({ where: { refType: "Production", refId: id }, orderBy: { createdAt: "asc" }, include: { product: { select: { name: true } }, warehouse: { select: { name: true } } } });
  const unit = p.product.unit?.name ?? "";
  return (
    <>
      <PageHead title={<>Üretim fişi {p.docNo} {p.cancelledAt ? <Badge kind="bad">İptal</Badge> : null}</>} sub={<>{p.product.name} · {d(p.date)} · reçete <Link href={`/stok/uretim/recete/${p.recipe.id}`}>{p.recipe.code}</Link></>} />
      <UretimNav active="/stok/uretim" />
      <div className="grid g2">
        <Card title="Üretim">
          <div className="kv">
            <span>Mamul</span><b>{p.product.name}{p.product.code ? ` · ${p.product.code}` : ""}</b>
            <span>Depo</span><b>{p.warehouse.name}</b>
            {p.project ? <><span>Proje</span><b><Link href={`/projeler/${p.project.id}#uretim`}>{p.project.code ? `${p.project.code} · ` : ""}{p.project.name}</Link></b></> : null}
            <span>Üretim miktarı</span><b>{qty(p.quantity)} {unit}</b>
            <span>Mamul firesi</span><b>{n(p.scrapQty) ? `${qty(p.scrapQty)} ${unit}` : "—"}</b>
            <span>Net üretilen</span><b>{qty(p.netQty)} {unit}</b>
            <span>Açıklama</span><span>{p.note ?? "—"}</span>
            <span>Kaydeden</span><span>{p.createdBy?.name ?? "—"} · {dt(p.createdAt)}</span>
            {p.cancelledAt ? <><span>İptal</span><span>{p.cancelledBy?.name ?? "—"} · {dt(p.cancelledAt)}{p.cancelNote ? ` · ${p.cancelNote}` : ""}</span></> : null}
          </div>
        </Card>
        <Card title="Maliyet">
          <div className="kv">
            <span>Malzeme ve hizmet</span><b>{tl(p.materialCost)}</b>
            <span>Diğer maliyetler</span><b>{tl(p.otherCost)}</b>
            <span>Toplam maliyet</span><b>{tl(p.totalCost)}</b>
            <span>Birim maliyet</span><b>{tl(p.unitCost)}</b>
          </div>
          <p className="small muted">Birim maliyet = toplam maliyet / net üretilen. Mamul bu maliyetle depoya girdi ve ortalama maliyetine katıldı.</p>
        </Card>
      </div>
      <Card title="Kullanılan malzeme ve hizmet">
        <Table head={["Sıra", "Malzeme / hizmet", "Depo", "Miktar", "Fire", "Birim maliyet", "Maliyet", "Kaynak"]}>
          {p.lines.map((l) => (
            <tr key={l.id}>
              <td>{l.lineNo}</td>
              <td>{l.name}{l.serviceId ? <> <Badge>Hizmet</Badge></> : null}</td>
              <td>{l.warehouse?.name ?? "—"}</td>
              <td className="r">{qty(l.quantity)} {l.product?.unit?.name ?? ""}</td>
              <td className="r">{n(l.scrapQty) ? qty(l.scrapQty) : "—"}</td>
              <td className="r">{tl(l.unitCost)}</td>
              <td className="r">{tl(l.amount)}</td>
              <td className="small">{COST_SOURCE[l.costSource] ?? l.costSource}</td>
            </tr>
          ))}
        </Table>
      </Card>
      <Card title="Stok hareketleri">
        <Table head={["Kayıt", "Ürün", "Depo", "Miktar", "Birim maliyet", "Tutar", "Açıklama"]}>
          {moves.map((m) => (
            <tr key={m.id}>
              <td>{dt(m.date ?? m.createdAt)}</td><td>{m.product.name}</td><td>{m.warehouse.name}</td>
              <td className="r">{n(m.quantity) > 0 ? "+" : ""}{qty(m.quantity)}</td>
              <td className="r">{m.unitCost == null ? "—" : tl(m.unitCost)}</td>
              <td className="r">{m.amount == null ? "—" : tl(m.amount)}</td>
              <td className="small">{m.note}</td>
            </tr>
          ))}
        </Table>
      </Card>
      {!p.cancelledAt ? (
        <Card title="İptal">
          <KeepForm action={cancelProduction} className="inline">
            <input type="hidden" name="id" value={p.id} />
            <input name="note" placeholder="İptal nedeni" maxLength={200} />
            <Submit className="danger" confirm="Üretim iptal edilsin mi? Malzemeler depoya geri girer, mamul depodan çıkar.">Üretimi iptal et</Submit>
          </KeepForm>
          <p className="small muted">İptal fişi silmez; stok hareketleri aynı maliyetle ters kayıtla geri alınır.</p>
        </Card>
      ) : null}
    </>
  );
}
