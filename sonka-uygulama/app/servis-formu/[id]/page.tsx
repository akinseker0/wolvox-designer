import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, n, qty, showPhone, tl } from "@/lib/format";
import { companyInfo } from "@/lib/quoteData";
import { canSee } from "@/lib/wo";
import { addressLine } from "@/components/address";
import { PrintButton } from "./print";

/** Yazdırılabilir servis formu (02-is-emirleri.md: /servis-formu/<id>) */
export default async function ServisFormu({ params }: { params: Promise<{ id: string }> }) {
  const u = await requireUser();
  const { id } = await params;
  const wo = await db.workOrder.findUnique({
    where: { id },
    include: { customer: true, address: true, customerDevice: true, service: true, technician: true, partner: true, items: true, payments: { where: { reversedAt: null, method: { not: "OPEN" } } } },
  });
  if (!wo || !canSee(u, wo, { printForm: true })) notFound();
  const co = await companyInfo();
  const paid = wo.payments.reduce((s, p) => s + n(p.amount), 0);
  const rows = [...wo.items, ...Array(Math.max(0, 5 - wo.items.length)).fill(null)];
  return (
    <div className="sf">
      <div className="noprint" style={{ marginBottom: 12 }}><PrintButton /></div>
      <header>
        <div><h1>{co.name}</h1><div>{co.address}</div><div>{co.phones.join(" · ")}</div></div>
        <div style={{ textAlign: "right" }}><h2>SERVİS FORMU</h2><div>Form No: <b>{wo.orderNo}</b></div><div>Tarih: {d(wo.doneAt ?? wo.scheduledAt ?? wo.createdAt)}</div></div>
      </header>
      <table className="info"><tbody>
        <tr><th>Müşteri</th><td>{wo.customer.name}</td><th>Telefon</th><td>{showPhone(wo.customer.phone)}</td></tr>
        <tr><th>Adres</th><td colSpan={3}>{addressLine(wo.address ?? (wo.addressSnapshot as never))}</td></tr>
        <tr><th>Cihaz</th><td>{wo.customerDevice ? `${wo.customerDevice.label}${wo.customerDevice.serialNo ? " · " + wo.customerDevice.serialNo : ""}` : ""}</td><th>Hizmet</th><td>{wo.service.name}</td></tr>
        <tr><th>Müşteri grubu</th><td>{wo.partner?.name ?? co.name}</td><th>Teknisyen</th><td>{wo.technician?.name ?? ""}</td></tr>
        {wo.receivedAt || wo.faultText || wo.accessories || wo.underWarranty ? <>
          <tr><th>Geliş</th><td>{d(wo.receivedAt)}{wo.receivedFrom ? ` · ${wo.receivedFrom}` : ""}</td><th>Garanti</th><td>{wo.underWarranty ? "Garanti kapsamında" : "Garanti dışı"}</td></tr>
          <tr><th>Bildirilen arıza</th><td colSpan={3}>{wo.faultText ?? ""}</td></tr>
          <tr><th>Ek parçalar</th><td colSpan={3}>{wo.accessories ?? ""}</td></tr>
        </> : null}
        {wo.deliveredAt ? <tr><th>Teslim</th><td>{d(wo.deliveredAt)}</td><th>Teslim alan</th><td>{wo.deliveredTo ?? ""}</td></tr> : null}
      </tbody></table>
      <h3>YAPILAN İŞLEMLER VE KULLANILAN MALZEMELER</h3>
      <table className="items">
        <thead><tr><th>#</th><th>Ürün / Hizmet</th><th>Miktar</th><th>Birim fiyat</th><th>Tutar</th></tr></thead>
        <tbody>{rows.map((i, k) => i ? <tr key={k}><td>{k + 1}</td><td>{i.name}</td><td>{qty(i.quantity)}</td><td>{tl(i.unitPrice)}</td><td>{tl(n(i.unitPrice) * n(i.quantity))}</td></tr> : <tr key={k}><td>{k + 1}</td><td>&nbsp;</td><td></td><td></td><td></td></tr>)}</tbody>
        <tfoot>
          <tr><th colSpan={4}>TOPLAM</th><td>{tl(wo.totalAmount)}</td></tr>
          <tr><th colSpan={4}>Tahsil edilen</th><td>{tl(paid)}</td></tr>
          <tr><th colSpan={4}>Kalan</th><td>{tl(n(wo.totalAmount) - paid)}</td></tr>
        </tfoot>
      </table>
      <div className="box"><b>Teknisyen notu:</b> {wo.closeNote ?? ""}</div>
      <p className="small">Yukarıda belirtilen işlemler yapılmış, cihaz çalışır durumda teslim edilmiştir. Müşteri, cihazı kontrol ederek teslim almıştır.</p>
      <div className="sign">
        <div><b>TESLİM EDEN (Teknisyen)</b><div>Ad Soyad: {wo.technician?.name ?? ""}</div><div>Tarih:</div><div>İmza:</div></div>
        <div><b>TESLİM ALAN (Müşteri)</b><div>Ad Soyad:</div><div>Tarih:</div><div>İmza:</div></div>
      </div>
    </div>
  );
}
