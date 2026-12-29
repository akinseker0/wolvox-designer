"use client";
import { useEffect, useState } from "react";
import { finishReminder, snoozeReminder } from "@/app/actions/reminders";
import { nbsp } from "@/lib/format";
import { KeepForm } from "@/components/keep-form";

type Item = { id: string; title: string; note: string | null; remindAt: string; customerId: string | null };

/** [MÜŞTERİ REVİZE 2026-12-17] Zamanı gelen hatırlatmalar: açık sayfa dakikada bir sorar, gelenleri sağ üstte gösterir.
 *  Tarayıcı bildirimine izin verilmişse yeni gelen için bir de tarayıcı bildirimi açılır. */
export function ReminderPopup() {
  const [items, setItems] = useState<Item[]>([]);
  const [hidden, setHidden] = useState(false);
  const [perm, setPerm] = useState<string>("granted");
  useEffect(() => {
    if ("Notification" in window) setPerm(Notification.permission);
    let alive = true;
    const seenKey = "sonka_hat_seen";
    const load = async () => {
      if (document.visibilityState !== "visible") return;
      const r = await fetch("/api/hatirlatmalar", { cache: "no-store" }).then((x) => (x.ok ? x.json() : null)).catch(() => null) as { items?: Item[] } | null;
      if (!alive || !r?.items) return;
      setItems(r.items);
      let seen: string[] = [];
      try { seen = JSON.parse(sessionStorage.getItem(seenKey) ?? "[]"); } catch { /* boş */ }
      const fresh = r.items.filter((i) => !seen.includes(`${i.id}@${i.remindAt}`));
      if (fresh.length) {
        setHidden(false);
        if ("Notification" in window && Notification.permission === "granted") for (const i of fresh) { try { new Notification("Hatırlatma", { body: i.title, tag: `hat-${i.id}` }); } catch { /* telefon tarayıcısı izin vermeyebilir */ } }
        try { sessionStorage.setItem(seenKey, JSON.stringify([...seen, ...fresh.map((i) => `${i.id}@${i.remindAt}`)].slice(-100))); } catch { /* boş */ }
      }
    };
    void load();
    const t = setInterval(load, 60_000);
    const vis = () => { void load(); };
    document.addEventListener("visibilitychange", vis);
    return () => { alive = false; clearInterval(t); document.removeEventListener("visibilitychange", vis); };
  }, []);
  if (!items.length || hidden) return null;
  const when = (s: string) => nbsp(new Date(s).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }));
  return (
    <div className="card noprint reminder-pop" role="alert">
      <div className="inline" style={{ justifyContent: "space-between", marginBottom: 6 }}>
        <b>Hatırlatma{items.length > 1 ? `lar (${items.length})` : ""}</b>
        <button type="button" className="sm" onClick={() => setHidden(true)}>Gizle</button>
      </div>
      {items.map((i) => (
        <div key={i.id} style={{ borderTop: "1px solid var(--line)", paddingTop: 6, marginTop: 6 }}>
          <div><b>{i.title}</b> <span className="small muted">· {when(i.remindAt)}</span></div>
          {i.note ? <div className="small">{i.note}</div> : null}
          {i.customerId ? <a className="small" href={`/musteriler/${i.customerId}`}>Müşteri kartı</a> : null}
          <div className="inline" style={{ marginTop: 6, flexWrap: "wrap" }}>
            <KeepForm action={finishReminder}><input type="hidden" name="id" value={i.id} /><button className="sm primary">Tamam</button></KeepForm>
            <KeepForm action={snoozeReminder}><input type="hidden" name="id" value={i.id} /><input type="hidden" name="min" value="10" /><button className="sm">10 dk</button></KeepForm>
            <KeepForm action={snoozeReminder}><input type="hidden" name="id" value={i.id} /><input type="hidden" name="min" value="60" /><button className="sm">1 saat</button></KeepForm>
            <KeepForm action={snoozeReminder}><input type="hidden" name="id" value={i.id} /><input type="hidden" name="min" value="1440" /><button className="sm">Yarın</button></KeepForm>
          </div>
        </div>
      ))}
      {perm === "default" ? <button type="button" className="sm" style={{ marginTop: 8 }} onClick={() => { void Notification.requestPermission().then(setPerm); }}>Tarayıcı bildirimlerini aç</button> : null}
    </div>
  );
}
