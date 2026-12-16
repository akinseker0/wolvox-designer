// Arama ses kaydı: kaydı santralden sunucu üzerinden getirir (santral anahtarı tarayıcıya gitmez) ve kimin dinlediğini yazar.
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUser, can } from "@/lib/auth";
import { decrypt } from "@/lib/secret";
import { Readable } from "node:stream";
import { assertPublicUrl, pinnedRequest, NetError } from "@/lib/net";
import { cfgOf } from "@/lib/pbxApi";

export const dynamic = "force-dynamic";
const MAX = 50 * 1024 * 1024;

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const u = await getUser();
  if (!u || !can(u, "pbx.recordings")) return NextResponse.json({ error: "Yetki yok" }, { status: 403 });
  const { id } = await params;
  const c = await db.call.findUnique({ where: { id }, select: { id: true, recordingUrl: true } });
  if (!c?.recordingUrl) return NextResponse.json({ error: "Ses kaydı yok" }, { status: 404 });
  const s = await db.pbxSetting.findFirst();
  try {
    const url = await assertPublicUrl(c.recordingUrl);
    // Santral anahtarı yalnız kayıt santralin kendi adresindeyse gönderilir
    const sameHost = s?.apiUrl && s.token ? new URL(s.apiUrl).hostname === url.hostname : false;
    const headers: Record<string, string> = sameHost ? { [cfgOf(s).tokenHeader?.trim() || "token"]: decrypt(s!.token) } : {};
    const range = req.headers.get("range");
    if (range) headers.range = range;
    // bağlantı denetlenen adrese sabitlenir (DNS rebinding), yönlendirme izlenmez, 30 sn'de kesilir
    const r = await pinnedRequest(url.toString(), { headers, timeoutMs: 30_000 });
    const close = () => { r.done(); r.body.destroy(); };
    if (r.status >= 300 && r.status < 400) { close(); throw new NetError("Kayıt adresi yönlendirme yaptı"); }
    if ((r.status < 200 || r.status > 299) && r.status !== 206) { close(); throw new NetError(`Santral kaydı vermedi (HTTP ${r.status})`); }
    r.body.on("close", r.done);
    const len = Number(r.headers.get("content-length") ?? 0);
    if (len > MAX) { close(); throw new NetError("Kayıt çok büyük"); }
    // İlk parça isteğinde (tarayıcı oynatmaya başlarken) dinleme kaydı yazılır
    if (!range || /^bytes=0-/.test(range)) {
      const recent = await db.callRecordingListen.findFirst({ where: { callId: id, userId: u.id, at: { gte: new Date(Date.now() - 10 * 60_000) } } });
      if (!recent) await db.callRecordingListen.create({ data: { callId: id, userId: u.id } });
    }
    const type = r.headers.get("content-type") ?? "";
    const out = new Headers({ "content-type": /^audio\//.test(type) ? type : "audio/mpeg", "cache-control": "private, no-store", "x-content-type-options": "nosniff" });
    for (const h of ["content-length", "content-range", "accept-ranges"]) { const v = r.headers.get(h); if (v) out.set(h, v); }
    return new Response(Readable.toWeb(r.body) as ReadableStream, { status: r.status, headers: out });
  } catch (e) {
    return NextResponse.json({ error: e instanceof NetError ? e.message : "Kayıt getirilemedi" }, { status: 502 });
  }
}
