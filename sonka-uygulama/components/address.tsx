import { ILLER } from "@/lib/iller";
import { db } from "@/lib/db";
import { F } from "./ui";

type Addr = { city?: string | null; district?: string | null; neighborhood?: string | null; avenue?: string | null; street?: string | null; apartmentName?: string | null; buildingNo?: string | null; floor?: string | null; apartmentNo?: string | null; addressNote?: string | null };

/** Yapılandırılmış adres alanları (01-musteriler.md): İl, İlçe, Mahalle, Cadde, Sokak, Apartman adı, Bina no, Kat, Daire no, Adres tarifi. */
export async function AddressFields({ a, prefix = "", defaultCity, required }: { a?: Addr | null; prefix?: string; defaultCity?: string; required?: boolean }) {
  const [districts, hoods] = await Promise.all([
    db.customerAddress.findMany({ distinct: ["district"], select: { district: true }, orderBy: { district: "asc" }, take: 300 }),
    db.customerAddress.findMany({ where: { neighborhood: { not: null } }, distinct: ["neighborhood"], select: { neighborhood: true }, orderBy: { neighborhood: "asc" }, take: 500 }),
  ]);
  const p = (k: string) => prefix + k;
  return (
    <div className="form-grid">
      <F label={`İl${required ? " *" : ""}`}>
        <select name={p("city")} defaultValue={a?.city ?? defaultCity ?? ""} required={required}>
          <option value="">Seçin</option>
          {ILLER.map((il) => <option key={il} value={il}>{il}</option>)}
        </select>
      </F>
      <F label={`İlçe${required ? " *" : ""}`}><input name={p("district")} list="dl-ilce" defaultValue={a?.district ?? ""} required={required} /></F>
      <F label="Mahalle"><input name={p("neighborhood")} list="dl-mahalle" defaultValue={a?.neighborhood ?? ""} /></F>
      <F label="Cadde"><input name={p("avenue")} defaultValue={a?.avenue ?? ""} /></F>
      <F label="Sokak"><input name={p("street")} defaultValue={a?.street ?? ""} /></F>
      <F label="Apartman adı"><input name={p("apartmentName")} defaultValue={a?.apartmentName ?? ""} /></F>
      <F label="Bina no"><input name={p("buildingNo")} defaultValue={a?.buildingNo ?? ""} /></F>
      <F label="Kat"><input name={p("floor")} defaultValue={a?.floor ?? ""} /></F>
      <F label="Daire no"><input name={p("apartmentNo")} defaultValue={a?.apartmentNo ?? ""} /></F>
      <F label="Adres tarifi" wide><textarea name={p("addressNote")} defaultValue={a?.addressNote ?? ""} /></F>
      <datalist id="dl-ilce">{districts.map((x) => <option key={x.district} value={x.district} />)}</datalist>
      <datalist id="dl-mahalle">{hoods.map((x) => <option key={x.neighborhood!} value={x.neighborhood!} />)}</datalist>
    </div>
  );
}

export function addressLine(a: Addr | null | undefined): string {
  if (!a) return "—";
  const parts = [a.neighborhood, a.avenue && `${a.avenue} Cad.`, a.street && `${a.street} Sok.`, a.apartmentName, a.buildingNo && `No ${a.buildingNo}`, a.floor && `Kat ${a.floor}`, a.apartmentNo && `D. ${a.apartmentNo}`].filter(Boolean);
  return [parts.join(" "), [a.district, a.city].filter(Boolean).join(" / ")].filter(Boolean).join(", ") || "—";
}

export function readAddress(fd: FormData, prefix = "") {
  const g = (k: string) => { const v = fd.get(prefix + k); return typeof v === "string" && v.trim() ? v.trim() : null; };
  return {
    city: g("city") ?? "", district: g("district") ?? "", neighborhood: g("neighborhood"), avenue: g("avenue"), street: g("street"),
    apartmentName: g("apartmentName"), buildingNo: g("buildingNo"), floor: g("floor"), apartmentNo: g("apartmentNo"), addressNote: g("addressNote"),
  };
}
