// İnternetsiz çalışma: tarayıcı tarafı (yalnız istemci bileşenlerinden kullanın).
// Okuma verisi ve işlem sırası IndexedDB'de ("sonka-cevrimdisi"). Sunucu tarafı: lib/offline.ts, app/api/cevrimdisi.
import type { OfflineSnapshot } from "./offlineData";

export type Snapshot = OfflineSnapshot;
export type QState = "pending" | "failed" | "waiting";
export type QItem = {
  clientId: string; userId: string; kind: string; label: string; summary: string; createdAt: string;
  state: QState; error?: string; fields: Record<string, string>;
  /** Normal ekrandaki formdan gönderildi: sonucu o formda gösterilir, "Gönderilenler" listesine yazılmaz */
  live?: boolean;
  /** Fotoğraflar (iş bitirme); IndexedDB'de dosya olarak durur */
  files?: Blob[];
};
export type SentItem = { clientId: string; kind: string; label: string; summary: string; at: string; path?: string; entityId?: string };

export const KIND_LABEL: Record<string, string> = {
  customer: "Yeni müşteri", customerNote: "Müşteri notu", workOrder: "Servis aç", sale: "Satış",
  cariTahsilat: "Tahsilat", woCollect: "Servis tahsilatı", stock: "Stok hareketi", task: "Görev",
  woFinish: "Servis bitirme", taskDone: "Görev tamamlama", taskCall: "Görev görüşmesi", woPhoto: "Servis fotoğrafı", woDone: "Servis bitirme",
};

const DB = "sonka-cevrimdisi", Q = "kuyruk", D = "veri";
const SENT_KEY = "sonka.cevrimdisi.gonderilen";
export const CHANGED = "sonka-cevrimdisi";

let dbp: Promise<IDBDatabase> | null = null;
function idb(): Promise<IDBDatabase> {
  if (!dbp) dbp = new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => { r.result.createObjectStore(Q, { keyPath: "clientId" }); r.result.createObjectStore(D); };
    r.onsuccess = () => res(r.result);
    r.onerror = () => { dbp = null; rej(r.error); };
  });
  return dbp;
}
function tx<T>(store: string, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest | void): Promise<T> {
  return idb().then((d) => new Promise<T>((res, rej) => {
    const t = d.transaction(store, mode);
    const r = fn(t.objectStore(store));
    t.oncomplete = () => res((r ? r.result : undefined) as T);
    t.onerror = () => rej(t.error);
  }));
}
const changed = () => { try { window.dispatchEvent(new Event(CHANGED)); } catch { /* */ } };

