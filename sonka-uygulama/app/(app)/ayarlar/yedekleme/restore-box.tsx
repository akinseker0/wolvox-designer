"use client";
import { useState } from "react";
import { PasswordInput } from "@/components/client";

type Report = { fileName: string; size: number; createdAt: string | null; by: string | null; counts: { label: string; count: number }[]; tables: number; older: boolean; newer: boolean };

const when = (v: string | null) => {
  if (!v) return "bilinmiyor";
  const d = new Date(v);
  return isNaN(+d) ? v : d.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" });
};

export function RestoreBox({ hasDeletePassword }: { hasDeletePassword: boolean }) {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [report, setReport] = useState<Report | null>(null);
  const [dialog, setDialog] = useState(false);
  const [delPw, setDelPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function send(mode: "inspect" | "restore") {
    if (!file) return;
    setBusy(true); setMsg(null);
    const fd = new FormData();
    fd.set("file", file); fd.set("password", password); fd.set("mode", mode);
    if (mode === "restore") { fd.set("deletePassword", delPw); fd.set("confirm", confirm); }
    try {
      const r = await fetch("/api/yedek/geri-yukle", { method: "POST", body: fd });
      const j = await r.json().catch(() => ({ ok: false, message: "Sunucudan yanıt alınamadı" }));
      if (!j.ok) { setMsg({ ok: false, text: j.message }); return; }
      if (mode === "inspect") setReport(j as Report);
      else {
        setDialog(false); setReport(null); setDelPw(""); setConfirm("");
        setMsg({ ok: true, text: `Yedek geri yüklendi. Önceki hâlin yedeği sunucuda: ${j.before} (veri silme şifresiyle açılır). Sayfayı yenileyin; gerekirse yeniden giriş yapın.` });
      }
    } finally { setBusy(false); }
  }

  const blocked = report?.older || report?.newer;
  return (
    <div>
      <p className="small muted">Yedekteki veriler şimdiki verilerin yerine geçer: yedekten sonra girilen her şey silinir. Yüklemeden önce şimdiki hâlin yedeği sunucuya otomatik alınır.</p>
      {msg ? <div className={`flash ${msg.ok ? "ok" : "err"}`}>{msg.text}</div> : null}
      <div className="form-grid">
        <label className="f">Yedek dosyası (.sonkayedek)<input type="file" accept=".sonkayedek" onChange={(e) => { setFile(e.target.files?.[0] ?? null); setReport(null); }} /></label>
        <label className="f">Yedek şifresi<PasswordInput value={password} onChange={(e) => { setPassword(e.target.value); setReport(null); }} autoComplete="off" /></label>
        <div className="wide"><button type="button" disabled={!file || !password || busy} onClick={() => send("inspect")}>{busy && !dialog ? "…" : "Dosyayı incele"}</button></div>
      </div>
      {report ? (
        <div className="restore-report">
          <div className="tbl-wrap"><table>
            <tbody>
              <tr><td>Dosya</td><td>{report.fileName}</td></tr>
              <tr><td>Alındığı zaman</td><td>{when(report.createdAt)}</td></tr>
              <tr><td>Alan</td><td>{report.by ?? "bilinmiyor (sunucu yedeği ya da eski yedek)"}</td></tr>
              {report.counts.map((c) => <tr key={c.label}><td>{c.label}</td><td>{c.count}</td></tr>)}
              {!report.counts.length ? <tr><td>Tablo</td><td>{report.tables}</td></tr> : null}
            </tbody>
          </table></div>
          {report.newer ? <div className="warnbox">Bu yedek uygulamanın daha yeni bir sürümünden alınmış; önce uygulamayı güncelleyin.</div> : null}
          {report.older ? <div className="warnbox">Bu yedek uygulamanın eski bir sürümünden alınmış; uygulamadan geri yüklenemez. README → Yedek bölümündeki sunucu adımlarını kullanın.</div> : null}
          {!hasDeletePassword ? <div className="warnbox">Geri yüklemek için önce Ayarlar &gt; Toplu veri silme sayfasından veri silme şifresi belirleyin.</div> : null}
          {!blocked && hasDeletePassword ? <button type="button" className="danger" onClick={() => setDialog(true)}>Bu yedeği geri yükle</button> : null}
        </div>
      ) : null}
      {dialog && report ? (
        <div className="modal-back" role="dialog" aria-modal="true" aria-label="Yedeği geri yükle">
          <div className="modal">
            <h3>Yedeği geri yükle</h3>
            <p className="small">{when(report.createdAt)} tarihli yedek yüklenecek; bu tarihten sonra girilen bütün veriler silinecek.</p>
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
