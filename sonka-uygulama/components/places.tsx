"use client";
// Google adres önerisi (16-ayarlar.md "Tarayıcı anahtarı: Maps JavaScript API + Places API (New)").
// Yalnız Google Haritalar entegrasyonu açık ve tarayıcı anahtarı kayıtlıyken görünür. Seçilen adres aynı formdaki
// il / ilçe / mahalle / cadde / sokak / bina no alanlarına yazılır; konum gizli alanlara (placeLat / placeLng) konur.
import { useEffect, useRef, useState } from "react";
import ILCELER from "@/data/adres/ilceler.json";
import { ILLER } from "@/lib/iller";

type G = any; // eslint-disable-line @typescript-eslint/no-explicit-any
let loading: Promise<G> | null = null;

function loadPlaces(key: string): Promise<G> {
  const w = window as unknown as { google?: G; __sonkaMaps?: () => void };
  if (w.google?.maps?.importLibrary) return w.google.maps.importLibrary("places");
  if (!loading) {
    loading = new Promise((res, rej) => {
      w.__sonkaMaps = () => res(w.google);
      const s = document.createElement("script");
      s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&v=weekly&loading=async&language=tr&region=TR&callback=__sonkaMaps`;
      s.async = true;
      s.onerror = () => { loading = null; rej(new Error("Google Haritalar yüklenemedi")); };
      document.head.appendChild(s);
    }).then((g) => (g as G).maps.importLibrary("places"));
  }
  return loading;
}

const lower = (s: string) => s.toLocaleLowerCase("tr").trim();
const pick = (list: readonly string[], v: string) => list.find((x) => lower(x) === lower(v)) ?? "";
const stripHood = (s: string) => s.replace(/\s+(Mahallesi|Mah\.?|Mh\.?)$/i, "").trim();

type Comp = { longText: string; shortText: string; types: string[] };
export type PlaceParts = { city: string; district: string; neighborhood: string; avenue: string; street: string; buildingNo: string; lat?: number; lng?: number; exact: boolean };

export function placeParts(comps: Comp[], lat?: number, lng?: number): PlaceParts {
  const get = (t: string) => comps.find((c) => c.types.includes(t))?.longText ?? "";
  const city = pick(ILLER, get("administrative_area_level_1"));
  const ilceler = (ILCELER as Record<string, string[]>)[city] ?? [];
  const district = pick(ilceler, get("administrative_area_level_2")) || get("administrative_area_level_2");
  const neighborhood = stripHood(get("neighborhood") || get("administrative_area_level_4") || get("sublocality_level_1") || get("sublocality"));
  const route = get("route");
  const isAvenue = /\b(Cd\.?|Cad\.?|Caddesi|Bulvarı|Blv\.?)$/i.test(route);
  const clean = route.replace(/\s+(Cd\.?|Cad\.?|Caddesi|Sk\.?|Sok\.?|Sokak|Sokağı)$/i, "").trim();
  const buildingNo = get("street_number");
  return { city, district, neighborhood, avenue: isAvenue ? clean : "", street: isAvenue ? "" : clean, buildingNo, lat, lng, exact: !!buildingNo };
}

export function PlacesSearch({ browserKey, prefix = "" }: { browserKey: string; prefix?: string }) {
  const box = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<{ text: string; p: G }[]>([]);
  const [err, setErr] = useState("");
  const [pin, setPin] = useState<{ lat: string; lng: string; precision: string }>({ lat: "", lng: "", precision: "" });
  const lib = useRef<G>(null);
  const token = useRef<G>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function ready() {
    if (!lib.current) lib.current = await loadPlaces(browserKey);
    if (!token.current) token.current = new lib.current.AutocompleteSessionToken();
    return lib.current;
  }

  function onType(v: string) {
    clearTimeout(timer.current);
    if (v.trim().length < 3) { setItems([]); return; }
    timer.current = setTimeout(async () => {
      try {
        const places = await ready();
        const { suggestions } = await places.AutocompleteSuggestion.fetchAutocompleteSuggestions({ input: v, sessionToken: token.current, includedRegionCodes: ["tr"], language: "tr", region: "tr" });
        setItems((suggestions as G[]).filter((s) => s.placePrediction).slice(0, 6).map((s) => ({ text: s.placePrediction.text.toString(), p: s.placePrediction })));
        setErr("");
      } catch (e) { setErr((e as Error).message || "Adres önerisi alınamadı"); setItems([]); }
    }, 300);
  }

  async function choose(p: G) {
    setItems([]);
    try {
      const place = p.toPlace();
      await place.fetchFields({ fields: ["addressComponents", "location", "formattedAddress"] });
      token.current = null; // oturum seçimle biter (Google ücretlendirmesi oturum başına)
      const parts = placeParts(place.addressComponents ?? [], place.location?.lat(), place.location?.lng());
      const form = box.current?.form;
      if (!form) return;
      const set = (name: string, v: string) => {
        const el = form.elements.namedItem(prefix + name) as HTMLInputElement | null;
        if (el && v) el.value = v;
      };
      set("avenue", parts.avenue); set("street", parts.street); set("buildingNo", parts.buildingNo);
      // İl / ilçe / mahalle listeleri kendi durumunu tutar; olayla haber verilir
      window.dispatchEvent(new CustomEvent("sonka:place", { detail: { city: prefix + "city", values: { city: parts.city, district: parts.district, neighborhood: parts.neighborhood } } }));
      if (parts.lat != null && parts.lng != null) setPin({ lat: String(parts.lat), lng: String(parts.lng), precision: parts.exact ? "EXACT" : "STREET" });
      if (box.current) box.current.value = place.formattedAddress ?? "";
    } catch (e) { setErr((e as Error).message || "Adres bilgisi alınamadı"); }
  }

  return (
    <label className="f wide" style={{ position: "relative" }}>Adres ara (Google)
      <input ref={box} placeholder="Sokak, bina no veya yer adı yazın; listeden seçince alanlar dolar" autoComplete="off" onChange={(e) => onType(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault(); }} />
      <input type="hidden" name={prefix + "placeLat"} value={pin.lat} />
      <input type="hidden" name={prefix + "placeLng"} value={pin.lng} />
      <input type="hidden" name={prefix + "placePrecision"} value={pin.precision} />
      {items.length ? (
        <div className="card" style={{ position: "absolute", zIndex: 20, top: "100%", left: 0, right: 0, padding: 4, margin: 0 }}>
          {items.map((x, i) => <button key={i} type="button" className="btn sm" style={{ display: "block", width: "100%", textAlign: "left", marginBottom: 2 }} onClick={() => choose(x.p)}>{x.text}</button>)}
          <div className="small muted" style={{ textAlign: "right" }}>Google</div>
        </div>
      ) : null}
      {err ? <span className="small" style={{ color: "var(--red, #b42318)" }}>{err}</span> : null}
    </label>
  );
}
