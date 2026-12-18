"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell } from "lucide-react";
import { bildirimleriOkunduSay } from "@/app/actions/bildirim";

type Item = { key: string; group: string; title: string; detail: string; href: string; tone: "red" | "orange" | "blue"; unread: boolean };

/** [MÜŞTERİ REVİZE 2026-12-18] Sağ üstte bildirim zili: bakım zamanı, bugün vadesi gelen alacak / borç, çek / senet, kart son ödemesi,
 *  görev ve hatırlatmalar, acil işler. Liste sayfa açılınca ve 5 dakikada bir yenilenir; zil açılınca okunmamış sayısı sıfırlanır. */
export function NotifBell() {
  const [items, setItems] = useState<Item[] | null>(null);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const load = useCallback(async () => {
    const r = (await fetch("/api/bildirimler", { cache: "no-store" }).then((x) => (x.ok ? x.json() : null)).catch(() => null)) as { items?: Item[] } | null;
    if (r?.items) setItems(r.items);
  }, []);
  useEffect(() => {
    void load();
    const t = setInterval(() => { if (document.visibilityState === "visible") void load(); }, 5 * 60_000);
    const vis = () => { if (document.visibilityState === "visible") void load(); };
    document.addEventListener("visibilitychange", vis);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", vis); };
  }, [load]);
  useEffect(() => {
    if (!open) return;
    const out = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", out); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", out); document.removeEventListener("keydown", esc); };
  }, [open]);
  const unread = items?.filter((i) => i.unread).length ?? 0;
  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next) {
      void load();
      if (unread) void bildirimleriOkunduSay().then((ok) => { if (ok) setItems((xs) => xs?.map((i) => ({ ...i, unread: false })) ?? xs); }).catch(() => {});
    }
  };
  const groups = [...new Set((items ?? []).map((i) => i.group))];
  return (
    <div className="notif" ref={box}>
      <button type="button" className="hb notif-bell" onClick={toggle} aria-label={unread ? `Bildirimler, ${unread} yeni` : "Bildirimler"} aria-expanded={open} title="Bildirimler">
        <Bell size={18} />
        {unread ? <span className="notif-count">{unread > 99 ? "99+" : unread}</span> : null}
      </button>
      {open ? (
        <div className="notif-panel card" role="dialog" aria-label="Bildirimler">
          <div className="notif-head"><b>Bildirimler</b><span className="small muted">{items ? `${items.length} kayıt` : "Yükleniyor…"}</span></div>
          {items && items.length === 0 ? <p className="small muted notif-empty">Şu an bildirim yok.</p> : null}
          {groups.map((g) => (
            <div key={g} className="notif-group">
              <div className="notif-gname">{g}</div>
              {items!.filter((i) => i.group === g).map((i) => (
                <Link key={i.key} href={i.href} className={`notif-item t-${i.tone}${i.unread ? " unread" : ""}`} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; e.preventDefault(); router.push(i.href); setOpen(false); }}>
                  <span className="notif-dot" aria-hidden />
                  <span><span className="notif-title">{i.title}</span>{i.detail ? <span className="small muted notif-detail">{i.detail}</span> : null}</span>
                </Link>
              ))}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
