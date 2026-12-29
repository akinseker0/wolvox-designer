"use client";
// [2026-12-29 ekran incelemesi 35] Teklif gönderimi günlük ekranda iki düğme: "WhatsApp" ve "E-posta ile gönder".
// Telefon / alıcı ve mesaj kutuları ancak düğmeye basınca açılır; gönderim ve kayıt eskisi gibi (DocWhatsApp, mailQuote).
import { useState, type ReactNode } from "react";
import { DocWhatsApp } from "@/components/doc-whatsapp";
import { KeepForm } from "@/components/keep-form";
import { Submit } from "@/components/client";

export function QuoteSend({ phone, waText, waLog, mail, quoteId, email, mailText, mailOn, extra }: {
  phone: string | null; waText: string; waLog: (to: string | null) => Promise<void>;
  mail: (fd: FormData) => Promise<void>; quoteId: string; email: string | null; mailText: string; mailOn: boolean; extra?: ReactNode;
}) {
  const [open, setOpen] = useState<"" | "wa" | "mail">("");
  const pick = (k: "wa" | "mail") => setOpen((o) => (o === k ? "" : k));
  return (
    <>
      <div className="actions">
        <button type="button" aria-expanded={open === "wa"} onClick={() => pick("wa")}>WhatsApp</button>
        <button type="button" aria-expanded={open === "mail"} onClick={() => pick("mail")}>E-posta ile gönder</button>
      </div>
      {open === "wa" ? (
        <div style={{ marginTop: 10 }}>
          <DocWhatsApp phone={phone} text={waText} log={waLog} />
          {extra}
        </div>
      ) : null}
      {open === "mail" ? (
        <KeepForm action={mail} className="form-grid" style={{ marginTop: 10 }}>
          <input type="hidden" name="id" value={quoteId} />
          <label className="f wide">Alıcı<input type="email" name="to" defaultValue={email ?? ""} required /></label>
          <label className="f wide">Mesaj<textarea name="message" rows={3} defaultValue={mailText} /></label>
          {!mailOn ? <p className="f wide small muted">E-posta bağlantısı kapalı: istek kaydedilir, e-posta gitmez (Ayarlar &gt; Entegrasyonlar &gt; E-posta).</p> : null}
          <div className="wide"><Submit>{mailOn ? "Gönder" : "Kaydet"}</Submit></div>
        </KeepForm>
      ) : null}
    </>
  );
}
