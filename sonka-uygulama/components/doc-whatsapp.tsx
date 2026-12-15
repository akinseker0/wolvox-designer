"use client";
import { useState } from "react";

/** WhatsApp'ta hazır mesajla açar ve paylaşımı kaydeder (teklif / sipariş). API bağlı değilken wa.me kullanılır. */
export function DocWhatsApp({ phone, text, log }: { phone: string | null; text: string; log: (to: string | null) => Promise<void> }) {
  const [to, setTo] = useState(phone ?? "");
  const [msg, setMsg] = useState(text);
  const open = async () => {
    const d = to.replace(/\D/g, "").replace(/^0/, "");
    const num = d ? (d.length === 10 ? "90" + d : d) : "";
    window.open(`https://wa.me/${num}?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
    await log(num || null);
  };
  return (
    <div className="form-grid">
      <label className="f wide">Telefon<input value={to} onChange={(e) => setTo(e.target.value)} inputMode="tel" placeholder="5xx xxx xx xx" /></label>
      <label className="f wide">Mesaj<textarea rows={4} value={msg} onChange={(e) => setMsg(e.target.value)} /></label>
      <div className="wide"><button type="button" onClick={open}>WhatsApp&apos;ta aç</button></div>
    </div>
  );
}
