// [MÜŞTERİ 2026-12-25] Örnek verideki saati olmayan servislere saat verir (yalnız demo).
// - Planlanan tarihi olup saati (appointmentAt) boş olan servislere, mesai saatlerinden çeşitli saatler verilir.
// - Aynı personelin (ya da atanmamış işlerin) aynı gün aynı saatte iki işi olmaz; var olan saatler korunur.
// - Planlanan tarih ve başka hiçbir alan değişmez.
// Demo kurulumunda (prisma/demo-veri.ts) kendiliğinden çalışır. Veri olan bir demoda elle:
//   npm run -s demo:servis-saati -- --onayla
// Kurulumda ya da güncellemede kendiliğinden ÇALIŞMAZ (gerçek veritabanına uydurma saat yazılmasın).
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PrismaClient } from "@prisma/client";

const SLOTS = ["09:00", "10:30", "13:00", "14:30", "16:00", "11:30", "15:30", "09:30", "17:00", "12:00"];
const day = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "Europe/Istanbul" });
const hour = (d: Date) => d.toLocaleTimeString("tr-TR", { hour: "2-digit", timeZone: "Europe/Istanbul", hour12: false });

export async function fillServiceTimes(db: PrismaClient): Promise<number> {
  const rows = await db.workOrder.findMany({ where: { scheduledAt: { not: null } }, orderBy: [{ scheduledAt: "asc" }, { orderNo: "asc" }], select: { id: true, technicianId: true, scheduledAt: true, appointmentAt: true } });
  const used = new Map<string, Set<string>>(); // personel|gün → dolu saatler (saat başı)
  const key = (tech: string | null, d: string) => `${tech ?? "-"}|${d}`;
  for (const r of rows) if (r.appointmentAt) {
    const k = key(r.technicianId, day(r.appointmentAt));
    if (!used.has(k)) used.set(k, new Set());
    used.get(k)!.add(hour(r.appointmentAt));
  }
  let n = 0, turn = 0;
  for (const r of rows) {
    if (r.appointmentAt) continue;
    const d = day(r.scheduledAt!);
    const k = key(r.technicianId, d);
    if (!used.has(k)) used.set(k, new Set());
    const busy = used.get(k)!;
    let slot: string | undefined;
    for (let i = 0; i < SLOTS.length && !slot; i++) { const s = SLOTS[(turn + i) % SLOTS.length]; if (!busy.has(s.slice(0, 2))) slot = s; }
    turn++;
    if (!slot) continue; // günün bütün saatleri dolu: dokunma
    busy.add(slot.slice(0, 2));
    await db.workOrder.update({ where: { id: r.id }, data: { appointmentAt: new Date(`${d}T${slot}:00+03:00`) } });
    n++;
  }
  return n;
}

// Elle çalıştırma (veri olan demo için). Yalnız demonun kendi veritabanına bağlanır (.demo/ayarlar.json, sonka_demo);
// .env'deki DATABASE_URL'e (gerçek veritabanı) hiç bakmaz. Demo açıkken çalıştırılır.
if (process.argv[1] && /servis-saati\.ts$/.test(process.argv[1])) {
  if (!process.argv.includes("--onayla")) {
    console.error("Bu komut demodaki, planlanan tarihi olup saati boş servislere ÖRNEK saat yazar; gerçek veritabanına dokunmaz.\nÇalıştırmak için (demo açıkken, sonka-uygulama klasöründe): npm run -s demo:servis-saati -- --onayla");
    process.exit(1);
  }
  const f = join(process.cwd(), ".demo", "ayarlar.json");
  if (!existsSync(f)) { console.error("Demo bulunamadı (.demo/ayarlar.json yok). Komut sonka-uygulama klasöründe, demo kurulmuşken çalıştırılır."); process.exit(1); }
  const ayar = JSON.parse(readFileSync(f, "utf8")) as { dbSifre?: string; mariaPort?: number };
  if (!ayar.dbSifre || !ayar.mariaPort) { console.error("Demo ayarları eksik; demoyu bir kez açın."); process.exit(1); }
  const db = new PrismaClient({ datasources: { db: { url: `mysql://sonka:${encodeURIComponent(ayar.dbSifre)}@127.0.0.1:${ayar.mariaPort}/sonka_demo` } } });
  fillServiceTimes(db).then(async (n) => { console.log(`Saat verilen servis: ${n}`); await db.$disconnect(); }).catch(async (e) => { console.error(e); await db.$disconnect(); process.exit(1); });
}
