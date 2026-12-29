import { SubTabs } from "@/components/ui";

// [MÜŞTERİ 2026-12-25] sol menüdeki fatura sayfaları sekmede tekrar edilmez; sekmede yalnız başka yoldan açılmayanlar
const ITEMS: [string, string][] = [["/fatura/taslaklar", "Taslaklar"], ["/fatura/giden", "Giden e-Faturalar"], ["/fatura/e-arsiv", "Giden e-Arşivler"], ["/fatura/gelen", "e-Fatura ile gelenler"], ["/fatura/diger", "Elle girilenler"]];
export function FaturaNav({ active }: { active: string }) {
  if (active === "/fatura/kdv-raporu") return null;
  return <SubTabs items={ITEMS} active={active} />;
}

/** e-Fatura / e-Arşiv kesim durumu (eski adı TurkcellWarn; diğer sayfalar değişmesin diye ad korundu). */
export function TurkcellWarn({ tc }: { tc: { active: boolean; mode: string; env: string; label: string } }) {
  if (!tc.active) return <div className="flash err">e-Fatura / e-Arşiv kapalı; fatura kesilemez. <a href="/ayarlar/entegrasyonlar/e-fatura">Ayarlar → e-Fatura / e-Arşiv</a></div>;
  if (tc.mode !== "AKTIF") return <p className="small muted">Kesim: <b>deneme</b> · faturalar Sonka içinde kesilir, entegratöre gitmez, resmi değildir</p>;
  return <p className="small muted">Kesim: <b>{tc.label}</b>{tc.env === "LIVE" ? " · resmi fatura" : " · test ortamı, resmi değil"}</p>;
}
