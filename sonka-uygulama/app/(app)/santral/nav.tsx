import Link from "next/link";
import { SubTabs } from "@/components/ui";
import { PBX_TABS, SMS_TABS } from "@/lib/pbx";

export function PbxNav({ active }: { active: string }) {
  return <SubTabs items={PBX_TABS} active={active} />;
}
export function SmsNav({ active }: { active: string }) {
  return <><PbxNav active="/santral/sms" /><SubTabs items={SMS_TABS} active={active} /></>;
}
export function PbxOff({ admin }: { admin: boolean }) {
  return <div className="warnbox">Santral entegrasyonu kapalı; "Santralden ara" düğmeleri görünmez ve arama kayıtları çekilmez.{admin ? <> <Link href="/santral/ayarlar">Santral → Ayarlar</Link></> : null}</div>;
}
export function SmsOff({ admin }: { admin: boolean }) {
  return <div className="warnbox"><b>SMS entegrasyonu aktif değil.</b> Öztekcell, NetGSM, Verimor, Posta Güvercini ya da İleti Merkezi'nden biri kurulup seçilince SMS gönderilir.{admin ? <> <Link href="/santral/sms/ayarlar">SMS ayarları</Link></> : null}</div>;
}
