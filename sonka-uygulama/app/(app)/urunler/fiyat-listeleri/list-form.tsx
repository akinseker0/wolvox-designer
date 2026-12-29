import type { PriceList } from "@prisma/client";
import { CariBulSelect } from "@/components/finder";
import { db } from "@/lib/db";
import { isoDate } from "@/lib/format";
import { DOC_CURRENCIES } from "@/lib/quoteCalc";
import { savePriceList } from "@/app/actions/pricelists";
import { FEATURES } from "@/lib/features";
import { KeepForm } from "@/components/keep-form";

/** Liste başlığı: kapsam (genel / grup / müşteri), para birimi, KDV, tarih aralığı. */
export async function PriceListForm({ l, customerId, supplier }: { l?: PriceList | null; customerId?: string; supplier?: boolean }) {
  const buy = l ? !!l.supplierId : !!supplier; // tedarikçi (alış) listesi
  const [partners, cust, suppliers] = await Promise.all([
    FEATURES.partner && !buy ? db.partner.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }) : Promise.resolve([]),
    !buy && (l?.customerId ?? customerId) ? db.customer.findFirst({ where: { id: (l?.customerId ?? customerId)!, deletedAt: null }, select: { id: true, name: true } }) : null,
    buy ? db.customer.findMany({ where: { deletedAt: null, OR: [{ isSupplier: true }, ...(l?.supplierId ? [{ id: l.supplierId }] : [])] }, orderBy: { name: "asc" }, select: { id: true, name: true }, take: 1000 }) : Promise.resolve([]),
  ]);
  const scope = l?.customerId || (!l && cust) ? "musteri" : FEATURES.partner && l?.partnerId ? "grup" : l?.isGeneral ? "genel" : "bagli";
  if (buy) return (
    <KeepForm action={savePriceList} className="form-grid">
      {l ? <input type="hidden" name="id" value={l.id} /> : null}
      <input type="hidden" name="scope" value="tedarikci" />
      <label className="f wide">Liste adı<input name="name" required maxLength={120} defaultValue={l?.name ?? ""} placeholder="Örn. ABC Filtre 2027 fiyat listesi" /></label>
      <label className="f">Tedarikçi
        <span className="finder-row"><select name="supplierId" required defaultValue={l?.supplierId ?? customerId ?? ""}><option value="" disabled>Seçin</option>{suppliers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select><CariBulSelect name="supplierId" tedarikci /></span>
      </label>
      {!suppliers.length ? <p className="small muted wide">Tedarikçi yok: cari kartında &quot;Tedarikçi&quot; kutusu işaretli olmalı.</p> : null}
      <label className="f">Para birimi<select name="currency" defaultValue={l?.currency ?? "TRY"}>{DOC_CURRENCIES.map((c) => <option key={c} value={c}>{c === "TRY" ? "TL" : c}</option>)}</select></label>
      <label className="f">Fiyatlar<select name="vatMode" defaultValue={l?.pricesIncludeVat ? "INCL" : "EXCL"}><option value="EXCL">KDV hariç</option><option value="INCL">KDV dahil</option></select></label>
      <label className="f">Başlangıç<input type="date" name="startsAt" defaultValue={l?.startsAt ? isoDate(l.startsAt) : ""} /></label>
      <label className="f">Bitiş<input type="date" name="endsAt" defaultValue={l?.endsAt ? isoDate(l.endsAt) : ""} /></label>
      <label className="f">Durum<select name="isActive" defaultValue={l && !l.isActive ? "off" : "on"}><option value="on">Geçerli</option><option value="off">Eski / geçersiz</option></select></label>
      <label className="f wide">Not<input name="note" defaultValue={l?.note ?? ""} /></label>
      <div className="wide"><button className="primary">{l ? "Kaydet" : "Liste oluştur"}</button></div>
    </KeepForm>
  );
  return (
    <KeepForm action={savePriceList} className="form-grid">
      {l ? <input type="hidden" name="id" value={l.id} /> : null}
      <label className="f wide">Liste adı<input name="name" required maxLength={120} defaultValue={l?.name ?? ""} placeholder="Örn. Bayi fiyatları 2027" /></label>
      <label className="f">Kimler için
        <select name="scope" defaultValue={scope}>
          <option value="bagli">Kartına bu liste bağlanan müşteriler</option>
          {FEATURES.partner ? <option value="grup">Bir müşteri grubu</option> : null}
          <option value="musteri">Tek müşteri</option>
          <option value="genel">Herkes (genel liste)</option>
        </select>
      </label>
      {FEATURES.partner ? <label className="f">Müşteri grubu (grup seçildiyse)<select name="partnerId" defaultValue={l?.partnerId ?? ""}><option value="">Seçin</option>{partners.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label> : null}
      <label className="f">Müşteri (tek müşteri seçildiyse)
        {cust ? <><input type="hidden" name="customerId" value={cust.id} /><span>{cust.name}</span></> : <span className="small muted">Müşteri kartındaki “Özel fiyat listesi” bağlantısından açın</span>}
      </label>
      <label className="f">Para birimi<select name="currency" defaultValue={l?.currency ?? "TRY"}>{DOC_CURRENCIES.map((c) => <option key={c} value={c}>{c === "TRY" ? "TL" : c}</option>)}</select></label>
      <label className="f">Fiyatlar<select name="vatMode" defaultValue={l?.pricesIncludeVat ? "INCL" : "EXCL"}><option value="EXCL">KDV hariç</option><option value="INCL">KDV dahil</option></select></label>
      <label className="f">Başlangıç<input type="date" name="startsAt" defaultValue={l?.startsAt ? isoDate(l.startsAt) : ""} /></label>
      <label className="f">Bitiş<input type="date" name="endsAt" defaultValue={l?.endsAt ? isoDate(l.endsAt) : ""} /></label>
      <label className="f">Durum<select name="isActive" defaultValue={l && !l.isActive ? "off" : "on"}><option value="on">Kullanımda</option><option value="off">Kapalı</option></select></label>
      <label className="f wide">Not<input name="note" defaultValue={l?.note ?? ""} /></label>
      <div className="wide"><button className="primary">{l ? "Kaydet" : "Liste oluştur"}</button></div>
    </KeepForm>
  );
}
