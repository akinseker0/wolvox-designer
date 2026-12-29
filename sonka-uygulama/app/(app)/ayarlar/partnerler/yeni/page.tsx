import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { PageHead, Card, F } from "@/components/ui";
import { Submit } from "@/components/client";
import { savePartner } from "@/app/actions/settings";
import { KeepForm } from "@/components/keep-form";

export default async function YeniPartner() {
  await requirePerm("partners.manage");
  return (
    <>
      <PageHead title="Yeni partner firma" sub="Kaydedince partnerin kasası ve deposu kendiliğinden açılır." />
      <KeepForm action={savePartner}>
        <Card>
          <div className="form-grid">
            <F label="Firma adı *"><input name="name" required /></F>
            <F label="İl"><input name="city" /></F>
            <F label="Telefon"><input name="phone" /></F>
            <F label="E-posta (hesap özeti için)"><input type="email" name="email" /></F>
            <F label="Not" wide><textarea name="notes" /></F>
          </div>
          <div className="actions" style={{ marginTop: 10 }}><Link className="btn" href="/ayarlar/partnerler">Vazgeç</Link><Submit className="primary">Partneri kaydet</Submit></div>
        </Card>
      </KeepForm>
    </>
  );
}
