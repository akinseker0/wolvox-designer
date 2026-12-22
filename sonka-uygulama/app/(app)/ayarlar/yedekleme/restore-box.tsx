"use client";
// [2026-12-22] Sade içe aktarma: yedeği seç, "İçe aktar", tek onay. Şifre yalnız eski usulle şifreyle alınmış dosyada sorulur.
import { useState } from "react";
import { PasswordInput } from "@/components/client";

type ServerFile = { name: string; label: string };

export function RestoreBox({ serverFiles }: { serverFiles: ServerFile[] }) {
  const [source, setSource] = useState<"file" | "server">(serverFiles.length ? "server" : "file");
  const [server, setServer] = useState(serverFiles[0]?.name ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [needPw, setNeedPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const ready = source === "file" ? !!file : !!server;

  async function go() {
    if (!ready) return;
    const what = source === "server" ? serverFiles.find((f) => f.name === server)?.label ?? server : file!.name;
    if (!window.confirm(`Emin misiniz?\n\nŞu anki bütün veriler seçilen yedekteki hâline döner (${what}). Yedekten sonra girilen kayıtlar silinir.\n\nÖnce şu anki hâlin yedeği otomatik alınacak; gerekirse ona geri dönebilirsiniz.`)) return;
    setBusy(true); setMsg(null);
    const fd = new FormData();
    if (source === "file") fd.set("file", file!); else fd.set("server", server);
    fd.set("mode", "restore"); fd.set("confirm", "evet");
    if (password) fd.set("password", password);
    try {
      const r = await fetch("/api/yedek/geri-yukle", { method: "POST", body: fd });
      const j = await r.json().catch(() => ({ ok: false, message: "Sunucudan yanıt alınamadı" }));
      if (!j.ok) { if (j.needPassword) setNeedPw(true); setMsg({ ok: false, text: j.message }); return; }
      setMsg({ ok: true, text: `Yedek içe aktarıldı${j.files ?? ""}. Önceki hâlin yedeği listede: ${j.before}. Sayfayı yenileyin; gerekirse yeniden giriş yapın.` });
      setPassword(""); setNeedPw(false);
    } catch {
      setMsg({ ok: false, text: "Bağlantı kesildi. Sayfayı yenileyip İşlem geçmişinden sonucu kontrol edin." });
    } finally { setBusy(false); }
  }

  return (
    <div>
      {msg ? <div className={`flash ${msg.ok ? "ok" : "err"}`}>{msg.text}</div> : null}
      <div className="form-grid">
        <label className="f wide">Hangi yedek
          <select value={source} onChange={(e) => { setSource(e.target.value as "file" | "server"); setMsg(null); setNeedPw(false); }}>
            {serverFiles.length ? <option value="server">Sunucudaki yedeklerden</option> : null}
            <option value="file">Bilgisayardan dosya seç</option>
          </select>
        </label>
        {source === "server" ? (
          <label className="f wide">Yedek
            <select value={server} onChange={(e) => { setServer(e.target.value); setMsg(null); setNeedPw(false); }}>
              {serverFiles.map((f) => <option key={f.name} value={f.name}>{f.label}</option>)}
            </select>
          </label>
        ) : (
          <label className="f wide">Yedek dosyası (.sonkayedek)<input type="file" accept=".sonkayedek" onChange={(e) => { setFile(e.target.files?.[0] ?? null); setMsg(null); setNeedPw(false); }} /></label>
        )}
        {needPw ? <label className="f">Bu dosyanın şifresi<PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="off" /></label> : null}
        <div className="wide"><button type="button" className="danger" disabled={!ready || busy || (needPw && !password)} onClick={go}>{busy ? "İçe aktarılıyor…" : "İçe aktar"}</button></div>
      </div>
    </div>
  );
}
