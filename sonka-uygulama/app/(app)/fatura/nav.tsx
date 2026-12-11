import { SubTabs } from "@/components/ui";

const ITEMS: [string, string][] = [["/fatura/kesilecek", "Fatura kesilecekler"], ["/fatura/taslaklar", "Taslaklar"], ["/fatura/giden", "Giden e-Faturalar"], ["/fatura/e-arsiv", "Giden e-Arşivler"], ["/fatura/gelen", "Gelen faturalar"], ["/fatura/diger", "Elle / Ödeal"], ["/fatura/yeni", "Yeni fatura"], ["/fatura/alis", "Alış / masraf"]];
export function FaturaNav({ active }: { active: string }) {
  return <SubTabs items={ITEMS} active={active} />;
}

export function TurkcellWarn({ tc }: { tc: { active: boolean; env: string } }) {
  if (!tc.active) return <div className="flash err">Turkcell e-Fatura bağlantısı pasif; fatura kesilemez. <a href="/ayarlar/entegrasyonlar/turkcell">Ayarlar → Turkcell e-Fatura</a></div>;
  return <p className="small muted">Ortam: <b>{tc.env === "LIVE" ? "CANLI" : "TEST"}</b>{tc.env === "LIVE" ? "" : " · test faturaları resmi değil, kontör harcamaz, stoktan düşmez"}</p>;
}
