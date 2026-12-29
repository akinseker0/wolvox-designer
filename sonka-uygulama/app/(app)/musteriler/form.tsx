import { db } from "@/lib/db";
import { AddressFields } from "@/components/address";
import { F } from "@/components/ui";
import { TaxOfficeList } from "@/components/tax-offices";
import { Submit, DuplicateWarning } from "@/components/client";
import { getSetting } from "@/lib/settings";
import { FEATURES } from "@/lib/features";
import { loadGroupOptions, specialCodeValues, deepestGroupId, SPECIAL_CODE_LABELS, MAX_CODE } from "@/lib/customerGroups";
import type { Customer, CustomerAddress } from "@prisma/client";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

/** Yeni müşteri / düzenle formu (01-musteriler.md, canlı doğrulanan alanlar) */
export async function CustomerForm({ action, c, back, phone, draft: d, offline }: { action: (fd: FormData) => Promise<void>; c?: (Customer & { addresses: CustomerAddress[] }) | null; back?: string; phone?: string; draft?: Record<string, string>; offline?: string }) {
  const [partners, products, companyCity, companyName, priceLists, groups, codes] = await Promise.all([
    FEATURES.partner ? db.partner.findMany({ orderBy: { name: "asc" } }) : Promise.resolve([]),
    db.product.findMany({ where: { deletedAt: null }, select: { name: true }, orderBy: { name: "asc" }, take: 500 }),
    getSetting<string>("companyCity", ""),
    getSetting<string>("companyName", "Firma"),
    db.priceList.findMany({ where: { isActive: true, customerId: null, supplierId: null }, select: { id: true, name: true, currency: true }, orderBy: { name: "asc" } }),
    loadGroupOptions(db),
    specialCodeValues(db),
  ]);
  const prim = c?.addresses.find((a) => a.isPrimary) ?? null;
  // Hata dönüşünde (failKeep) yazılanlar öncelikli
  const v = (k: string, fb: string) => (d && k in d ? d[k] : fb);
  const ck = (k: string, fb: boolean) => (d ? d[k] === "on" : fb);
  const addr = d ? { city: d.city, district: d.district, neighborhood: d.neighborhood, avenue: d.avenue, street: d.street, apartmentName: d.apartmentName, buildingNo: d.buildingNo, floor: d.floor, apartmentNo: d.apartmentNo, addressNote: d.addressNote } : prim;
  return (
    <KeepForm action={action} data-offline={offline}>
      {c ? <input type="hidden" name="id" value={c.id} /> : null}
      {back ? <input type="hidden" name="back" value={back} /> : null}
      <fieldset>
        <legend>Müşteri</legend>
        <div className="form-grid">
          <F label="Ad soyad / unvan *"><input name="name" required defaultValue={v("name", c?.name ?? "")} /></F>
          {FEATURES.partner ? (
            <F label="Müşteri grubu *">
              <select name="partnerId" required defaultValue={v("partnerId", c ? (c.partnerId ?? "SELF") : "")}>
                <option value="">Seçin</option>
                <option value="SELF">{companyName} (kendi müşterimiz)</option>
                {partners.map((p) => <option key={p.id} value={p.id}>{p.name} (partner)</option>)}
              </select>
            </F>
          ) : <input type="hidden" name="partnerId" value={c?.partnerId ?? "SELF"} />}
          <F label="Kayıt türü">
            <select name="cariType" defaultValue={v("cariType", !c ? "MUSTERI" : c.isSupplier ? (c.isCustomer ? "IKISI" : "TEDARIKCI") : "MUSTERI")}>
              <option value="MUSTERI">Müşteri</option>
              <option value="TEDARIKCI">Tedarikçi</option>
              <option value="IKISI">Hem müşteri hem tedarikçi</option>
            </select>
          </F>
          <F label="Telefon"><input name="phone" placeholder="05xxxxxxxxx" defaultValue={v("phone", c?.phone ? "0" + c.phone : phone ? "0" + phone.replace(/^0/, "") : "")} /></F>
          <F label="İkinci telefon"><input name="phone2" placeholder="05xxxxxxxxx" defaultValue={v("phone2", c?.phone2 ? "0" + c.phone2 : "")} /></F>
          <F label="E-posta"><input name="email" type="email" defaultValue={v("email", c?.email ?? "")} /></F>
          {/* "Aynı telefonla kaydet" kutusu yalnız telefon başka müşteride bulununca, uyarının içinde çıkar */}
          <div className="wide"><DuplicateWarning exceptId={c?.id} /></div>
          {/* seyrek kullanılan alanlar kapalı "Diğer" bölümünde; biri doluysa açık gelir */}
          <details className="wide" open={ck("isEmployee", c?.isEmployee ?? false) || !!v("companyTitle", c?.companyTitle ?? "")}>
            <summary>Diğer</summary>
            <div className="form-grid" style={{ marginTop: 8 }}>
              <F label="Firma unvanı"><input name="companyTitle" defaultValue={v("companyTitle", c?.companyTitle ?? "")} /></F>
              <label className="chk"><input type="checkbox" name="isEmployee" defaultChecked={ck("isEmployee", c?.isEmployee ?? false)} /> Personel carisi (avans, maaş, masraf takibi)</label>
            </div>
          </details>
        </div>
      </fieldset>
      <fieldset>
        <legend>Adres</legend>
        <AddressFields a={addr} defaultCity={companyCity} />
      </fieldset>
      <fieldset>
        <legend>Grup ve özel kodlar (isteğe bağlı)</legend>
        <div className="form-grid">
          <F label="Müşteri grubu">
            <select name="customerGroupId" defaultValue={v("customerGroupId", c ? deepestGroupId(c) : "")}>
              <option value="">Grupsuz</option>
              {groups.map((g) => <option key={g.id} value={g.id}>{g.path}</option>)}
            </select>
          </F>
          {SPECIAL_CODE_LABELS.map((label, i) => {
            const k = (["specialCode1", "specialCode2", "specialCode3"] as const)[i];
            return (
              <F key={k} label={label}>
                <input name={k} maxLength={MAX_CODE} list={`dl-${k}`} autoComplete="off" defaultValue={v(k, c?.[k] ?? "")} />
                <datalist id={`dl-${k}`}>{codes[i].map((x) => <option key={x} value={x} />)}</datalist>
              </F>
            );
          })}
          <p className="small muted wide">Grup listesi Müşteriler &gt; Müşteri grupları ekranında tanımlanır (ör. Ev, İşyeri, Bayi; altında bölge). Özel kodlar serbest yazılır; daha önce yazılanlar öneri olarak gelir. Müşteri listesinde ve raporlarda bunlarla süzülür.</p>
        </div>
      </fieldset>
      <fieldset>
        <legend>Ödeme koşulları (isteğe bağlı)</legend>
        <div className="form-grid">
          <F label="Vade (gün)"><input name="dueDays" type="number" min="0" max="3650" step="1" placeholder="ör. 30" defaultValue={v("dueDays", c?.dueDays != null ? String(c.dueDays) : "")} /></F>
          <F label="İskonto (%)"><NumInput kind="pct" name="discountRate" min="0" max="100" defaultValue={v("discountRate", c?.discountRate != null ? String(c.discountRate) : "")} /></F>
          <F label="Döviz birimi">
            <select name="currency" defaultValue={v("currency", c?.currency ?? "TRY")}>
              <option value="TRY">TL</option><option value="USD">USD</option><option value="EUR">EUR</option><option value="GBP">GBP</option>
            </select>
          </F>
          <F label="Fiyat listesi">
            <select name="priceListId" defaultValue={v("priceListId", c?.priceListId ?? "")}>
              <option value="">{FEATURES.partner ? "Yok (grup / genel liste ya da ürün kartı)" : "Yok (genel liste ya da ürün kartı)"}</option>
              {priceLists.map((l) => <option key={l.id} value={l.id}>{l.name}{l.currency !== "TRY" ? ` (${l.currency})` : ""}</option>)}
            </select>
          </F>
          <p className="small muted wide">Vade ve iskonto bu cariye kesilen fatura, teklif ve satışlara varsayılan olarak gelir. Dövizli cari için hareketler döviz cinsinden de izlenir.</p>
        </div>
      </fieldset>
      <fieldset>
        <legend>Vergi / kimlik (isteğe bağlı)</legend>
        <div className="form-grid">
          <F label="Vergi numarası"><input name="taxNumber" defaultValue={v("taxNumber", c?.taxNumber ?? "")} /></F>
          <F label="Vergi dairesi"><input name="taxOffice" list="vergi-daireleri" autoComplete="off" defaultValue={v("taxOffice", c?.taxOffice ?? "")} /><TaxOfficeList /></F>
          <F label="TC kimlik no"><input name="nationalId" defaultValue={v("nationalId", c?.nationalId ?? "")} /></F>
        </div>
      </fieldset>
      {!c ? (
        <fieldset>
          <legend>Cihaz (isteğe bağlı)</legend>
          <F label="Müşterideki cihaz (listeden seçin ya da marka/model yazın)">
            <input name="deviceName" list="dl-urun" defaultValue={v("deviceName", "")} />
          </F>
          <datalist id="dl-urun">{products.map((p) => <option key={p.name} value={p.name} />)}</datalist>
        </fieldset>
      ) : null}
      <fieldset>
        <legend>Not</legend>
        <textarea name="notes" defaultValue={v("notes", c?.notesText ?? "")} />
      </fieldset>
      <Submit className="primary">{c ? "Kaydet" : "Müşteri kaydet"}</Submit>
    </KeepForm>
  );
}
