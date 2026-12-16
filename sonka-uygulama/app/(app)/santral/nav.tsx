import Link from "next/link";
import { SubTabs } from "@/components/ui";
import { PBX_TABS, SMS_TABS } from "@/lib/pbx";
import { can, getUser } from "@/lib/auth";
import { FEATURES } from "@/lib/features";

/** Sekmeyi açmak için gereken yetki (sayfanın kendi kontrolüyle aynı); listede olmayan herkese açık. */
const TAB_PERMS: Record<string, string[]> = {
  "/santral/aramalar": ["pbx.recordings"], "/santral/geri-ara": ["pbx.recordings", "pbx.clickToCall"], "/santral/ara": ["pbx.dialAny"],
  "/santral/bakim-aramalari": ["pbx.maintenanceCalls"], "/santral/memnuniyet": ["pbx.satisfactionCalls"], "/santral/raporlar": ["pbx.recordings"],
  "/santral/programdan": ["pbx.recordings"], "/santral/sms": ["sms.send"], "/santral/ayarlar": ["settings.integrations"],
  "/santral/sms/sablonlar": ["sms.send"], "/santral/sms/gecmis": ["sms.send"], "/santral/sms/otomatik": ["settings.integrations"], "/santral/sms/ayarlar": ["settings.integrations"],
};
async function visible(tabs: [string, string][]) {
  const u = await getUser();
  return tabs.filter(([h]) => !TAB_PERMS[h] || (u && can(u, ...TAB_PERMS[h])));
}

export async function PbxNav({ active }: { active: string }) {
  return <SubTabs items={await visible(PBX_TABS)} active={active} />;
}
export async function SmsNav({ active }: { active: string }) {
  if (!FEATURES.santral) return <SubTabs items={await visible(SMS_TABS)} active={active} />;
  return <><PbxNav active="/santral/sms" /><SubTabs items={await visible(SMS_TABS)} active={active} /></>;
}
export function PbxOff({ admin }: { admin: boolean }) {
  return <div className="warnbox">Santral entegrasyonu kapalı; "Santralden ara" düğmeleri görünmez ve arama kayıtları çekilmez.{admin ? <> <Link href="/santral/ayarlar">Santral → Ayarlar</Link></> : null}</div>;
}
export function SmsOff({ admin }: { admin: boolean }) {
  return <div className="warnbox"><b>SMS entegrasyonu aktif değil.</b> Öztekcell, NetGSM, Verimor, Posta Güvercini ya da İleti Merkezi'nden biri kurulup seçilince SMS gönderilir.{admin ? <> <Link href="/santral/sms/ayarlar">SMS ayarları</Link></> : null}</div>;
}
