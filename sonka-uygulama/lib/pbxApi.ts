// NCVAV bulut santral bağlantısı.
// NCVAV'nin herkese açık sayfası yalnız şunu söylüyor: tüm istekler POST, anahtar (token) istek başlığında,
// yanıt etkilenen kayıt sayısı (-1 hata, 0 değişiklik yok, n başarılı). Uç yolları ve alan adları NCVAV'nin
// API belgesinden (Postman) Santral → Ayarlar → "API ayrıntıları"na girilir. Arama kaydı ve olay alanları
// yaygın santral adlarıyla esnek okunur (tahmin); gerçek NCVAV hesabıyla denenmedi.
import { decrypt } from "./secret";
import "server-only";
import type { PbxSetting, Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { normPhone } from "@/lib/format";
import { NetError, send } from "@/lib/net";

export type PbxCfg = { tokenHeader?: string; infoPath?: string; callPath?: string; callBody?: string; cdrPath?: string; cdrBody?: string; eventPath?: string; eventBody?: string };
export const PBX_CFG_FIELDS: { k: keyof PbxCfg; label: string; hint: string; area?: boolean }[] = [
  { k: "tokenHeader", label: "Anahtarın gönderildiği başlık adı", hint: "Belgede token'ın konduğu istek başlığı (boşsa token)" },
  { k: "infoPath", label: "Firma bilgisi yolu (bağlantı testi)", hint: "Ör. /firma-bilgisi gibi; API adresine eklenir" },
  { k: "callPath", label: "Tıkla-ara yolu", hint: "Aramayı başlatan uç" },
  { k: "callBody", label: "Tıkla-ara gövdesi (JSON)", hint: "Yerine konanlar: {arayan} personelin cebi, {aranan} müşteri, {hat} karşıda görünen hat", area: true },
  { k: "cdrPath", label: "Arama kayıtları yolu", hint: "Belirli tarih aralığındaki aramaları veren uç" },
  { k: "cdrBody", label: "Arama kayıtları gövdesi (JSON)", hint: "Yerine konanlar: {baslangic} {bitis} (YYYY-AA-GG SS:DD:ss)", area: true },
  { k: "eventPath", label: "Olay adresi kayıt yolu", hint: "Olay adresini (event URL) santrale kaydeden uç" },
  { k: "eventBody", label: "Olay adresi gövdesi (JSON)", hint: "Yerine konan: {adres}", area: true },
];

export const cfgOf = (s: PbxSetting | null): PbxCfg => ((s?.config ?? {}) as PbxCfg);

/** JSON şablonunu değişkenlerle doldurur; değerler JSON dizesi içine güvenle kaçırılır. */
export function fillJson(tpl: string | undefined, vars: Record<string, string>): string {
  const t = (tpl ?? "").trim() || "{}";
  const out = t.replace(/\{(arayan|aranan|hat|baslangic|bitis|adres)\}/g, (_, k: string) => JSON.stringify(vars[k] ?? "").slice(1, -1));
  try { JSON.parse(out); } catch { throw new NetError("Gövde şablonu geçerli JSON değil"); }
  return out;
}

export async function pbxCall(s: PbxSetting, path: string | undefined, bodyTpl: string | undefined, vars: Record<string, string> = {}) {
  if (!s.apiUrl || !s.token) throw new NetError("API adresi ve anahtarı girilmemiş");
  if (!path) throw new NetError("Bu işlemin yolu girilmemiş (Santral → Ayarlar → API ayrıntıları, NCVAV API belgesinden)");
  const cfg = cfgOf(s);
  const url = s.apiUrl.replace(/\/$/, "") + "/" + path.replace(/^\//, "");
  const r = await send(url, { method: "POST", headers: { "content-type": "application/json", accept: "application/json", [cfg.tokenHeader?.trim() || "token"]: decrypt(s.token) }, body: fillJson(bodyTpl, vars) });
  if (r.status === 401 || r.status === 403) throw new NetError("Santral anahtarı reddetti (yetkisiz)");
  if (r.status === 429) throw new NetError("Santral sık sorguya izin vermedi; biraz sonra deneyin");
  if (r.status < 200 || r.status >= 300) throw new NetError(`Santral isteği kabul etmedi (HTTP ${r.status})`);
  return r;
}

/** NCVAV yanıt kuralı: sayı döndüyse -1 hata, 0 değişiklik yok; sayı yoksa 2xx başarılı sayılır. */
export function resultCount(r: { text: string; json: unknown }): number | null {
  const t = r.text.trim().replace(/^"(.*)"$/, "$1");
  if (/^-?\d+$/.test(t)) return Number(t);
  if (typeof r.json === "number") return r.json;
  const j = r.json as Record<string, unknown> | null;
  for (const k of ["result", "status", "count", "sonuc"]) if (j && typeof j === "object" && (typeof j[k] === "number" || /^-?\d+$/.test(String(j[k] ?? "x")))) return Number(j[k]);
  return null;
}

// ───────── Arama kayıtlarını esnek okuma ─────────
type Raw = Record<string, unknown>;
const pick = (o: Raw, keys: string[]) => { for (const k of keys) { const v = o[k] ?? o[k.toLowerCase()] ?? o[k.toUpperCase()]; if (v != null && v !== "") return v; } return undefined; };
const numOf = (v: unknown) => (v == null || v === "" ? undefined : Number.isFinite(Number(v)) ? Math.round(Number(v)) : undefined);

export function rowsOf(json: unknown): Raw[] {
  if (Array.isArray(json)) return json as Raw[];
  const j = json as Raw | null;
  if (!j) return [];
  for (const k of ["data", "result", "records", "cdr", "cdrs", "calls", "items", "list"]) {
    const v = j[k];
    if (Array.isArray(v)) return v as Raw[];
    if (v && typeof v === "object") { const inner = rowsOf(v); if (inner.length) return inner; }
  }
  return [];
}

function parseWhen(v: unknown): Date | null {
  if (v == null) return null;
  if (typeof v === "number") return new Date(v > 1e12 ? v : v * 1000);
  const t = String(v).trim();
  const m = t.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/);
  if (m) return new Date(`${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6] ?? "00"}+03:00`); // saat dilimi yoksa İstanbul
  const tr = t.match(/^(\d{2})\.(\d{2})\.(\d{4})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/);
  if (tr) return new Date(`${tr[3]}-${tr[2]}-${tr[1]}T${tr[4]}:${tr[5]}:${tr[6] ?? "00"}+03:00`);
  const d = new Date(t);
  return Number.isNaN(+d) ? null : d;
}

export type CallRow = { externalId: string; direction: "IN" | "OUT"; line: string | null; fromNumber: string; toNumber: string; startedAt: Date; ringSeconds: number | null; talkSeconds: number | null; answered: boolean; recordingUrl: string | null; answeredBy?: string | null; ringing?: string[] };

/** "kim açtı" / "kime çaldı": santral personeli dahili, cep numarası ya da adla verir (alan adları tahmin) */
function staffRefs(o: Raw) {
  const one = pick(o, ["answered_by", "answeredby", "answered_user", "agent", "agent_number", "cevaplayan", "acan", "dstchannel_number", "connected_to", "user"]);
  const many = pick(o, ["ringing", "ringing_users", "ring_group_members", "rang", "calan", "called_users", "agents"]);
  const list = Array.isArray(many) ? many.map(String) : many != null ? String(many).split(/[,;|]/) : [];
  return { answeredBy: one != null && typeof one !== "object" ? String(one).trim() || null : null, ringing: list.map((x) => x.trim()).filter(Boolean).slice(0, 20) };
}

export function normalizeCall(o: Raw, ourLines: string[]): CallRow | null {
  const id = pick(o, ["uniqueid", "unique_id", "callid", "call_id", "linkedid", "id", "cagri_id"]);
  const start = parseWhen(pick(o, ["calldate", "start", "start_time", "starttime", "date", "tarih", "created_at"]));
  const from = String(pick(o, ["src", "caller", "from", "caller_number", "callerid", "arayan", "cid"]) ?? "").trim();
  const to = String(pick(o, ["dst", "called", "to", "called_number", "did", "aranan", "destination"]) ?? "").trim();
  if (id == null || !start || (!from && !to)) return null;
  const dirRaw = String(pick(o, ["direction", "yon", "type", "call_type"]) ?? "").toLowerCase();
  const fromN = normPhone(from) ?? from, toN = normPhone(to) ?? to;
  let direction: "IN" | "OUT" = /out|giden|outgoing|outbound/.test(dirRaw) ? "OUT" : /in|gelen|incoming|inbound/.test(dirRaw) ? "IN" : ourLines.includes(fromN) ? "OUT" : "IN";
  if (dirRaw === "") direction = ourLines.includes(fromN) ? "OUT" : "IN";
  const talk = numOf(pick(o, ["billsec", "talk_time", "talktime", "talk_duration", "konusma_suresi", "answered_duration"]));
  const dur = numOf(pick(o, ["duration", "total_duration", "sure"]));
  const ring = numOf(pick(o, ["ring_time", "ringtime", "ring_duration", "wait_time", "bekleme_suresi"])) ?? (dur != null && talk != null ? Math.max(0, dur - talk) : undefined);
  const disp = String(pick(o, ["disposition", "status", "durum", "state"]) ?? "").toUpperCase();
  const answered = disp ? /ANSWER|CEVAP|COMPLETED|SUCCESS/.test(disp) && !/NO ?ANSWER|CEVAPSIZ|UNANSWER/.test(disp) : (talk ?? 0) > 0;
  const rec = String(pick(o, ["recordingfile", "recording", "recording_url", "record_url", "ses_kaydi", "record"]) ?? "");
  const line = pick(o, ["line", "hat", "trunk", "did_number", "santral_hat"]);
  return {
    externalId: `ncvav:${String(id)}`, direction, line: line != null ? (normPhone(String(line)) ?? String(line)) : direction === "IN" ? toN : fromN,
    fromNumber: fromN, toNumber: toN, startedAt: start, ringSeconds: ring ?? null, talkSeconds: answered ? talk ?? null : 0, answered,
    recordingUrl: /^https?:\/\//i.test(rec) ? rec : null,
    ...staffRefs(o),
  };
}

async function customerIdFor(phone: string): Promise<string | null> {
  if (!/^\d{10}$/.test(phone)) return null;
  const c = await db.customer.findFirst({ where: { deletedAt: null, OR: [{ phone }, { phone2: phone }] }, select: { id: true } });
  return c?.id ?? null;
}

/** Santralin verdiği personel bilgisini (dahili / cep / ad / e-posta) kullanıcıya çevirir */
async function staffIds(refs: string[]): Promise<(string | null)[]> {
  if (!refs.length) return [];
  const users = await db.user.findMany({ where: { isActive: true }, select: { id: true, name: true, email: true, phone: true } });
  const low = (s: string) => s.trim().toLocaleLowerCase("tr");
  return refs.map((ref) => {
    const ph = normPhone(ref);
    const u = users.find((x) => (ph && x.phone && normPhone(x.phone) === ph) || low(x.name) === low(ref) || (x.email && low(x.email) === low(ref)));
    return u?.id ?? null;
  });
}

export async function upsertCall(r: CallRow, live?: { state: string | null }) {
  const other = r.direction === "IN" ? r.fromNumber : r.toNumber;
  const customerId = await customerIdFor(other);
  const { answeredBy, ringing, ...row } = r;
  const [ansId] = answeredBy ? await staffIds([answeredBy]) : [null];
  const ringIds = [...new Set((await staffIds(ringing ?? [])).filter((x): x is string => !!x))];
  const staff = { ...(ansId ? { answeredByUserId: ansId } : {}), ...(ringIds.length ? { ringingUserIds: ringIds } : {}) };
  const data: Prisma.CallUncheckedCreateInput = { ...row, customerId, ...staff, ...(live ? { liveState: live.state, liveAt: new Date() } : {}) };
  const { externalId, ...rest } = data;
  return db.call.upsert({ where: { externalId: externalId! }, create: data, update: { ...rest, startedAt: undefined } });
}

const fmt = (d: Date) => new Date(d.getTime() + 3 * 3600_000).toISOString().slice(0, 19).replace("T", " ");

/** Bir zaman aralığının arama kayıtlarını çekip kaydeder; kaç kayıt işlendiğini döner. */
export async function syncRange(s: PbxSetting, from: Date, to: Date): Promise<number> {
  const cfg = cfgOf(s);
  const r = await pbxCall(s, cfg.cdrPath, cfg.cdrBody, { baslangic: fmt(from), bitis: fmt(to) });
  if (resultCount(r) === -1) throw new NetError("Santral hata döndü (-1)");
  const ourLines = [s.callerLine ? normPhone(s.callerLine) ?? s.callerLine : ""].filter(Boolean);
  let n = 0;
  for (const raw of rowsOf(r.json)) {
    const row = normalizeCall(raw, ourLines);
    if (!row) continue;
    await upsertCall(row);
    n++;
  }
  return n;
}

const running = new Set<string>();
/** Geçmiş çekme: gün gün, günler arasında bekleyerek arka planda çalışır (santral sık sorguya izin vermiyor). */
export function startBackfill(settingId: string, days: number, delayMs = Number(process.env.PBX_SYNC_DELAY_MS ?? 60_000)) {
  if (running.has(settingId)) return false;
  running.add(settingId);
  void (async () => {
    try {
      const end = new Date();
      for (let i = 0; i < days; i++) {
        const s = await db.pbxSetting.findUnique({ where: { id: settingId } });
        if (!s?.isActive) { await db.pbxSetting.updateMany({ where: { id: settingId }, data: { syncStatus: "Durduruldu: entegrasyon kapalı" } }); return; }
        const dayEnd = new Date(end.getTime() - i * 86400_000), dayStart = new Date(dayEnd.getTime() - 86400_000);
        try {
          await syncRange(s, dayStart, dayEnd);
          await db.pbxSetting.update({ where: { id: settingId }, data: { syncStatus: `Çekiliyor: ${i + 1}/${days} gün`, lastSyncAt: new Date() } });
        } catch (e) {
          await db.pbxSetting.update({ where: { id: settingId }, data: { syncStatus: `Durdu (${i}/${days} gün): ${e instanceof NetError ? e.message : "beklenmeyen hata"}` } });
          return;
        }
        if (i < days - 1) await new Promise((res) => setTimeout(res, delayMs));
      }
      await db.pbxSetting.update({ where: { id: settingId }, data: { syncStatus: `Tamamlandı: son ${days} gün` } });
    } finally { running.delete(settingId); }
  })();
  return true;
}
