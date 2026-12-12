import "server-only";
import type { GeoPrecision, GeoSource } from "@prisma/client";
import { db } from "./db";
import { integration } from "./integrationCfg";
import { allow } from "./rateLimit";

// Adresten otomatik konum: Google Haritalar sunucu anahtarı girildiyse Google Geocoding, yoksa OpenStreetMap (Nominatim, ücretsiz).
// Nominatim kullanım kuralı: saniyede en çok 1 istek ve uygulamayı tanıtan User-Agent. Toplu yüklemede bu yüzden yavaş ilerler.
// Elle ya da teknisyenin "Buradayım"ıyla kaydedilen kesin konuma dokunulmaz.

type Addr = { city: string | null; district: string | null; neighborhood: string | null; avenue: string | null; street: string | null; buildingNo: string | null };
type Hit = { lat: number; lng: number; precision: GeoPrecision; source: GeoSource };

const UA = "SonkaTeknikServis/1.0 (self-hosted service management)";

async function google(a: Addr, key: string): Promise<Hit | null> {
  const q = [a.avenue && `${a.avenue} Cad.`, a.street && `${a.street} Sok.`, a.buildingNo && `No:${a.buildingNo}`, a.neighborhood && `${a.neighborhood} Mah.`, a.district, a.city, "Türkiye"].filter(Boolean).join(", ");
  const url = `https://maps.googleapis.com/maps/api/geocode/json?region=tr&language=tr&address=${encodeURIComponent(q)}&key=${encodeURIComponent(key)}`;
  const r = await fetch(url, { signal: AbortSignal.timeout(6000), redirect: "error" });
  const j = (await r.json()) as { status: string; results?: { geometry: { location: { lat: number; lng: number }; location_type: string }; types: string[] }[] };
  const x = j.status === "OK" ? j.results?.[0] : null;
  if (!x) return null;
  const t = x.types;
  const precision: GeoPrecision = x.geometry.location_type === "ROOFTOP" || t.includes("street_address") || t.includes("premise") ? "EXACT"
    : t.includes("route") ? "STREET" : t.includes("neighborhood") || t.includes("sublocality") ? "NEIGHBORHOOD" : "DISTRICT";
  return { lat: x.geometry.location.lat, lng: x.geometry.location.lng, precision, source: "GOOGLE" };
}

async function osmOnce(params: Record<string, string>): Promise<{ lat: number; lng: number } | null> {
  // Tüm süreçlerde ortak saniyede 1 istek
  for (let i = 0; i < 5 && !(await allow("geo:osm", 1, 1100)); i++) await new Promise((r) => setTimeout(r, 1200));
  const u = new URL("https://nominatim.openstreetmap.org/search");
  for (const [k, v] of Object.entries({ format: "jsonv2", countrycodes: "tr", limit: "1", "accept-language": "tr", ...params })) u.searchParams.set(k, v);
  const r = await fetch(u, { headers: { "user-agent": UA }, signal: AbortSignal.timeout(6000), redirect: "error" });
  if (!r.ok) return null;
  const j = (await r.json()) as { lat: string; lon: string }[];
  return j[0] ? { lat: Number(j[0].lat), lng: Number(j[0].lon) } : null;
}

async function osm(a: Addr): Promise<Hit | null> {
  const road = a.street ? `${a.street} Sokak` : a.avenue ? `${a.avenue} Caddesi` : "";
  if (road) {
    const h = await osmOnce({ street: [a.buildingNo, road].filter(Boolean).join(" "), county: a.district ?? "", state: a.city ?? "" });
    if (h) return { ...h, precision: a.buildingNo ? "EXACT" : "STREET", source: "OSM" };
  }
  if (a.neighborhood) {
    const h = await osmOnce({ q: [`${a.neighborhood.replace(/\s*mah(allesi|\.)?$/i, "")} Mahallesi`, a.district, a.city].filter(Boolean).join(", ") });
    if (h) return { ...h, precision: "NEIGHBORHOOD", source: "OSM" };
  }
  const h = await osmOnce({ county: a.district ?? "", state: a.city ?? "" });
  return h ? { ...h, precision: "DISTRICT", source: "OSM" } : null;
}

export async function geocode(a: Addr): Promise<Hit | null> {
  if (!a.city || !a.district) return null;
  const g = await integration("GOOGLE_MAPS");
  const key = g?.enabled ? String(g.cfg.serverKey || "") : "";
  try {
    if (key) { const h = await google(a, key); if (h) return h; }
    return await osm(a);
  } catch { return null; }
}

/** Adresin konumunu adresten bulur. force=false iken elle/teknisyenle kaydedilmiş konuma dokunmaz. */
export async function geocodeAddress(id: string, force = false): Promise<Hit | null> {
  const a = await db.customerAddress.findUnique({ where: { id } });
  if (!a || a.deletedAt) return null;
  if (!force && (a.geoSource === "MANUAL" || a.geoSource === "TECHNICIAN")) return null;
  const h = await geocode(a);
  if (h) await db.customerAddress.update({ where: { id }, data: { lat: h.lat, lng: h.lng, geoPrecision: h.precision, geoSource: h.source } });
  return h;
}

/** İsteği bekletmeden arka planda konum bulur. */
export function geocodeLater(ids: (string | null | undefined)[]) {
  const list = ids.filter((x): x is string => !!x);
  if (!list.length || process.env.GEOCODE_DISABLED === "1") return;
  void (async () => { for (const id of list) { try { await geocodeAddress(id); } catch { /* sessiz */ } } })();
}

/** "Sunucu anahtarını test et": müşteri verisi göndermeden sabit bir adresle Geocoding'i dener. */
export async function testGoogleServerKey(): Promise<string> {
  const g = await integration("GOOGLE_MAPS");
  const key = String(g?.cfg.serverKey || "");
  if (!key) throw new Error("Sunucu anahtarı kayıtlı değil");
  const url = `https://maps.googleapis.com/maps/api/geocode/json?region=tr&language=tr&address=${encodeURIComponent("Kızılay Meydanı, Çankaya, Ankara, Türkiye")}&key=${encodeURIComponent(key)}`;
  const r = await fetch(url, { signal: AbortSignal.timeout(8000), redirect: "error" }).catch(() => null);
  if (!r) throw new Error("Google'a bağlanılamadı");
  const j = (await r.json().catch(() => ({}))) as { status?: string; error_message?: string };
  if (j.status === "OK") return `Anahtar çalışıyor${g?.enabled ? "" : " (entegrasyon kapalı olduğu için şu an kullanılmıyor)"}`;
  const why: Record<string, string> = { REQUEST_DENIED: "Google isteği reddetti: anahtar geçersiz, Geocoding API açık değil ya da IP kısıtı bu sunucuyu kapsamıyor", OVER_QUERY_LIMIT: "Kota aşıldı ya da faturalandırma açık değil", OVER_DAILY_LIMIT: "Günlük kota aşıldı ya da faturalandırma açık değil", ZERO_RESULTS: "Anahtar çalışıyor ama deneme adresi bulunamadı" };
  if (j.status === "ZERO_RESULTS") return why.ZERO_RESULTS;
  throw new Error(why[j.status ?? ""] ?? `Google yanıtı: ${j.status ?? r.status}`);
}
