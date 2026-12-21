import { SubTabs } from "@/components/ui";

/** Cari hesaplar sayfasının alt sekmeleri. */
export const CARI_TABS: [string, string][] = [
  ["/finans/cari", "Bakiyeler"],
  ["/finans/cari/hareketler", "Hareketler"],
  ["/finans/cari/vade", "Vade takibi"],
  ["/finans/cari/yaslandirma", "Yaşlandırma"],
  ["/finans/cari/mutabakat", "Mutabakatlar"],
  ["/finans/cari/virman", "Virman"],
];
export function CariTabs({ active }: { active: string }) {
  return <SubTabs items={CARI_TABS} active={active} />;
}
