import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { tl, n } from "@/lib/format";
import { PAY_METHOD } from "@/components/ui";
import { companyInfo } from "@/lib/quoteData";
import { saleInclude, salePaidSum, saleRest, lineName } from "@/lib/saleView";
import { PrintOnLoad } from "@/app/teklif-pdf/[id]/print";

// Satış fişi (80 mm termal yazıcıya uygun dar sayfa)
export default async function SatisFis({ params }: { params: Promise<{ id: string }> }) {
  await requirePerm("sales.pos");
  const { id } = await params;
  const s = await db.sale.findUnique({ where: { id }, include: saleInclude });
  if (!s) notFound();
  const co = await companyInfo();
  return (
    <div className="fis">
      <PrintOnLoad />
      <div className="c"><b>{co.name}</b>{co.address ? <div>{co.address}</div> : null}{co.phones[0] ? <div>{co.phones[0]}</div> : null}</div>
      <hr />
      <div>Satış no: {s.saleNo}</div>
      <div>{s.createdAt.toLocaleString("tr-TR")}</div>
      <div>Müşteri: {s.customer?.name ?? "Perakende"}</div>
      {s.cancelledAt ? <div><b>İPTAL EDİLDİ</b></div> : null}
      <hr />
      {s.lines.map((l) => (
        <div key={l.id} className="ln">
          <div>{lineName(l)}</div>
          <div className="row"><span>{n(l.quantity).toLocaleString("tr-TR")} × {tl(l.unitPrice)}{n(l.discount) ? ` − ${tl(l.discount)}` : ""}</span><span>{tl(n(l.quantity) * n(l.unitPrice) - n(l.discount))}</span></div>
        </div>
      ))}
      <hr />
      <div className="row big"><span>TOPLAM</span><span>{tl(s.total)}</span></div>
      {s.payments.map((p) => <div key={p.id} className="row"><span>{PAY_METHOD[p.method]}</span><span>{tl(p.amount)}</span></div>)}
      <div className="row"><span>Alınan</span><span>{tl(salePaidSum(s))}</span></div>
      {saleRest(s) > 0.009 ? <div className="row"><span>Kalan</span><span>{tl(saleRest(s))}</span></div> : null}
      <hr />
      <div className="c small">Mali değeri yoktur. Teşekkür ederiz.</div>
      <style>{`
        body { background: #fff; }
        .fis { width: 72mm; margin: 8px auto; font: 12px/1.4 ui-monospace, Menlo, monospace; color: #000; }
        .fis .c { text-align: center; } .fis hr { border: 0; border-top: 1px dashed #000; margin: 6px 0; }
        .fis .row { display: flex; justify-content: space-between; gap: 8px; } .fis .big { font-weight: 700; font-size: 14px; }
        .fis .ln { margin-bottom: 3px; } .fis .small { font-size: 10.5px; }
        @media print { @page { size: 80mm auto; margin: 3mm; } .fis { margin: 0; } }
      `}</style>
    </div>
  );
}
