import { F } from "@/components/ui";
import { isoDate } from "@/lib/format";
import { DELIVERY_METHOD } from "@/lib/waybill-core";

type V = { id: string; plate: string; name: string | null; driverName: string | null };
type W = { deliveryMethod: string | null; vehicleId: string | null; plate: string | null; trailerPlate: string | null; driverName: string | null; driverPhone: string | null; driverTckn?: string | null; carrierTaxNo?: string | null; carrierName?: string | null; cargoCompany: string | null; cargoTrackNo: string | null; shipDate: Date | null; shipAddress: string | null; note: string | null; supplierDocNo?: string | null };

/** [MÜŞTERİ 9b] Sevk bilgisi: teslimat türü, araç / plaka / sürücü ya da kargo firması ve takip no. Araç seçilirse boş alanlar araçtan dolar. */
export function ShippingFields({ vehicles, w, addresses = [], supplierDoc }: { vehicles: V[]; w?: W | null; addresses?: string[]; supplierDoc?: boolean }) {
  return (
    <div className="form-grid">
      <F label="Teslimat türü">
        <select name="deliveryMethod" defaultValue={w?.deliveryMethod ?? "KENDI_ARAC"}>
          {Object.entries(DELIVERY_METHOD).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </F>
      <F label="Sevk tarihi"><input type="date" name="shipDate" defaultValue={w?.shipDate ? isoDate(w.shipDate) : ""} /></F>
      <F label="Kayıtlı araç">
        <select name="vehicleId" defaultValue={w?.vehicleId ?? ""}>
          <option value="">Seçilmedi</option>
          {vehicles.map((v) => <option key={v.id} value={v.id}>{v.plate}{v.name ? ` · ${v.name}` : ""}{v.driverName ? ` · ${v.driverName}` : ""}</option>)}
        </select>
      </F>
      <F label="Plaka"><input name="plate" defaultValue={w?.plate ?? ""} maxLength={20} placeholder="Araçtan gelir" /></F>
      <F label="Dorse plakası"><input name="trailerPlate" defaultValue={w?.trailerPlate ?? ""} maxLength={20} /></F>
      <F label="Sürücü"><input name="driverName" defaultValue={w?.driverName ?? ""} maxLength={120} /></F>
      <F label="Sürücü telefonu"><input name="driverPhone" defaultValue={w?.driverPhone ?? ""} maxLength={30} inputMode="tel" /></F>
      <F label="Sürücü TC kimlik no (e-İrsaliye)"><input name="driverTckn" placeholder="Araçtan gelir" defaultValue={w?.driverTckn ?? ""} maxLength={11} inputMode="numeric" pattern="\d{11}" /></F>
      <F label="Kargo / nakliye firması"><input name="cargoCompany" defaultValue={w?.cargoCompany ?? ""} maxLength={80} /></F>
      <F label="Taşıyıcı firma unvanı (e-İrsaliye, kargo / nakliyecide)"><input name="carrierName" defaultValue={w?.carrierName ?? ""} maxLength={200} /></F>
      <F label="Taşıyıcı firma vergi no"><input name="carrierTaxNo" placeholder="10 hane (şahıs firmasında TC kimlik no)" defaultValue={w?.carrierTaxNo ?? ""} maxLength={11} inputMode="numeric" pattern="\d{10,11}" /></F>
      <F label="Kargo takip no"><input name="cargoTrackNo" defaultValue={w?.cargoTrackNo ?? ""} maxLength={80} /></F>
      {supplierDoc ? <F label="Tedarikçinin irsaliye no"><input name="supplierDocNo" defaultValue={w?.supplierDocNo ?? ""} maxLength={60} /></F> : null}
      <F label="Sevk adresi" wide>
        <input name="shipAddress" list="wb-addr" defaultValue={w?.shipAddress ?? addresses[0] ?? ""} maxLength={500} placeholder="Mahalle, sokak, no, 34330 İlçe / İl (e-İrsaliyede posta kodu gerekir)" />
        {addresses.length ? <datalist id="wb-addr">{addresses.map((a) => <option key={a} value={a} />)}</datalist> : null}
      </F>
      <F label="Not" wide><textarea name="note" rows={2} defaultValue={w?.note ?? ""} maxLength={2000} /></F>
    </div>
  );
}
