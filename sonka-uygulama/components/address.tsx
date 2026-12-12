import { ILLER } from "@/lib/iller";
import { AddressSelects } from "./address-select";
import { F } from "./ui";
import { PlacesSearch } from "./places";
import { integration } from "@/lib/integrationCfg";
import { cache } from "react";

/** Google adres önerisi için tarayıcı anahtarı (entegrasyon açık ve anahtar kayıtlıysa). İstek başına bir kez okunur. */
const mapsBrowserKey = cache(async () => {
  const g = await integration("GOOGLE_MAPS");
  return g?.enabled ? String(g.cfg.browserKey || "") : "";
});

type Addr = { city?: string | null; district?: string | null; neighborhood?: string | null; avenue?: string | null; street?: string | null; apartmentName?: string | null; buildingNo?: string | null; floor?: string | null; apartmentNo?: string | null; addressNote?: string | null };

/** Yapılandırılmış adres alanları (01-musteriler.md): İl → İlçe → Mahalle zincirli listeler, Cadde, Sokak, Apartman adı, Bina no, Kat, Daire no, Adres tarifi. */
export async function AddressFields({ a, prefix = "", defaultCity, required }: { a?: Addr | null; prefix?: string; defaultCity?: string; required?: boolean }) {
  const p = (k: string) => prefix + k;
  const key = await mapsBrowserKey();
  return (
    <div className="form-grid">
      {key ? <PlacesSearch browserKey={key} prefix={prefix} /> : null}
      <AddressSelects names={{ city: p("city"), district: p("district"), neighborhood: p("neighborhood") }} iller={ILLER} init={{ city: a?.city ?? defaultCity ?? "", district: a?.district, neighborhood: a?.neighborhood }} required={required} />
      <F label="Cadde"><input name={p("avenue")} defaultValue={a?.avenue ?? ""} /></F>
      <F label="Sokak"><input name={p("street")} defaultValue={a?.street ?? ""} /></F>
      <F label="Apartman adı"><input name={p("apartmentName")} defaultValue={a?.apartmentName ?? ""} /></F>
      <F label="Bina no"><input name={p("buildingNo")} defaultValue={a?.buildingNo ?? ""} /></F>
      <F label="Kat"><input name={p("floor")} defaultValue={a?.floor ?? ""} /></F>
      <F label="Daire no"><input name={p("apartmentNo")} defaultValue={a?.apartmentNo ?? ""} /></F>
      <F label="Adres tarifi" wide><textarea name={p("addressNote")} defaultValue={a?.addressNote ?? ""} /></F>
    </div>
  );
}

export function addressLine(a: Addr | null | undefined): string {
  if (!a) return "—";
  const parts = [a.neighborhood, a.avenue && `${a.avenue} Cad.`, a.street && `${a.street} Sok.`, a.apartmentName, a.buildingNo && `No ${a.buildingNo}`, a.floor && `Kat ${a.floor}`, a.apartmentNo && `D. ${a.apartmentNo}`].filter(Boolean);
  return [parts.join(" "), [a.district, a.city].filter(Boolean).join(" / ")].filter(Boolean).join(", ") || "—";
}

/** Google önerisinden gelen konum (Türkiye sınırları içindeyse). Seçilmediyse null; konum sunucuda adresten bulunur. */
export function readPlacePin(fd: FormData, prefix = "") {
  const lat = Number(fd.get(prefix + "placeLat")), lng = Number(fd.get(prefix + "placeLng"));
  if (!fd.get(prefix + "placeLat") || !Number.isFinite(lat) || !Number.isFinite(lng) || lat < 35.5 || lat > 42.5 || lng < 25.5 || lng > 45) return null;
  return { lat, lng, geoPrecision: fd.get(prefix + "placePrecision") === "EXACT" ? ("EXACT" as const) : ("STREET" as const), geoSource: "GOOGLE" as const };
}

export function readAddress(fd: FormData, prefix = "") {
  const g = (k: string) => { const v = fd.get(prefix + k); return typeof v === "string" && v.trim() ? v.trim() : null; };
  return {
    city: g("city") ?? "", district: g("district") ?? "", neighborhood: g("neighborhood"), avenue: g("avenue"), street: g("street"),
    apartmentName: g("apartmentName"), buildingNo: g("buildingNo"), floor: g("floor"), apartmentNo: g("apartmentNo"), addressNote: g("addressNote"),
  };
}
