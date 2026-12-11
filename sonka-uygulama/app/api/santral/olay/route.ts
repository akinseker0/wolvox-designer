// Santralin anlık olay adresi (Event URL). NCVAV her olayda (çalıyor, açıldı, kapandı) buraya istek atar.
// NCVAV'nin olay gövdesi belgede alan adlarıyla yazmıyor: tarih/saat, arayan, aranan hat, tekil arama no,
// durum ve aktarma tipi gönderdiği biliniyor. Alanlar yaygın adlarla esnek okunur (tahmin; gerçek santralle denenmedi).
import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { normalizeCall, upsertCall } from "@/lib/pbxApi";
import { normPhone } from "@/lib/format";

export const dynamic = "force-dynamic";

function same(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

async function bodyOf(req: NextRequest): Promise<Record<string, unknown>> {
  const type = req.headers.get("content-type") ?? "";
  const text = (await req.text()).slice(0, 20_000);
  if (type.includes("json") || /^\s*[{[]/.test(text)) {
    try { const j = JSON.parse(text); return (Array.isArray(j) ? j[0] : j) ?? {}; } catch { return {}; }
  }
  return Object.fromEntries(new URLSearchParams(text));
}

function stateOf(o: Record<string, unknown>): "RINGING" | "ANSWERED" | "HANGUP" | null {
  const v = String(o.event ?? o.status ?? o.state ?? o.type ?? o.durum ?? o.olay ?? "").toLowerCase();
  // Önce kapanış: "no answer", "hangup" gibi değerler diğer kalıplara da benzer.
  if (/hang|end|kapan|bitti|complete|missed|cevaps|no ?answer|busy|meşgul|fail|cancel/.test(v)) return "HANGUP";
  if (/answer|cevap|a[cç][iı]ld|bridge|connect|^up$/.test(v)) return "ANSWERED";
  if (/ring|çal|cal[iı]yor|dial|new|start/.test(v)) return "RINGING";
  return null;
}

export async function POST(req: NextRequest) {
  const s = await db.pbxSetting.findFirst();
  const k = req.nextUrl.searchParams.get("k") ?? "";
  if (!s?.isActive || !s.webhookSecret || !same(k, s.webhookSecret)) return NextResponse.json({ ok: false }, { status: 403 });
  const o = await bodyOf(req);
  const state = stateOf(o);
  const ourLines = [s.callerLine ? normPhone(s.callerLine) ?? s.callerLine : ""].filter(Boolean);
  const row = normalizeCall({ calldate: new Date().toISOString(), ...o }, ourLines);
  if (!row) return NextResponse.json({ ok: false, error: "Arama numarası veya tekil arama no okunamadı" }, { status: 400 });
  const existing = await db.call.findUnique({ where: { externalId: row.externalId }, select: { startedAt: true, answered: true } });
  if (existing) row.startedAt = existing.startedAt; // ilk olayın zamanı kalır
  if (state === "ANSWERED") row.answered = true;
  else if (existing?.answered) row.answered = true;
  await upsertCall(row, { state: state === "HANGUP" ? null : state ?? "RINGING" });
  return NextResponse.json({ ok: true });
}