export const newClientId = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`).replace(/[^A-Za-z0-9_-]/g, "");

export async function getSnapshot(): Promise<Snapshot | null> { return (await tx<Snapshot | undefined>(D, "readonly", (s) => s.get("snap"))) ?? null; }
export async function putSnapshot(v: Snapshot) { await tx(D, "readwrite", (s) => s.put(v, "snap")); changed(); }

export async function qAll(): Promise<QItem[]> {
  return ((await tx<QItem[]>(Q, "readonly", (s) => s.getAll())) ?? []).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}
export async function qPut(it: QItem) { await tx(Q, "readwrite", (s) => s.put(it)); changed(); }
export async function qDel(clientId: string) { await tx(Q, "readwrite", (s) => s.delete(clientId)); changed(); }

export function sentList(): SentItem[] { try { return JSON.parse(localStorage.getItem(SENT_KEY) || "[]"); } catch { return []; } }
function addSent(s: SentItem) { try { localStorage.setItem(SENT_KEY, JSON.stringify([s, ...sentList()].slice(0, 30))); } catch { /* dolu */ } }

/** İşlemi telefona kaydeder; internet varsa hemen gönderir. */
export async function enqueue(userId: string, kind: string, summary: string, fields: Record<string, string>, clientId?: string, files?: Blob[], live?: boolean) {
  const it: QItem = { clientId: clientId ?? newClientId(), userId, kind, label: KIND_LABEL[kind] ?? kind, summary, createdAt: new Date().toISOString(), state: "pending", fields, ...(files?.length ? { files } : {}), ...(live ? { live } : {}) };
  if (clientId) { const old = (await qAll()).find((x) => x.clientId === clientId); if (old) it.createdAt = old.createdAt; }
  await qPut(it);
  if (navigator.onLine && !live) flush(userId);
  return it;
}

let flushing = false;
export type SendResult = { status?: string; message?: string; path?: string; entityId?: string };
export type FlushNote = { sent: number; failed: number; auth?: boolean; results: Record<string, SendResult> };

/** Sıradakileri eklenme sırasıyla gönderir. Telefonda açılan müşteriye bağlı işlem, müşteri gönderilene kadar bekler. */
export async function flush(userId: string): Promise<FlushNote> {
  const note: FlushNote = { sent: 0, failed: 0, results: {} };
  if (flushing || !navigator.onLine || !userId) return note;
  flushing = true;
  try {
    await migrateOldQueue(userId);
    const items = await qAll();
    const open = new Set(items.map((i) => i.clientId));
    for (const it of items) {
      if (it.userId !== userId || it.state === "failed") continue;
      const dep = Object.values(it.fields).find((v) => v.startsWith("tmp:") && open.has(v.slice(4)));
      if (dep) { if (it.state !== "waiting") await qPut({ ...it, state: "waiting", error: "Bağlı müşteri kaydı gönderilince gönderilecek" }); continue; }
      let r: Response;
      try {
        const op = JSON.stringify({ clientId: it.clientId, kind: it.kind, fields: it.fields, doneAt: it.createdAt });
        if (it.files?.length) {
          const fd = new FormData();
          fd.append("op", op);
          it.files.forEach((b, i) => fd.append("file", b, `foto-${i + 1}.jpg`));
          r = await fetch("/api/cevrimdisi/gonder", { method: "POST", body: fd, cache: "no-store" });
        } else r = await fetch("/api/cevrimdisi/gonder", { method: "POST", headers: { "content-type": "application/json" }, body: op, cache: "no-store" });
      } catch { break; } // bağlantı yine koptu
      const body = (await r.json().catch(() => ({}))) as SendResult;
      note.results[it.clientId] = body;
      if (body.status === "done") {
        await qDel(it.clientId);
        open.delete(it.clientId);
        await patchSnapshot(it).catch(() => {});
        if (!it.live) addSent({ clientId: it.clientId, kind: it.kind, label: it.label, summary: it.summary, at: new Date().toISOString(), path: body.path, entityId: body.entityId });
        note.sent++;
      } else if (body.status === "failed") {
        await qPut({ ...it, state: "failed", error: body.message || `Sunucu ${r.status} döndü` });
        note.failed++;
      } else if (body.status === "auth") { note.auth = true; break; }
      else if (body.status === "wait") { await qPut({ ...it, state: "waiting", error: body.message }); }
      else if (r.status >= 500 || body.status === "busy" || body.status === "retry") break; // sonra yine denenir
    }
  } finally {
    flushing = false;
    changed();
  }
  return note;
}

/**
 * Normal ekrandaki formun kaydı: önce sıradaki eski işlemler, sonra bu kayıt gönderilir (aynı kimlikle; internet
 * yarıda koparsa sunucu ikinci kez kaydetmez). Sonuç yoksa (internet yok, sunucuya ulaşılamadı) kayıt sırada kalır.
 */
/**
 * Gönderilen işlemi telefondaki verilere hemen işler (bir sonraki tazelemeyi beklemeden): tamamlanan görev,
 * bitirilen iş listeden düşer; tahsilat kalan alacaktan düşer. İnternet hemen yine koparsa aynı iş ikinci kez
 * yapılmasın diye.
 */
async function patchSnapshot(it: QItem) {
  const s = await getSnapshot();
  if (!s || s.user.id !== it.userId) return;
  const f = it.fields;
  const r2 = (x: number) => Math.round(x * 100) / 100;
  let ch = false;
  if (it.kind === "taskDone" || (it.kind === "taskCall" && f.do === "finish")) {
    const rest = s.tasks.filter((t) => t.id !== f.id);
    ch = rest.length !== s.tasks.length;
    s.tasks = rest;
  } else if (it.kind === "woFinish" || it.kind === "woDone") {
    const rest = s.jobs.filter((j) => j.id !== f.id);
    ch = rest.length !== s.jobs.length;
    s.jobs = rest;
  } else if (it.kind === "woCollect") {
    const c = s.collect.find((x) => x.id === f.id);
    if (c) { c.rem = r2(c.rem - (Number(f.amount) || 0)); s.collect = s.collect.filter((x) => x.rem > 0.009); ch = true; }
  } else if (it.kind === "woPhoto") {
    const j = s.jobs.find((x) => x.id === f.workOrderId);
    if (j) { j.photos += it.files?.length ?? 0; ch = true; }
  }
  if (ch) await putSnapshot(s);
}

export async function sendLive(userId: string, clientId: string): Promise<SendResult | null> {
  for (let i = 0; flushing && i < 150; i++) await new Promise((r) => setTimeout(r, 200));
  if (!navigator.onLine) return null;
  const note = await flush(userId);
  return note.results[clientId] ?? null;
}

/**
 * Eski "Saha" ekranının telefondaki iş bitirme sırası (IndexedDB "saha") yeni sıraya taşınır; kaybolmasın diye.
 * Saha ekranı kaldırıldı (2026-12-17); bu taşıma bir kez çalışır, eski veritabanı silinir.
 */
async function migrateOldQueue(userId: string) {
  type Old = { qid: string; jobId: string; orderNo: number; customer: string; createdAt: string; fields: Record<string, string>; photos: Blob[] };
  try {
    if (localStorage.getItem("sonka.saha.tasindi") === "1") return;
    const old = await new Promise<Old[] | null>((res) => {
      const r = indexedDB.open("saha");
      r.onupgradeneeded = () => { r.transaction?.abort(); res(null); };
      r.onerror = () => res(null);
      r.onsuccess = () => {
        const d = r.result;
        if (!d.objectStoreNames.contains("kuyruk")) { d.close(); return res([]); }
        const q = d.transaction("kuyruk").objectStore("kuyruk").getAll();
        q.onsuccess = () => { res(q.result as Old[]); d.close(); };
        q.onerror = () => { res(null); d.close(); };
      };
    });
    if (old === null) { localStorage.setItem("sonka.saha.tasindi", "1"); return; }
    for (const o of old) {
      await qPut({ clientId: newClientId(), userId, kind: "woFinish", label: KIND_LABEL.woFinish, summary: `#${o.orderNo} ${o.customer}`, createdAt: o.createdAt, state: "pending", fields: o.fields, files: o.photos?.length ? o.photos : undefined });
    }
    await new Promise<void>((res) => { const r = indexedDB.deleteDatabase("saha"); r.onsuccess = r.onerror = r.onblocked = () => res(); });
    localStorage.setItem("sonka.saha.tasindi", "1");
  } catch { /* bir sonraki gönderimde yine denenir */ }
}

