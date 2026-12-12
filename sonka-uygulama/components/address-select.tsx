"use client";
// İl → İlçe → Mahalle zincirli seçim (01-musteriler.md). İlçe il seçilmeden, mahalle ilçe seçilmeden kapalı.
// Mahalle listesi ilçe seçilince sunucudan gelir; listede olmayan mahalle elle yazılabilir. Eski kayıttaki
// listede bulunmayan ilçe de seçenek olarak korunur.
import { useEffect, useState } from "react";
import ILCELER from "@/data/adres/ilceler.json";

const DATA = ILCELER as Record<string, string[]>;

export function AddressSelects({ names, iller, init, required }: {
  names: { city: string; district: string; neighborhood: string };
  iller: readonly string[];
  init: { city?: string | null; district?: string | null; neighborhood?: string | null };
  required?: boolean;
}) {
  const [city, setCity] = useState(init.city ?? "");
  const [district, setDistrict] = useState(init.district ?? "");
  const [hood, setHood] = useState(init.neighborhood ?? "");
  const [hoods, setHoods] = useState<string[]>([]);
  const ilceler = DATA[city] ?? [];
  const extraIlce = district && !ilceler.includes(district) ? [district] : [];
  const listId = `dl-mah-${names.neighborhood}`;

  // Google adres önerisinden seçim (components/places.tsx)
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ city: string; values: { city: string; district: string; neighborhood: string } }>).detail;
      if (d?.city !== names.city || !d.values.city) return;
      setCity(d.values.city); setDistrict(d.values.district); setHood(d.values.neighborhood);
    };
    window.addEventListener("sonka:place", on);
    return () => window.removeEventListener("sonka:place", on);
  }, [names.city]);

  useEffect(() => {
    if (!city || !district) { setHoods([]); return; }
    let live = true;
    fetch(`/api/adres?il=${encodeURIComponent(city)}&ilce=${encodeURIComponent(district)}`)
      .then((r) => (r.ok ? r.json() : { mahalleler: [] }))
      .then((j: { mahalleler: string[] }) => { if (live) setHoods(j.mahalleler ?? []); })
      .catch(() => { if (live) setHoods([]); });
    return () => { live = false; };
  }, [city, district]);

  return (
    <>
      <label className="f">{`İl${required ? " *" : ""}`}
        <select name={names.city} value={city} required={required} onChange={(e) => { setCity(e.target.value); setDistrict(""); setHood(""); }}>
          <option value="">Seçin</option>
          {iller.map((il) => <option key={il} value={il}>{il}</option>)}
        </select>
      </label>
      <label className="f">{`İlçe${required ? " *" : ""}`}
        <select name={names.district} value={district} required={required} disabled={!city} onChange={(e) => { setDistrict(e.target.value); setHood(""); }}>
          <option value="">{city ? "Seçin" : "Önce il seçin"}</option>
          {[...extraIlce, ...ilceler].map((x) => <option key={x} value={x}>{x}</option>)}
        </select>
      </label>
      <label className="f">Mahalle
        <input name={names.neighborhood} value={hood} list={listId} disabled={!district} placeholder={district ? (hoods.length ? "Listeden seçin ya da yazın" : "Mahalle") : "Önce ilçe seçin"} onChange={(e) => setHood(e.target.value)} autoComplete="off" />
        <datalist id={listId}>{hoods.map((m) => <option key={m} value={m} />)}</datalist>
      </label>
    </>
  );
}
