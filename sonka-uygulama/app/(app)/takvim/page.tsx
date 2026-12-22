import { requirePerm, can } from "@/lib/auth";
import { dayStart, isoDate } from "@/lib/format";
import { KATMANLAR, katmanlar, takvimOlaylari } from "@/lib/takvim";
import { PageHead } from "@/components/ui";
import { sellers } from "@/lib/wo";
import { Calendar, type View } from "./calendar";

// [MÜŞTERİ REVİZE 2026-12-18] Takvim: ay, hafta ve gün görünümü. Kayıtlar lib/takvim.ts'te yetkiye göre toplanır.
const PERMS = ["workorders.viewAll", "workorders.own", "maintenance.manage", "cari.view", "ceksenet.view", "ceksenet.manage", "finance.allCash", "tasks.own", "tasks.all"];

const DAY = 86400000;
/** yyyy-mm-dd üzerinde gün ekle (takvim günü; saat dilimi önemsiz) */
function add(iso: string, n: number) { const [y, m, d] = iso.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d) + n * DAY).toISOString().slice(0, 10); }
/** Pazartesi = 0 */
function wd(iso: string) { const [y, m, d] = iso.split("-").map(Number); return (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7; }
function monthAdd(iso: string, n: number) { const [y, m] = iso.split("-").map(Number); const t = new Date(Date.UTC(y, m - 1 + n, 1)); return t.toISOString().slice(0, 10); }

export default async function Takvim({ searchParams }: { searchParams: Promise<{ g?: string; t?: string }> }) {
  const u = await requirePerm(...PERMS);
  const sp = await searchParams;
  const view: View = sp.g === "hafta" || sp.g === "gun" ? sp.g : "ay";
  const today = isoDate(new Date());
  const t = /^\d{4}-\d{2}-\d{2}$/.test(sp.t ?? "") && !Number.isNaN(Date.parse(sp.t!)) && new Date(`${sp.t}T00:00:00Z`).toISOString().slice(0, 10) === sp.t ? sp.t! : today;

  let first: string, last: string, prev: string, next: string; // gösterilen günler [first, last]
  if (view === "ay") {
    const m1 = `${t.slice(0, 7)}-01`;
    const mEnd = add(monthAdd(m1, 1), -1);
    first = add(m1, -wd(m1));
    last = add(mEnd, 6 - wd(mEnd));
    prev = monthAdd(m1, -1); next = monthAdd(m1, 1);
  } else if (view === "hafta") {
    first = add(t, -wd(t)); last = add(first, 6);
    prev = add(t, -7); next = add(t, 7);
  } else {
    first = last = t;
    prev = add(t, -1); next = add(t, 1);
  }
  const days: string[] = [];
  for (let x = first; x <= last; x = add(x, 1)) days.push(x);
  const events = await takvimOlaylari(u, dayStart(first), dayStart(add(last, 1)));
  const mine = new Set(katmanlar(u));
  const canTask = can(u, "tasks.own", "tasks.all");
  // Görev kime verilebilir: kendine; herkesin görevini yöneten satış temsilcilerine de (Görevler sayfasıyla aynı)
  const people = canTask ? (can(u, "tasks.all") ? await sellers([u.id]) : [{ id: u.id, name: u.name }]) : [];
  return (
    <>
      <PageHead title="Takvim" sub="Servis randevuları, bakım günleri, alacak ve borç vadeleri, çek / senetler, kart son ödemeleri, görevler ve hatırlatmalar. Bir güne tıklayınca o günün kayıtları açılır." />
      <Calendar
        view={view} anchor={t} today={today} days={days} prev={prev} next={next}
        events={events} layers={KATMANLAR.filter((k) => mine.has(k.key))}
        canRemind={canTask} people={people} meId={u.id}
      />
    </>
  );
}