/** Okuma verisini sunucudan alır ve telefona yazar. */
export async function refreshSnapshot(): Promise<Snapshot | null> {
  try {
    const r = await fetch("/api/cevrimdisi/veri", { cache: "no-store" });
    if (!r.ok) return null;
    const s = (await r.json()) as Snapshot;
    await putSnapshot(s);
    return s;
  } catch { return null; }
}

/** Çıkışta: okuma verisi, gönderilenler listesi, saha listesi ve sayfa önbelleği silinir. Sıradaki işlemler de silinir. */
export async function clearOfflineData() {
  try { await tx(D, "readwrite", (s) => s.clear()); } catch { /* */ }
  try { await tx(Q, "readwrite", (s) => s.clear()); } catch { /* */ }
  try { for (const k of [SENT_KEY, "saha.liste.v1", "saha.basla.v1"]) localStorage.removeItem(k); } catch { /* */ }
  try { await new Promise<void>((res) => { const r = indexedDB.deleteDatabase("saha"); r.onsuccess = r.onerror = r.onblocked = () => res(); }); } catch { /* */ }
  try { if ("caches" in window) for (const k of await caches.keys()) await caches.delete(k); } catch { /* */ }
}

/** Çıkıştan önce: telefonda gönderilmemiş kaç işlem var (sıra + taşınmamış eski saha kuyruğu). */
export async function unsentCount(): Promise<number> {
  let c = 0;
  try { c += (await qAll()).length; } catch { /* */ }
  try {
    c += await new Promise<number>((res) => {
      const r = indexedDB.open("saha");
      r.onsuccess = () => { const d = r.result; if (!d.objectStoreNames.contains("kuyruk")) { d.close(); return res(0); } const q = d.transaction("kuyruk").objectStore("kuyruk").count(); q.onsuccess = () => { res(q.result); d.close(); }; q.onerror = () => { res(0); d.close(); }; };
      r.onerror = () => res(0);
      r.onupgradeneeded = () => { r.transaction?.abort(); res(0); };
    });
  } catch { /* */ }
  return c;
}
