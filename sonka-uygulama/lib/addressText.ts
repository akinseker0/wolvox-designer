/** Toplu eklemedeki serbest "Adres" metnini alanlara ayırır (mahalle, cadde, sokak, bina no).
 *  Tanınmayan kısım "Adres tarifi"nde kalır; böylece konum adresten bulunabilir (01 "harita"). */
export function splitAddressText(text: string) {
  const out = { neighborhood: null as string | null, avenue: null as string | null, street: null as string | null, buildingNo: null as string | null, addressNote: null as string | null };
  const rest: string[] = [];
  for (const raw of text.split(/[,;]/)) {
    let part = raw.trim();
    if (!part) continue;
    const no = /\b(?:no|numara)\s*[:.]?\s*(\d+[a-zçğıöşü]?(?:\/\d+)?)\b/i.exec(part);
    if (no && !out.buildingNo) { out.buildingNo = no[1]; part = part.replace(no[0], "").trim(); }
    let m: RegExpExecArray | null;
    if (!out.neighborhood && (m = /^(.+?)\s+(?:mahallesi|mah\.?|mh\.?)(?:\s+(.*))?$/i.exec(part))) { out.neighborhood = m[1].trim(); part = (m[2] ?? "").trim(); }
    if (part && !out.avenue && (m = /^(.+?)\s+(?:caddesi|cad\.?|cd\.?)(?:\s+(.*))?$/i.exec(part))) { out.avenue = m[1].trim(); part = (m[2] ?? "").trim(); }
    if (part && !out.street && (m = /^(.+?)\s+(?:sokağı|sokak|sok\.?|sk\.?)(?:\s+(.*))?$/i.exec(part))) { out.street = m[1].trim(); part = (m[2] ?? "").trim(); }
    if (part) rest.push(part);
  }
  out.addressNote = rest.join(", ") || null;
  return out;
}
