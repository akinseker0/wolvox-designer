import { db } from "@/lib/db";
import { AddressFields } from "@/components/address";
import { F } from "@/components/ui";
import { Submit } from "@/components/client";
import { getSetting } from "@/lib/settings";
import type { Customer, CustomerAddress } from "@prisma/client";

/** Yeni müşteri / düzenle formu (01-musteriler.md, canlı doğrulanan alanlar) */
export async function CustomerForm({ action, c, back, phone }: { action: (fd: FormData) => Promise<void>; c?: (Customer & { addresses: CustomerAddress[] }) | null; back?: string; phone?: string }) {
  const [partners, products, companyCity, companyName] = await Promise.all([
    db.partner.findMany({ orderBy: { name: "asc" } }),
    db.product.findMany({ where: { deletedAt: null }, select: { name: true }, orderBy: { name: "asc" }, take: 500 }),
    getSetting<string>("companyCity", ""),
    getSetting<string>("companyName", "Firma"),
  ]);
  const prim = c?.addresses.find((a) => a.isPrimary) ?? null;
  return (
    <form action={action}>
      {c ? <input type="hidden" name="id" value={c.id} /> : null}
      {back ? <input type="hidden" name="back" value={back} /> : null}
      <fieldset>
        <legend>Müşteri</legend>
        <div className="form-grid">
          <F label="Ad soyad / unvan *"><input name="name" required defaultValue={c?.name ?? ""} /></F>
          <F label="Müşteri grubu *">
            <select name="partnerId" required defaultValue={c ? (c.partnerId ?? "SELF") : ""}>
              <option value="">Seçin</option>
              <option value="SELF">{companyName} (kendi müşterimiz)</option>
              {partners.map((p) => <option key={p.id} value={p.id}>{p.name} (partner)</option>)}
            </select>
          </F>
          <F label="Telefon"><input name="phone" placeholder="05xxxxxxxxx" defaultValue={c?.phone ? "0" + c.phone : phone ? "0" + phone.replace(/^0/, "") : ""} /></F>
          <F label="İkinci telefon"><input name="phone2" placeholder="05xxxxxxxxx" defaultValue={c?.phone2 ? "0" + c.phone2 : ""} /></F>
          <F label="E-posta"><input name="email" type="email" defaultValue={c?.email ?? ""} /></F>
          <F label="Firma unvanı (kurumsal ise)"><input name="companyTitle" defaultValue={c?.companyTitle ?? ""} /></F>
          <label className="chk"><input type="checkbox" name="isCompany" defaultChecked={c?.isCompany ?? false} /> Kurumsal müşteri</label>
          <label className="chk"><input type="checkbox" name="allowDuplicate" /> Aynı telefonla kaydet</label>
        </div>
      </fieldset>
      <fieldset>
        <legend>Adres</legend>
        <AddressFields a={prim} defaultCity={companyCity} />
      </fieldset>
      <fieldset>
        <legend>Vergi / kimlik (isteğe bağlı)</legend>
        <div className="form-grid">
          <F label="Vergi numarası"><input name="taxNumber" defaultValue={c?.taxNumber ?? ""} /></F>
          <F label="Vergi dairesi"><input name="taxOffice" defaultValue={c?.taxOffice ?? ""} /></F>
          <F label="TC kimlik no"><input name="nationalId" defaultValue={c?.nationalId ?? ""} /></F>
        </div>
      </fieldset>
      {!c ? (
        <fieldset>
          <legend>Cihaz (isteğe bağlı)</legend>
          <F label="Müşterideki cihaz (listeden seçin ya da marka/model yazın)">
            <input name="deviceName" list="dl-urun" />
          </F>
          <datalist id="dl-urun">{products.map((p) => <option key={p.name} value={p.name} />)}</datalist>
        </fieldset>
      ) : null}
      <fieldset>
        <legend>Not</legend>
        <textarea name="notes" defaultValue={c?.notesText ?? ""} />
      </fieldset>
      <Submit className="primary">{c ? "Kaydet" : "Müşteri kaydet"}</Submit>
    </form>
  );
}
