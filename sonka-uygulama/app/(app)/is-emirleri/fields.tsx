// [MÜŞTERİ 10b.4-7] Yeni / düzenle formunda talep türü, öncelik, saatli randevu, bakım sözleşmesi, garanti.
import { F } from "@/components/ui";
import { FEATURES } from "@/lib/features";
import { hhmm, isoDate, localInput } from "@/lib/format";
import { REQUEST_TYPE } from "@/lib/service-core";

type Contract = { id: string; contractNo: string; title: string | null };
type Wo = { requestType: string; priority: string; appointmentAt: Date | null; appointmentEnd: Date | null; maintenanceContractId: string | null; underWarranty: boolean } | null;

export function ServiceFields({ wo, contracts, defType, defContract, warrantyHint }: { wo?: Wo; contracts: Contract[]; defType?: string; defContract?: string | null; warrantyHint?: string | null }) {
  return (
    <div className="form-grid">
      <F label="Talep türü">
        <select name="requestType" defaultValue={wo?.requestType ?? defType ?? "TALEP"}>{Object.entries(REQUEST_TYPE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      </F>
      <F label="Randevu başlangıcı (gün ve saat)"><input type="datetime-local" name="appointmentAt" defaultValue={localInput(wo?.appointmentAt)} /></F>
      <F label="Randevu bitişi (saat)"><input type="time" name="appointmentEnd" defaultValue={hhmm(wo?.appointmentEnd)} /></F>
      {contracts.length ? (
        <F label="Bakım sözleşmesi">
          <select name="maintenanceContractId" defaultValue={wo?.maintenanceContractId ?? defContract ?? ""}>
            <option value="">Yok</option>
            {contracts.map((k) => <option key={k.id} value={k.id}>{k.contractNo}{k.title ? ` · ${k.title}` : ""}</option>)}
          </select>
        </F>
      ) : null}
      {FEATURES.cihazGaranti ? <label className="chk wide"><input type="hidden" name="warrantyField" value="1" /><input type="checkbox" name="underWarranty" defaultChecked={wo ? wo.underWarranty : false} /> Garanti kapsamında{warrantyHint ? <span className="small muted"> · {warrantyHint}</span> : <span className="small muted"> · cihaz seçilirse ve garantisi sürüyorsa kendiliğinden işaretlenir</span>}</label> : null}
    </div>
  );
}

/**
 * Formun en üstündeki Acil / Normal seçimi (iki radyo düğmesi, JS gerekmez; internetsiz formda da çalışır).
 * Normal'in değeri işin eski önceliğidir (YUKSEK / DUSUK kayıtlar kaydedilince değişmesin).
 */
export function AcilToggle({ priority }: { priority?: string | null }) {
  const acil = priority === "ACIL";
  const normal = priority && priority !== "ACIL" ? priority : "NORMAL";
  return (
    <div className="acil-secim" role="radiogroup" aria-label="Öncelik">
      <label className="acil-n"><input type="radio" name="priority" value={normal} defaultChecked={!acil} /> Normal</label>
      <label className="acil-a"><input type="radio" name="priority" value="ACIL" defaultChecked={acil} /> Acil</label>
    </div>
  );
}

export const appointmentDay = (a: Date | null | undefined) => (a ? isoDate(a) : null);
