import { SubTabs } from "@/components/ui";
import { FIN_TAB_GROUPS } from "@/lib/menu";
import { finTabs } from "@/lib/finance";
import type { CurrentUser } from "@/lib/auth";
import { routeOff } from "@/lib/features";

const ITEMS: [string, string][] = [["/finans/cek-senet", "Evraklar"], ["/finans/cek-senet/yeni", "Çek / senet al"], ["/finans/cek-senet/yeni?yon=ver", "Çek / senet ver"], ["/finans/cek-senet/takvim", "Vade takvimi"], ["/finans/cek-senet/bordrolar", "Bordrolar"], ["/finans/cek-senet/defterler", "Çek defterleri"], ["/finans/cek-senet/rapor", "Çek / senet raporu"]];

/** Finans sekmeleri + çek/senet alt sekmeleri. */
export function CekSenetNav({ u, active }: { u: CurrentUser; active: string }) {
  return (
    <>
      <SubTabs items={finTabs(u)} groups={FIN_TAB_GROUPS} active="/finans/cek-senet" />
      <SubTabs items={ITEMS.filter(([h]) => !routeOff(h))} active={active} />
    </>
  );
}

/** Durum rozetinin rengi: işlem bekleyen sarı, bankada / ciroda düz, iade kırmızı, kapanmış yeşil. */
export const statusBadge = (s: string) => (s === "PORTFOY" || s === "ODENMEDI" ? "warn" : s === "TAKAS" || s === "KREDI" || s === "CIRO" ? undefined : s === "IADE" || s === "IADE_ALINDI" ? "bad" : "ok");

export const BORDRO_KIND: Record<string, string> = { GIRIS_MUSTERI: "Alınan (müşteriden)", GIRIS_KENDI: "Verilen (satıcıya)", DURUM: "Durum değişikliği" };
