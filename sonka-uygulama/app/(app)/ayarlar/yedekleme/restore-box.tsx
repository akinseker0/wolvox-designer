"use client";
import { useState } from "react";
import { PasswordInput } from "@/components/client";

type Count = { label: string; count: number };
type Report = {
  fileName: string; server: boolean; createdAt: string; by: string; kind: string; counts: Count[]; current: Count[];
  tables: number; rows: number; files: number; fileBytes: number;
  compat: { ok: boolean; newer: string[]; blocking: string[]; changed: string[]; older: string[] };
};
type ServerFile = { name: string; label: string; pw: string };

const when = (v: string | null) => {
  if (!v) return "bilinmiyor";
  const d = new Date(v);
  return isNaN(+d) ? v : d.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" });
};
const size = (b: number) => (b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
const KIND: Record<string, string> = { elle: "elle indirilen", gece: "gece yedeği", "geri-yukleme-oncesi": "geri yükleme öncesi otomatik", "silme-oncesi": "toplu silme öncesi otomatik" };

export function RestoreBox({ hasDeletePassword, serverFiles }: { hasDeletePassword: boolean; serverFiles: ServerFile[] }) {
  const [source, setSource] = useState<"file" | "server">(serverFiles.length ? "server" : "file");
  const [server, setServer] = useState(serverFiles[0]?.name ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [report, setReport] = useState<Report | null>(null);
  const [dialog, setDialog] = useState(false);
  const [delPw, setDelPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const reset = () => { setReport(null); setMsg(null); };

  async function send(mode: "inspect" | "restore") {
    if (source === "file" ? !file : !server) return;
    setBusy(true); setMsg(null);
    const fd = new FormData();
    if (source === "file") fd.set("file", file!); else fd.set("server", server);
    fd.set("password", password); fd.set("mode", mode);
    if (mode === "restore") { fd.set("deletePassword", delPw); fd.set("confirm", confirm); }
    try {
      const r = await fetch("/api/yedek/geri-yukle", { method: "POST", body: fd });
      const j = await r.json().catch(() => ({ ok: false, message: "Sunucudan yanıt alınamadı" }));
      if (!j.ok) { setMsg({ ok: false, text: j.message }); if (mode === "restore") setDialog(false); return; }
      if (mode === "inspect") setReport(j as Report);
      else {
        setDialog(false); setReport(null); setDelPw(""); setConfirm("");
        setMsg({ ok: true, text: `Yedek geri yüklendi${j.files ?? ""}. Önceki hâlin yedeği sunucuda: ${j.before} (veri silme şifresiyle açılır). Sayfayı yenileyin; gerekirse yeniden giriş yapın.` });
      }
    } catch {
      setMsg({ ok: false, text: "Bağlantı kesildi. Sayfayı yenileyip İşlem geçmişinden sonucu kontrol edin." });
    } finally { setBusy(false); }
  }

  const c = report?.compat;
  const blocked = !!c && !c.ok;
  const pwHint = source === "server" ? serverFiles.find((f) => f.name === server)?.pw : null;
  const cur = new Map(report?.current.map((x) => [x.label, x.count]) ?? []);
  return (
    <div>
      <p className="small muted">Yedekteki veriler şimdiki verilerin yerine geçer: yedekten sonra girilen her şey silinir. Önce &quot;Dosyayı incele&quot; ile ne yükleneceğini görürsünüz; hiçbir şey değişmez.</p>
      {msg ? <div className={`flash ${msg.ok ? "ok" : "err"}`}>{msg.text}</div> : null}
      <div className="form-grid">
        <label className="f wide">Yedek nereden
          <select value={source} onChange={(e) => { setSource(e.target.value as "file" | "server"); reset(); }}>
            {serverFiles.length ? <option value="server">Sunucudaki yedeklerden</option> : null}
            <option value="file">Bilgisayardan dosya seç</option>
          </select>
        </label>
        {source === "server" ? (
          <label className="f wide">Sunucudaki yedek
            <select value={server} onChange={(e) => { setServer(e.target.value); reset(); }}>
              {serverFiles.map((f) => <option key={f.name} value={f.name}>{f.label}</option>)}
            </select>
          </label>
        ) : (
          <label className="f wide">Yedek dosyası (.sonkayedek)<input type="file" accept=".sonkayedek" onChange={(e) => { setFile(e.target.files?.[0] ?? null); reset(); }} /></label>
        )}
        <label className="f">Yedek şifresi{pwHint ? ` (${pwHint})` : ""}<PasswordInput value={password} onChange={(e) => { setPassword(e.target.value); setReport(null); }} autoComplete="off" /></label>
        <div className="wide"><button type="button" disabled={(source === "file" ? !file : !server) || !password || busy} onClick={() => send("inspect")}>{busy && !dialog ? "Açılıyor…" : "Dosyayı incele"}</button></div>
      </div>
      {report && c ? (
        <div className="restore-report">
          <div className="flash ok">Dosya sağlam: şifre doğru, bütünlük denetimi geçti.</div>
          <div className="tbl-wrap"><table>
            <tbody>
              <tr><td>Dosya</td><td>{report.fileName}</td></tr>
              <tr><td>Alındığı zaman</td><td>{when(report.createdAt)}</td></tr>
              <tr><td>Alan</td><td>{report.by} ({KIND[report.kind] ?? report.kind})</td></tr>
              <tr><td>İçerik</td><td>{report.tables} tablo, {report.rows} kayıt, {report.files ? `${report.files} fotoğraf / belge (${size(report.fileBytes)})` : "fotoğraf / belge yok"}</td></tr>
            </tbody>
          </table></div>
          <div className="tbl-wrap"><table>
            <thead><tr><th></th><th className="r">Şu an</th><th className="r">Yedekte</th></tr></thead>
            <tbody>{report.counts.map((x) => <tr key={x.label}><td>{x.label}</td><td className="r">{cur.get(x.label) ?? "—"}</td><td className="r">{x.count}</td></tr>)}</tbody>
          </table></div>
          {c.newer.length ? <div className="warnbox">Bu yedek uygulamanın daha yeni bir sürümünden alınmış; önce uygulamayı güncelleyin. ({c.newer.slice(0, 5).join(", ")}{c.newer.length > 5 ? "…" : ""})</div> : null}
          {c.blocking.length || c.changed.length ? <div className="warnbox">Bu yedek bu sürümle uyumlu değil ({[...c.blocking, ...c.changed].slice(0, 5).join(", ")}). README → Yedekleme bölümündeki sunucu adımlarını kullanın.</div> : null}
          {c.ok && c.older.length ? <p className="small muted">Yedek daha eski bir sürümden; sonradan eklenen {c.older.length} alan / tablo boş ya da varsayılan değerle gelecek.</p> : null}
          {!hasDeletePassword ? <div className="warnbox">Geri yüklemek için önce Ayarlar &gt; Toplu veri silme sayfasından veri silme şifresi belirleyin.</div> : null}
          {!blocked && hasDeletePassword ? <button type="button" className="danger" onClick={() => setDialog(true)}>Bu yedeği geri yükle</button> : null}
        </div>
      ) : null}
      {dialog && report ? (
        <div className="modal-back" role="dialog" aria-modal="true" aria-label="Yedeği geri yükle">
          <div className="modal">
            <h3>Yedeği geri yükle</h3>
            <p className="small"><b>{when(report.createdAt)}</b> tarihli yedek yüklenecek. Şu anki veriler bu yedekteki hâline döner; bu tarihten sonra girilen her şey silinir.</p>
            <ol className="small">
              <li>Şimdiki hâlin yedeği sunucuya alınır (veri silme şifresiyle açılır). Alınamazsa hiçbir şey yapılmaz.</li>
              <li>Veriler tek seferde yüklenir. Bir hata olursa veritabanı olduğu gibi kalır.</li>
              <li>{report.files ? `${report.files} fotoğraf / belge geri kopyalanır.` : "Yedekte fotoğraf / belge yok; şimdiki dosyalar yerinde kalır."}</li>
              <li>Yedekleme ayarları (gece yedeği, dış kopya) şimdiki hâliyle kalır.</li>
            </ol>
            <div className="form-grid">
              <label className="f wide">İşlem şifresi (veri silme şifresi)<PasswordInput value={delPw} onChange={(e) => setDelPw(e.target.value)} autoComplete="off" /></label>
              <label className="f wide">Onaylamak için GERİ YÜKLE yazın<input value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="off" /></label>
            </div>
            <div className="row-actions">
              <button type="button" onClick={() => setDialog(false)} disabled={busy}>Vazgeç</button>
              <button type="button" className="danger" disabled={busy || !delPw || confirm.trim().toLocaleUpperCase("tr-TR") !== "GERİ YÜKLE"} onClick={() => send("restore")}>{busy ? "Yükleniyor…" : "Geri yükle"}</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
