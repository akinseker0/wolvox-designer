import { notFound } from "next/navigation";
import { requireUser, seesMoney } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, n, qty, showPhone, tl } from "@/lib/format";
import { companyInfo } from "@/lib/quoteData";
import { canSee } from "@/lib/wo";
import { FEATURES } from "@/lib/features";
import { addressLine } from "@/components/address";
import { PrintButton } from "./print";
import { COST_TYPE, REQUEST_TYPE, costTotals } from "@/lib/service-core";
import { activeServiceXslt } from "@/lib/serviceDocData";
import { XsltPrint } from "./xslt-print";

/** Yazdırılabilir servis formu (02-is-emirleri.md: /servis-formu/<id>) */
export default async function ServisFormu({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ hazir?: string; yazdir?: string }> }) {
  const u = await requireUser();
  const { id } = await params;
  const sp = await searchParams;
  const wo = await db.workOrder.findUnique({
    where: { id },
    include: { customer: true, address: true, customerDevice: true, service: true, technician: true, partner: true, items: true, payments: { where: { reversedAt: null, method: { not: "OPEN" } } } },
  });
  if (!wo || !canSee(u, wo, { printForm: true })) notFound();
  // [2026-12-21] Servis fişinde XSLT tasarımı kullanılıyorsa form o tasarımla, sunucuda çizilir (?hazir=1 sabit formu açar)
  // [MÜŞTERİ 2026-12-25] ücreti görmeyen (teknisyen) fişi fiyatsız görür: tasarımda fiyat alanları olduğu için sabit fiş açılır
  const money = seesMoney(u);
  if (money && !sp.hazir && (await activeServiceXslt())) return <XsltPrint src={`/servis-formu/${wo.id}/belge`} auto={!!sp.yazdir} hazirHref={`/servis-formu/${wo.id}?hazir=1`} />;
  const co = await companyInfo();
  const paid = wo.payments.reduce((s, p) => s + n(p.amount), 0);
  const sub = costTotals(wo.items);
  const hm = (v: Date | null) => (v ? v.toLocaleTimeString("tr-TR", { timeZone: "Europe/Istanbul", hour: "2-digit", minute: "2-digit" }) : "");
  const dev = wo.customerDevice;
  const rows = [...wo.items, ...Array(Math.max(0, 5 - wo.items.length)).fill(null)];
  return (
    <div className="sf">
      <div className="noprint" style={{ marginBottom: 12 }}><PrintButton /></div>
      <header>
        <div><h1>{co.name}</h1><div>{co.address}</div><div>{co.phones.join(" · ")}</div></div>
        <div style={{ textAlign: "right" }}><h2>SERVİS FİŞİ</h2><div>Fiş No: <b>{wo.orderNo}</b></div><div>Tarih: {d(wo.doneAt ?? wo.scheduledAt ?? wo.createdAt)}</div></div>
      </header>
      <table className="info"><tbody>
        <tr><th>Müşteri</th><td>{wo.customer.name}</td><th>Telefon</th><td>{showPhone(wo.customer.phone)}</td></tr>
        <tr><th>Adres</th><td colSpan={3}>{addressLine(wo.address ?? (wo.addressSnapshot as never))}</td></tr>
        <tr><th>Cihaz</th><td>{dev ? `${[dev.label, dev.brand, dev.model].filter(Boolean).join(" ")}${dev.serialNo ? " · " + dev.serialNo : ""}${FEATURES.cihazGaranti && dev.warrantyEnd ? ` · garanti ${d(dev.warrantyEnd)}` : ""}` : ""}</td><th>Hizmet</th><td>{wo.service.name}</td></tr>
        <tr><th>Talep türü</th><td>{REQUEST_TYPE[wo.requestType] ?? wo.requestType}{wo.priority === "ACIL" ? " · Acil" : ""}</td><th>Randevu</th><td>{wo.appointmentAt ? `${d(wo.appointmentAt)} ${hm(wo.appointmentAt)}${wo.appointmentEnd ? `–${hm(wo.appointmentEnd)}` : ""}` : ""}</td></tr>
        <tr><th>Başlama</th><td>{wo.startedAt ? `${d(wo.startedAt)} ${hm(wo.startedAt)}` : ""}</td><th>Bitiş</th><td>{wo.doneAt ? `${d(wo.doneAt)} ${hm(wo.doneAt)}` : ""}</td></tr>
        {FEATURES.partner ? <tr><th>Müşteri grubu</th><td>{wo.partner?.name ?? co.name}</td><th>Personel</th><td>{wo.technician?.name ?? ""}</td></tr> : <tr><th>Personel</th><td colSpan={3}>{wo.technician?.name ?? ""}</td></tr>}
        {wo.diagnosis ? <tr><th>Tespit</th><td colSpan={3}>{wo.diagnosis}</td></tr> : null}
        {!FEATURES.atolye && wo.faultText ? <tr><th>Bildirilen arıza</th><td colSpan={3}>{wo.faultText}</td></tr> : null}
        {FEATURES.atolye && (wo.receivedAt || wo.faultText || wo.accessories || (FEATURES.cihazGaranti && wo.underWarranty)) ? <>
          <tr><th>Geliş</th><td>{d(wo.receivedAt)}{wo.receivedFrom ? ` · ${wo.receivedFrom}` : ""}</td>{FEATURES.cihazGaranti ? <><th>Garanti</th><td>{wo.underWarranty ? "Garanti kapsamında" : "Garanti dışı"}</td></> : <><th></th><td></td></>}</tr>
          <tr><th>Bildirilen arıza</th><td colSpan={3}>{wo.faultText ?? ""}</td></tr>
          <tr><th>Ek parçalar</th><td colSpan={3}>{wo.accessories ?? ""}</td></tr>
        </> : null}
        {FEATURES.atolye && wo.deliveredAt ? <tr><th>Teslim</th><td>{d(wo.deliveredAt)}</td><th>Teslim alan</th><td>{wo.deliveredTo ?? ""}</td></tr> : null}
      </tbody></table>
      <h3>YAPILAN İŞLEMLER VE KULLANILAN MALZEMELER</h3>
      <table className="items">
        <thead><tr><th>#</th><th>Ürün / Hizmet</th><th>Tür</th><th>Miktar</th>{money ? <><th>Birim fiyat</th><th>Tutar</th></> : null}</tr></thead>
        <tbody>{rows.map((i, k) => i ? <tr key={k}><td>{k + 1}</td><td>{i.name}{FEATURES.cihazGaranti && i.warranty ? " (garanti)" : ""}{i.serials ? ` · No: ${i.serials.split(/[\n,;]+/).map((x: string) => x.trim()).filter(Boolean).join(", ")}` : ""}</td><td>{COST_TYPE[i.costType ?? (i.kind === "PRODUCT" ? "PARCA" : "DIGER")]}</td><td>{qty(i.quantity)}</td>{money ? <><td>{tl(i.unitPrice)}</td><td>{tl(n(i.unitPrice) * n(i.quantity))}</td></> : null}</tr> : <tr key={k}><td>{k + 1}</td><td>&nbsp;</td><td></td><td></td>{money ? <><td></td><td></td></> : null}</tr>)}</tbody>
        {money ? <tfoot>
          {(["PARCA", "ISCILIK", "ULASIM", "DIGER"] as const).filter((k) => sub[k]).map((k) => <tr key={k}><th colSpan={5}>{COST_TYPE[k]}</th><td>{tl(sub[k])}</td></tr>)}
          <tr><th colSpan={5}>TOPLAM</th><td>{tl(wo.totalAmount)}</td></tr>
          <tr><th colSpan={5}>Tahsil edilen</th><td>{tl(paid)}</td></tr>
          <tr><th colSpan={5}>Kalan</th><td>{tl(n(wo.totalAmount) - paid)}</td></tr>
        </tfoot> : null}
      </table>
      <div className="box"><b>Personel notu:</b> {wo.closeNote ?? ""}</div>
      <p className="small">Yukarıda belirtilen işlemler yapılmış, cihaz çalışır durumda teslim edilmiştir. Müşteri, cihazı kontrol ederek teslim almıştır.</p>
      <div className="sign">
        <div><b>TESLİM EDEN (Personel)</b><div>Ad Soyad: {wo.technician?.name ?? ""}</div><div>Tarih:</div><div>İmza:</div></div>
        <div><b>TESLİM ALAN (Müşteri)</b><div>Ad Soyad: {wo.signedName ?? ""}</div><div>Tarih: {wo.signedAt ? `${d(wo.signedAt)} ${hm(wo.signedAt)}` : ""}</div><div>İmza: {wo.signatureUrl ? <img src={wo.signatureUrl} alt="Müşteri imzası" style={{ maxHeight: 70, verticalAlign: "middle" }} /> : null}</div></div>
      </div>
    </div>
  );
}
