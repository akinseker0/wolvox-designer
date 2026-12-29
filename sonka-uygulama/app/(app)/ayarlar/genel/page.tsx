import Link from "next/link";
import { TaxOfficeList } from "@/components/tax-offices";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { showPhone } from "@/lib/format";
import { PageHead, Card, F, Table } from "@/components/ui";
import { Submit } from "@/components/client";
import { AddressFields } from "@/components/address";
import { CO_KEYS } from "@/lib/company";
import { BankTable } from "@/components/settings";
import { removeLogo, resetUserTotp, saveCompany, saveLoginSecurity, saveLogo, saveNegStock } from "@/app/actions/settings";
import { negBlocked } from "@/lib/negStock";
import { RepeatRows } from "./rows";
import { SMS_KEYS } from "@/lib/integrations";
import { KeepForm } from "@/components/keep-form";

type Phone = { type: string; number: string; note: string };
type Mail = { email: string; note: string };
const PHONE_TYPES: [string, string][] = [["LANDLINE", "Sabit hat"], ["MOBILE", "Cep"], ["WHATSAPP", "WhatsApp"], ["FAX", "Faks"], ["OTHER", "Diğer"]];

export default async function GenelAyarlar() {
  const u = await requirePerm("settings.general", "users.manage");
  const general = can(u, "settings.general");
  const [s, logo, users, smsReady, banks, negBlock] = await Promise.all([
    getSettings(CO_KEYS),
    db.setting.findUnique({ where: { key: "companyLogoKey" } }),
    can(u, "users.manage") ? db.user.findMany({ where: { isActive: true }, include: { role: true }, orderBy: { name: "asc" } }) : Promise.resolve([]),
    db.integrationSetting.count({ where: { key: { in: SMS_KEYS }, enabled: true } }),
    db.bankAccount.findMany({ orderBy: [{ isDefault: "desc" }, { name: "asc" }], include: { posDevices: { orderBy: { id: "asc" }, select: { commissionRate: true, valorDays: true } } } }),
    negBlocked(),
  ]);
  const v = (k: string) => (s[k] as string | number | undefined) ?? "";
  const phones = (s.companyPhones as Phone[] | undefined) ?? [];
  const emails = (s.companyEmails as Mail[] | undefined) ?? [];
  const addr = {
    city: v("companyCity") as string, district: v("companyDistrict") as string, neighborhood: v("companyNeighborhood") as string, avenue: v("companyAvenue") as string,
    street: v("companyStreet") as string, apartmentName: v("companyApartmentName") as string, buildingNo: v("companyBuildingNo") as string, floor: v("companyFloor") as string,
    apartmentNo: v("companyApartmentNo") as string, addressNote: v("companyAddressNote") as string,
  };
  return (
    <>
      <PageHead title="Genel ayarlar" sub="Firma bilgileri tekliflerde, fişlerde ve müşteriye giden mesajlarda kullanılır." />
      {general ? (
        <>
          <Card title="Firma logosu">
            <div className="inline">
              {logo ? <img src={logo.value as string} alt="Firma logosu" style={{ maxHeight: 64, maxWidth: 220, background: "#fff", border: "1px solid var(--line)", padding: 4 }} /> : <span className="muted">Logo yok</span>}
              <KeepForm action={saveLogo} className="inline"><input type="file" name="logo" accept="image/png,image/jpeg,image/webp" required /><Submit className="sm">Logo ekle</Submit></KeepForm>
              {logo ? <KeepForm action={removeLogo}><Submit className="sm danger" confirm="Logo kaldırılsın mı?">Kaldır</Submit></KeepForm> : null}
            </div>
            <p className="small muted">Teklif PDF'inin üstünde görünür; şeffaf PNG önerilir.</p>
          </Card>
          <KeepForm action={saveCompany}>
            <Card title="Firma bilgileri">
              <div className="form-grid">
                <F label="Firma adı" wide><input name="companyName" defaultValue={v("companyName")} required /></F>
              </div>
              <h3>Telefonlar</h3>
              <p className="small muted">İlk sıradaki numara firma telefonudur (teklif, fiş, mesaj). "Numarayı kaldır" satırı siler, "Numara ekle" yeni satır açar; değişiklik "Kaydet" ile geçerli olur.</p>
              <RepeatRows kind="phone" rows={phones} types={PHONE_TYPES} />
              <h3>E-postalar</h3>
              <p className="small muted">İlk sıradaki adres firma e-postasıdır.</p>
              <RepeatRows kind="email" rows={emails.map((e) => ({ type: "", number: e.email, note: e.note }))} />
              <h3>Adres</h3>
              <AddressFields a={addr} prefix="co_" />
              <h3>Teklif bilgileri</h3>
              <div className="form-grid">
                <F label="Web sitesi"><input name="companyWebsite" defaultValue={v("companyWebsite")} /></F>
                <F label="Google yorum bağlantısı (değerlendirmenin sonunda düğme olur)"><input name="googleReviewUrl" defaultValue={v("googleReviewUrl")} placeholder="https://g.page/r/..." inputMode="url" /></F>
                <F label="Vergi dairesi"><input name="companyTaxOffice" list="vergi-daireleri" autoComplete="off" defaultValue={v("companyTaxOffice")} /><TaxOfficeList /></F>
                <F label="Vergi no"><input name="companyTaxNumber" defaultValue={v("companyTaxNumber")} /></F>
                <F label="MERSİS no (16 hane, faturada yazılır)"><input name="companyMersisNo" inputMode="numeric" defaultValue={v("companyMersisNo")} /></F>
                <F label="Ticaret sicil no (faturada yazılır)"><input name="companyTradeRegistryNo" defaultValue={v("companyTradeRegistryNo")} /></F>
                <F label="Servis başına en çok fotoğraf (1–20)"><input type="number" min={1} max={20} name="woMaxPhotos" defaultValue={v("woMaxPhotos") || 4} /></F>
                <F label="Teklif geçerlilik süresi (gün)"><input type="number" min={1} name="quoteValidDays" defaultValue={v("quoteValidDays") || 15} /></F>
                <F label="Teklif notları (her teklifin altına)" wide><textarea name="quoteTerms" rows={3} defaultValue={v("quoteTerms")} /></F>
                <F label="Hazır ödeme koşulları (yeni teklif ve siparişe gelir)" wide><textarea name="quotePaymentTerms" rows={2} defaultValue={v("quotePaymentTerms")} /></F>
                <F label="Hazır teslimat koşulları" wide><textarea name="quoteDeliveryTerms" rows={2} defaultValue={v("quoteDeliveryTerms")} /></F>
                <F label="Hazır garanti koşulları" wide><textarea name="quoteWarrantyTerms" rows={2} defaultValue={v("quoteWarrantyTerms")} /></F>
              </div>
              <h3>Alt bilgi bağlantıları</h3>
              <p className="small muted">Her sayfanın altında görünür. Boş bırakılan bağlantı gösterilmez.</p>
              <div className="form-grid">
                <F label="Destek bağlantısı"><input name="footerSupportUrl" defaultValue={v("footerSupportUrl")} placeholder="https://" /></F>
                <F label="Yazılımcı adı"><input name="footerDeveloperName" defaultValue={v("footerDeveloperName")} /></F>
                <F label="Yazılımcı bağlantısı"><input name="footerDeveloperUrl" defaultValue={v("footerDeveloperUrl")} placeholder="https://" /></F>
              </div>
              <div style={{ marginTop: 10 }}><Submit className="primary">Kaydet</Submit></div>
            </Card>
          </KeepForm>
        </>
      ) : null}

      {general ? (
        <Card title="Eksi stok">
          <KeepForm action={saveNegStock}>
            <p className="small muted" style={{ marginTop: 0 }}>Bir satış, fatura ya da stok çıkışı depodaki miktarı eksiye düşürürse her zaman uyarı çıkar. Kutu işaretliyse işlem hiç yapılmaz. Teknisyenin işte kullandığı malzeme işi durdurmaz, yalnız uyarı verir.</p>
            <label className="f"><span><input type="checkbox" name="block" defaultChecked={negBlock} /> Stok eksiye düşecekse işlemi durdur</span></label>
            <Submit className="primary">Kaydet</Submit>
          </KeepForm>
        </Card>
      ) : null}

      {can(u, "users.manage") ? (
        <Card title="Giriş güvenliği">
          <p className="small">SMS kodu: {users.filter((x) => x.smsOtpEnabled).length} kullanıcı · 2FA: {users.filter((x) => x.totpEnabled).length} kullanıcı</p>
          {!smsReady ? <p className="small warn">Aktif SMS sağlayıcısı yok; SMS kodu açılamaz.</p> : null}
          <KeepForm action={saveLoginSecurity}>
            <Table head={["Kullanıcı", "SMS kodu", "Doğrulama uygulaması"]}>
              {users.map((x) => {
                const locked = x.role.code === "SUPERADMIN" && !u.isSuper;
                return (
                  <tr key={x.id}>
                    <td><input type="hidden" name="uid" value={x.id} /><b>{x.name}</b> <span className="muted small">{x.role.name}{x.phone ? ` · ${showPhone(x.phone)}` : ""}</span></td>
                    <td><input type="checkbox" name={`sms_${x.id}`} defaultChecked={x.smsOtpEnabled} disabled={!smsReady || !x.phone || locked} /></td>
                    <td><input type="checkbox" name={`totp_${x.id}`} defaultChecked={x.totpEnabled} disabled={locked} />{x.totpEnabled && !locked ? <> {x.totpConfirmed ? <Submit className="sm" formAction={resetUserTotp} name="resetTotp" value={x.id} confirm={`${x.name} için doğrulama uygulaması sıfırlansın mı? Bir sonraki girişte QR kodunu yeniden okutacak.`}>Sıfırla</Submit> : <span className="small muted">QR bekliyor</span>}</> : null}</td>
                  </tr>
                );
              })}
            </Table>
            <p className="small muted">Değişiklik kullanıcının bir sonraki girişinde geçerli olur. Doğrulama uygulaması açılan kullanıcı ilk girişte QR kodu okutur; telefonunu kaybeden kullanıcı için "Sıfırla"ya basın.</p>
            <Submit className="primary">Kaydet</Submit>
          </KeepForm>
        </Card>
      ) : null}

      <Card title="Banka hesapları" right={can(u, "settings.bankPos") ? <Link className="btn" href="/finans/bankalar/yeni">Yeni banka hesabı</Link> : undefined}>
        <p className="small muted">Birden çok banka ve para birimi tanımlanabilir. "Belgelerde göster" işaretli hesaplar teklifte görünür; varsayılan TL hesabın IBAN'ı borç hatırlatma mesajında ve faturada kullanılır.</p>
        <BankTable banks={banks} canEdit={can(u, "settings.bankPos")} />
      </Card>
    </>
  );
}

