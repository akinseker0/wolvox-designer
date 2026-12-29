import Link from "next/link";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { normPhone } from "@/lib/format";
import { phoneError } from "@/lib/phoneCheck";
import { pbxInfo } from "@/lib/pbx";
import { PageHead, Card, F } from "@/components/ui";
import { Submit } from "@/components/client";
import { clickToCall } from "@/app/actions/pbx";
import { quickCreateCustomer } from "@/app/actions/customers";
import { PbxNav, PbxOff } from "../nav";
import { KeepForm } from "@/components/keep-form";

export default async function NumaraIleAra({ searchParams }: { searchParams: Promise<{ no?: string; yeni?: string }> }) {
  const u = await requirePerm("pbx.dialAny");
  const { active } = await pbxInfo();
  const sp = await searchParams;
  const no = normPhone(sp.no ?? "");
  const noErr = phoneError(sp.no, "Numara"); // hatalı numarayla müşteri kaydı açılmaz (lib/phoneCheck)
  const known = no ? await db.customer.findFirst({ where: { deletedAt: null, OR: [{ phone: no }, { phone2: no }] }, select: { id: true, name: true } }) : null;
  return (
    <>
      <PageHead title="Numara ile ara" sub="Arama önce sizin cep telefonunuzu çalar; açınca karşı taraf aranır ve firma hattını görür." />
      <PbxNav active="/santral/ara" />
      {!active ? <PbxOff admin={can(u, "settings.integrations")} /> : null}
      <Card>
        <form className="form-grid">
          <F label="Aranacak numara"><input name="no" defaultValue={sp.no ?? ""} placeholder="05xxxxxxxxx" /></F>
          <div className="wide"><button className="btn">Numarayı kontrol et</button></div>
        </form>
        {no ? (
          <div style={{ marginTop: 10 }}>
            {known ? (
              <div>
                <p>Bu numara kayıtlı: <Link href={`/musteriler/${known.id}`}><b>{known.name}</b></Link>{sp.yeni ? " (yeni kaydedildi)" : null}</p>
                {sp.yeni ? <div className="row" style={{ gap: 8, marginBottom: 8 }}><Link className="btn" href={`/musteriler/${known.id}`}>Müşteri kartı</Link>{can(u, "workorders.create") ? <Link className="btn" href={`/is-emirleri/yeni?customerId=${known.id}`}>Servis aç</Link> : null}</div> : null}
              </div>
            ) : (
              <div>
                <p className="small muted">Bu numara kayıtlı değil.</p>
                {noErr ? <p className="small" style={{ color: "var(--red, #b42318)" }}>{noErr}</p> : can(u, "customers.edit") ? (
                  <details style={{ marginBottom: 10 }}>
                    <summary className="btn">Yeni müşteri olarak kaydet</summary>
                    <KeepForm action={quickCreateCustomer} className="form-grid" style={{ marginTop: 10 }}>
                      <input type="hidden" name="phone" value={(sp.no ?? "").trim()} />
                      <F label="Ad soyad / unvan"><input name="name" required /></F>
                      <F label="İl"><input name="city" /></F>
                      <F label="İlçe"><input name="district" /></F>
                      <div className="wide"><F label="Adres"><input name="address" placeholder="Mahalle, sokak, no" /></F></div>
                      <div className="wide"><F label="Not"><textarea name="notes" rows={2} /></F></div>
                      <div className="wide small muted">İl ve ilçe girilmezse adres müşteri notuna yazılır. Diğer bilgileri müşteri kartından tamamlayabilirsiniz.</div>
                      <div className="wide"><Submit className="primary">Kaydet</Submit> <Link className="btn" href={`/musteriler/yeni?phone=${no}`}>Tam formu aç</Link></div>
                    </KeepForm>
                  </details>
                ) : null}
              </div>
            )}
            {active ? (
              <KeepForm action={clickToCall}><input type="hidden" name="number" value={no} /><input type="hidden" name="customerId" value={known?.id ?? ""} /><Submit className="primary">Santralden ara</Submit></KeepForm>
            ) : <a className="btn" href={`tel:0${no}`}>Telefondan ara</a>}
          </div>
        ) : null}
      </Card>
    </>
  );
}
