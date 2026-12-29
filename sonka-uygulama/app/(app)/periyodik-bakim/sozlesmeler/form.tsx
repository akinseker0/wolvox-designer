// [MÜŞTERİ 10b.23] Bakım sözleşmesi formu (yeni ve düzenle ortak).
import { F } from "@/components/ui";
import { isoDate, n } from "@/lib/format";
import { addressLine } from "@/components/address";
import { NumInput } from "@/components/num-input";

type K = { title: string | null; startDate: Date; endDate: Date | null; periodMonths: number; nextDueAt: Date | null; amount: unknown; addressId: string | null; serviceId: string | null; responsibleId: string | null; technicianId: string | null; note: string | null } | null;
type Opt = { id: string; name: string };

export function ContractFields({ k, addresses, devices, picked, services, staff, techs, defService }: {
  k: K; addresses: (Parameters<typeof addressLine>[0] & { id: string; isPrimary: boolean; label: string | null })[]; devices: { id: string; label: string; serialNo: string | null }[]; picked: string[];
  services: Opt[]; staff: Opt[]; techs: Opt[]; defService?: string;
}) {
  return (
    <div className="form-grid">
      <F label="Konu / açıklama"><input name="title" defaultValue={k?.title ?? ""} placeholder="Ör. Yıllık arıtma bakımı" /></F>
      <F label="Sözleşme bedeli (KDV dahil, TL)"><NumInput kind="money" name="amount" min="0" required defaultValue={k ? n(k.amount as never) : ""} /></F>
      <F label="Başlangıç *"><input type="date" name="startDate" required defaultValue={isoDate(k?.startDate ?? new Date())} /></F>
      <F label="Bitiş"><input type="date" name="endDate" defaultValue={isoDate(k?.endDate)} /></F>
      <F label="Bakım periyodu (ay) *"><input type="number" name="periodMonths" min={1} max={60} required defaultValue={k?.periodMonths ?? 6} /></F>
      <F label="Sonraki bakım (boşsa başlangıç + periyot)"><input type="date" name="nextDueAt" defaultValue={isoDate(k?.nextDueAt)} /></F>
      <F label="Bakım hizmeti"><select name="serviceId" defaultValue={k?.serviceId ?? defService ?? ""}><option value="">Seçin</option>{services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></F>
      <F label="Teknik personel"><select name="technicianId" defaultValue={k?.technicianId ?? ""}><option value="">Atanmamış (merkez)</option>{techs.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></F>
      <F label="Sorumlu personel"><select name="responsibleId" defaultValue={k?.responsibleId ?? ""}><option value="">Yok</option>{staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></F>
      <F label="Bakım adresi"><select name="addressId" defaultValue={k?.addressId ?? addresses[0]?.id ?? ""}><option value="">Ana adres</option>{addresses.map((a) => <option key={a.id} value={a.id}>{a.isPrimary ? "Ana adres" : a.label ?? "Adres"} · {addressLine(a)}</option>)}</select></F>
      <div className="f wide"><span className="f-head">Kapsanan cihazlar</span>
        {devices.length === 0 ? <span className="small muted">Müşteride kayıtlı cihaz yok; müşteri sayfasından ekleyebilirsiniz.</span> : devices.map((dv) => (
          <label key={dv.id} className="chk"><input type="checkbox" name="deviceId" value={dv.id} defaultChecked={picked.includes(dv.id)} /> {dv.label}{dv.serialNo ? ` · ${dv.serialNo}` : ""}</label>
        ))}
      </div>
      <F label="Not" wide><textarea name="note" defaultValue={k?.note ?? ""} /></F>
    </div>
  );
}
