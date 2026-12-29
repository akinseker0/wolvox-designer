import { SubTabs } from "@/components/ui";
import { sideTabs } from "@/lib/menu-tabs";

const ITEMS: [string, string][] = [["/stok/uretim", "Üretim fişleri"], ["/stok/uretim/receteler", "Reçeteler"]];  // [MÜŞTERİ 2026-12-25] yeni üretim listenin "Üretim yap" düğmesinde

/** Stok sekmeleri (yalnız sol menüde olmayan Stok sayfaları) + üretim alt sekmeleri. */
export async function UretimNav({ active }: { active: string }) {
  return (
    <>
      <SubTabs items={await sideTabs("stock", "/stok")} active="/stok/uretim" />
      <SubTabs items={ITEMS} active={active} />
    </>
  );
}
