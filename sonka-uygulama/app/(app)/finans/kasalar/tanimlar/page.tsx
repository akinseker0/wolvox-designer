import { FIN_TAB_GROUPS } from "@/lib/menu";
import { requirePerm } from "@/lib/auth";
import { finTabs } from "@/lib/finance";
import { FEATURES } from "@/lib/features";
import { PageHead, Card, SubTabs } from "@/components/ui";
import { KasaTanimlari } from "@/components/kasa-tanimlari";

/** [İNCELEME 32, 2026-12-29] Kasa ve masraf merkezi tanımları günlük Kasalar sayfasından ayrıldı. */
export default async function KasaTanimlariSayfa() {
  const u = await requirePerm("settings.bankPos");
  return (
    <>
      <PageHead title="Kasa tanımları" sub="Merkez kasaları ve masraf merkezleri." />
      <SubTabs items={finTabs(u)} groups={FIN_TAB_GROUPS} active="/finans/kasalar/tanimlar" />
      <KasaTanimlari />
      <Card title="Kurallar">
        <ul className="small">
          <li>İş yerinde alınan nakit personelin{FEATURES.partner ? " (partner servisinde partnerin)" : ""} nakit kasasına düşer.</li>
          <li>Kart ve havale {FEATURES.partner ? "firma servisinde seçilen banka hesabına, partner servisinde partner kasasına yazılır." : "seçilen banka hesabına yazılır."}</li>
          <li>Açık hesap para değil müşteri borcudur; kasa bakiyesine katılmaz.</li>
        </ul>
      </Card>
    </>
  );
}
