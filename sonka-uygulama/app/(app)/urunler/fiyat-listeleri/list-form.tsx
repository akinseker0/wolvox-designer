import type { PriceList } from "@prisma/client";
import { db } from "@/lib/db";
import { isoDate } from "@/lib/format";
import { DOC_CURRENCIES } from "@/lib/quoteCalc";
import { savePriceList } from "@/app/actions/pricelists";
import { FEATURES } from "@/lib/features";

/** Liste başlığı: kapsam (genel / grup / müşteri), para birimi, KDV, tarih aralığı. */
export async function PriceListForm({ l, customerId }: { l?: PriceList | null; customerId?: string }) {
  const [partners, cust] = await Promise.all([
    FEATURES.partner ? db.partner.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }) : Promise.resolve([]),
    (l?.customerId ?? customerId) ? db.customer.findFirst({ where: { id: (l?.customerId ?? customerId)!, deletedAt: null }, select: { id: true, name: true } }) : null,
  ]);
  const scope = l?.customerId || (!l && cust) ? "musteri" : FEATURES.partner && l?.partnerId ? "grup" : l?.isGeneral ? "genel" : "bagli";
  return (
    <form action={savePriceList} className="form-grid">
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
    </form>
  );
}
