"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { Submit } from "@/components/client";
import { createReminder, finishReminder, moveReminder } from "@/app/actions/reminders";
import { createTask } from "@/app/actions/tasks";
import type { Katman, Olay } from "@/lib/takvim";
import { KeepForm } from "@/components/keep-form";

export type View = "ay" | "hafta" | "gun";
type Layer = { key: Katman; label: string; color: string };

const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const DAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
const LONG_DAYS = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
const STORE = "takvim.gizli";

const wd = (iso: string) => { const [y, m, d] = iso.split("-").map(Number); return (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7; };
const longDay = (iso: string) => `${Number(iso.slice(8))} ${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)} ${LONG_DAYS[wd(iso)]}`;
const shortDay = (iso: string) => `${Number(iso.slice(8))} ${MONTHS[Number(iso.slice(5, 7)) - 1].slice(0, 3)}`;

export function Calendar({ view, anchor, today, days, prev, next, events, layers, canRemind, people = [], meId = "" }: {
  view: View; anchor: string; today: string; days: string[]; prev: string; next: string; events: Olay[]; layers: Layer[]; canRemind: boolean; people?: { id: string; name: string }[]; meId?: string;
}) {
  const router = useRouter();
  const [hidden, setHidden] = useState<Katman[]>([]);
  const [sel, setSel] = useState(anchor);
  const [drop, setDrop] = useState<string | null>(null);
  const [moving, startMove] = useTransition();
  useEffect(() => { try { const v = JSON.parse(localStorage.getItem(STORE) ?? "[]"); if (Array.isArray(v)) setHidden(v); } catch { /* yok say */ } }, []);
  useEffect(() => setSel(anchor), [anchor]);

  const toggle = (k: Katman) => {
    const v = hidden.includes(k) ? hidden.filter((x) => x !== k) : [...hidden, k];
    setHidden(v);
    try { localStorage.setItem(STORE, JSON.stringify(v)); } catch { /* yok say */ }
  };
  const byDay = useMemo(() => {
    const m = new Map<string, Olay[]>();
    for (const e of events) if (!hidden.includes(e.layer)) m.set(e.day, [...(m.get(e.day) ?? []), e]);
    return m;
  }, [events, hidden]);
  const counts = useMemo(() => { const c = new Map<Katman, number>(); for (const e of events) c.set(e.layer, (c.get(e.layer) ?? 0) + 1); return c; }, [events]);

  const href = (g: View, t: string) => `/takvim?g=${g}&t=${t}`;
  /** Gün seçimi adres satırına da yazılır: sayfa yenilenince ya da bir işlemden dönünce aynı gün açık kalır */
  const pick = (day: string) => {
    setSel(day);
    const u = new URL(window.location.href);
    u.searchParams.set("g", view); u.searchParams.set("t", day); u.searchParams.delete("ok"); u.searchParams.delete("hata");
    window.history.replaceState(null, "", u.pathname + u.search);
  };
  const move = (id: string, day: string) => {
    const fd = new FormData(); fd.set("id", id); fd.set("day", day);
    startMove(async () => { await moveReminder(fd); });
  };
  const dropProps = (day: string) => ({
    onDragOver: (e: React.DragEvent) => { if (e.dataTransfer.types.includes("text/x-hatirlatma")) { e.preventDefault(); setDrop(day); } },
    onDragLeave: () => setDrop((d) => (d === day ? null : d)),
    onDrop: (e: React.DragEvent) => { const id = e.dataTransfer.getData("text/x-hatirlatma"); setDrop(null); if (id) { e.preventDefault(); pick(day); move(id, day); } },
  });

  const y = Number(anchor.slice(0, 4)), mo = Number(anchor.slice(5, 7));
  const title = view === "ay" ? `${MONTHS[mo - 1]} ${y}` : view === "hafta" ? `${shortDay(days[0])} – ${shortDay(days[days.length - 1])} ${days[days.length - 1].slice(0, 4)}` : longDay(anchor);
  const years = Array.from({ length: 9 }, (_, i) => Number(today.slice(0, 4)) - 4 + i);
  if (!years.includes(y)) years.push(y);
  const goMonth = (yy: number, mm: number) => router.push(href(view, `${yy}-${String(mm).padStart(2, "0")}-01`));

  const chip = (e: Olay, full = false) => (
    <Link
      key={e.id} href={e.href} title={[e.title, e.detail].filter(Boolean).join(" · ")}
      className={`cal-ev c-${e.color}${e.done ? " done" : ""}${e.urgent ? " urgent" : ""}${full ? " full" : ""}`}
      draggable={!!e.reminderId}
      onDragStart={e.reminderId ? (ev) => { ev.dataTransfer.setData("text/x-hatirlatma", e.reminderId!); ev.dataTransfer.effectAllowed = "move"; } : undefined}
      onClick={(ev) => ev.stopPropagation()}
    >
      <span className="cal-dot" />{e.time ? <span className="cal-time">{e.time}</span> : null}<span className="cal-t">{e.title}</span>
      {full && e.detail ? <span className="cal-d">{e.detail}</span> : null}
    </Link>
  );

  const selList = byDay.get(sel) ?? [];
  const panel = (
    <section className="card cal-panel" aria-live="polite">
      <div className="cal-panel-head">
        <h2>{longDay(sel)}</h2>
        {view !== "gun" ? <Link className="btn sm" href={href("gun", sel)}>Gün görünümü</Link> : null}
      </div>
      {selList.length === 0 ? <p className="muted small">Bu günde kayıt yok.</p> : (
        <ul className="cal-list">
          {selList.map((e) => (
            <li key={e.id} className={`c-${e.color}${e.done ? " done" : ""}`}>
              <span className="cal-dot" />
              <div className="grow">
                <Link href={e.href}><b>{e.time ? `${e.time} · ` : ""}{e.title}</b></Link>
                <div className="small muted">{[layers.find((l) => l.key === e.layer)?.label, e.detail, e.done ? "tamamlandı" : ""].filter(Boolean).join(" · ")}</div>
                {e.reminderId ? (
                  <div className="cal-actions">
                    <KeepForm action={finishReminder}><input type="hidden" name="id" value={e.reminderId} /><Submit className="sm primary">Tamamlandı</Submit></KeepForm>
                    <KeepForm action={moveReminder} className="cal-move">
                      <input type="hidden" name="id" value={e.reminderId} />
                      <input type="date" name="day" defaultValue={e.day} aria-label="Yeni gün" required />
                      <Submit className="sm">Taşı</Submit>
                    </KeepForm>
                  </div>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
      {canRemind ? <AddForm day={sel} people={people} meId={meId} /> : null}
    </section>
  );

  return (
    <div className={`cal cal-${view}`}>
      <div className="cal-bar">
        <div className="cal-nav">
          <Link className="btn sm" href={href(view, prev)} aria-label="Önceki">‹</Link>
          <Link className="btn sm" href={href(view, today)}>Bugün</Link>
          <Link className="btn sm" href={href(view, next)} aria-label="Sonraki">›</Link>
          <b className="cal-title">{title}</b>
        </div>
        <div className="cal-pick">
          <select aria-label="Ay" value={mo} onChange={(e) => goMonth(y, Number(e.target.value))}>{MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}</select>
          <select aria-label="Yıl" value={y} onChange={(e) => goMonth(Number(e.target.value), mo)}>{years.sort().map((x) => <option key={x} value={x}>{x}</option>)}</select>
          <div className="seg" role="tablist">
            {([["ay", "Ay"], ["hafta", "Hafta"], ["gun", "Gün"]] as const).map(([g, l]) => <Link key={g} role="tab" aria-selected={view === g} className={view === g ? "on" : ""} href={href(g, sel)}>{l}</Link>)}
          </div>
        </div>
      </div>
      <div className="cal-layers">
        {layers.map((l) => (
          <button key={l.key} type="button" className={`cal-layer c-${l.color}${hidden.includes(l.key) ? " off" : ""}`} aria-pressed={!hidden.includes(l.key)} onClick={() => toggle(l.key)}>
            <span className="cal-dot" />{l.key === "cek" ? <span className="cal-dot c2" /> : null}{l.label}<span className="count">{counts.get(l.key) ?? 0}</span>
          </button>
        ))}
        {moving ? <span className="small muted">Taşınıyor…</span> : null}
      </div>

      <div className="cal-body">
        {view === "ay" ? (
          <div className="cal-month">
            {DAYS.map((d) => <div key={d} className="cal-wd">{d}</div>)}
            {days.map((day) => {
              const list = byDay.get(day) ?? [];
              const out = day.slice(0, 7) !== anchor.slice(0, 7);
              return (
                <div key={day} role="button" tabIndex={0} aria-label={`${longDay(day)}, ${list.length} kayıt`}
                  className={`cal-cell${out ? " out" : ""}${day === today ? " today" : ""}${day === sel ? " sel" : ""}${drop === day ? " drop" : ""}`}
                  onClick={() => pick(day)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(day); } }}
                  {...dropProps(day)}>
                  <div className="cal-num"><span>{Number(day.slice(8))}</span>{list.length ? <span className="cal-n">{list.length}</span> : null}</div>
                  <div className="cal-evs">{list.slice(0, 3).map((e) => chip(e))}{list.length > 3 ? <span className="cal-more">+{list.length - 3} daha</span> : null}</div>
                  <div className="cal-dots">{list.slice(0, 5).map((e) => <span key={e.id} className={`cal-dot c-${e.color}`} />)}</div>
                </div>
              );
            })}
          </div>
        ) : view === "hafta" ? (
          <div className="cal-week">
            {days.map((day) => {
              const list = byDay.get(day) ?? [];
              return (
                <div key={day} className={`cal-col${day === today ? " today" : ""}${day === sel ? " sel" : ""}${drop === day ? " drop" : ""}`} onClick={() => pick(day)} {...dropProps(day)}>
                  <div className="cal-col-head"><b>{DAYS[wd(day)]}</b> {shortDay(day)}{list.length ? <span className="cal-n">{list.length}</span> : null}</div>
                  {list.length ? list.map((e) => chip(e, true)) : <span className="small muted">Kayıt yok</span>}
                </div>
              );
            })}
          </div>
        ) : null}
        {panel}
      </div>
      {canRemind ? <p className="small muted noprint">Açık hatırlatmaları başka bir güne sürükleyerek taşıyabilirsiniz (telefonda gün listesindeki &quot;Taşı&quot; ile).</p> : null}
    </div>
  );
}

/** [MÜŞTERİ REVİZE 2026-12-22] Görev ve hatırlatma takvimden eklenir: seçili güne biri seçilip eklenir */
function AddForm({ day, people, meId }: { day: string; people: { id: string; name: string }[]; meId: string }) {
  const [kind, setKind] = useState<"hatirlatma" | "gorev">("hatirlatma");
  const [time, setTime] = useState("09:00");
  const gorev = kind === "gorev";
  return (
    <details className="cal-add">
      <summary><b>Bu güne ekle</b></summary>
      <div className="seg" role="radiogroup" aria-label="Ne eklenecek" style={{ margin: "8px 0", display: "flex" }}>
        <button type="button" role="radio" aria-checked={!gorev} className={!gorev ? "on" : ""} onClick={() => setKind("hatirlatma")}>Hatırlatma</button>
        <button type="button" role="radio" aria-checked={gorev} className={gorev ? "on" : ""} onClick={() => setKind("gorev")}>Görev</button>
      </div>
      <KeepForm key={kind} action={gorev ? createTask : createReminder} className="inline" style={{ flexWrap: "wrap" }}>
        <input type="hidden" name={gorev ? "dueAt" : "remindAt"} value={`${day}T${time}`} />
        <label className="f">{gorev ? "Ne yapılacak" : "Neyi hatırlatalım"}<input name="title" required maxLength={200} placeholder={gorev ? "Müşteriyi tekrar ara" : "Tahsilat için ara"} /></label>
        <label className="f">Saat<input type="time" value={time} required onChange={(e) => setTime(e.target.value || "09:00")} /></label>
        {gorev && people.length > 1 ? (
          <label className="f">Kime
            <select name="assignedToId" defaultValue={meId}>{people.map((x) => <option key={x.id} value={x.id}>{x.id === meId ? `${x.name} (ben)` : x.name}</option>)}</select>
          </label>
        ) : null}
        <label className="f">Not<input name="note" maxLength={500} /></label>
        <Submit className="primary">{gorev ? "Görevi ekle" : "Hatırlatmayı ekle"}</Submit>
      </KeepForm>
    </details>
  );
}
