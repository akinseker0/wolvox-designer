import { SubTabs, stockTabs } from "@/components/ui";

const ITEMS: [string, string][] = [["/stok/uretim", "Üretim fişleri"], ["/stok/uretim/receteler", "Reçeteler"]];  // [MÜŞTERİ 2026-12-25] yeni üretim listenin "Üretim yap" düğmesinde

/** Stok sekmeleri + üretim alt sekmeleri. Üretim yalnız stock.manage yetkisinde (stockTabs(true)). */
export function UretimNav({ active }: { active: string }) {
  return (
    <>
      <SubTabs items={stockTabs(true)} active="/stok/uretim" />
      <SubTabs items={ITEMS} active={active} />
    </>
  );
}
