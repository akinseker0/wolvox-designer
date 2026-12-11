import Link from "next/link";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { normPhone } from "@/lib/format";
import { pbxInfo } from "@/lib/pbx";
import { PageHead, Card, F } from "@/components/ui";
import { Submit } from "@/components/client";
import { clickToCall } from "@/app/actions/pbx";
import { PbxNav, PbxOff } from "../nav";

export default async function NumaraIleAra({ searchParams }: { searchParams: Promise<{ no?: string }> }) {
  const u = await requirePerm("pbx.dialAny");
  const { active } = await pbxInfo();
  const sp = await searchParams;
  const no = normPhone(sp.no ?? "");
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
            {known ? <p>Bu numara kayıtlı: <Link href={`/musteriler/${known.id}`}><b>{known.name}</b></Link></p> : <p className="small muted">Bu numara kayıtlı değil. {can(u, "customers.edit") ? <Link href={`/musteriler/yeni?phone=${no}`}>Yeni müşteri olarak kaydet</Link> : null}</p>}
            {active ? (
              <form action={clickToCall}><input type="hidden" name="number" value={no} /><input type="hidden" name="customerId" value={known?.id ?? ""} /><Submit className="primary">Santralden ara</Submit></form>
            ) : <a className="btn" href={`tel:0${no}`}>Telefondan ara</a>}
          </div>
        ) : null}
      </Card>
    </>
  );
}
