"use client";
// İnternetsiz çalışma: normal ekranların telefondaki karşılığı. İnternet yokken servis çalışanı (public/sw.js)
// açılmak istenen her sayfa için bu ekranı aynı adresle açar; burada adrese göre (ör. /is-emirleri/123) ilgili
// görünüm telefondaki son verilerle gösterilir. Okuma verisi lib/offline-store.ts'den, kayıtlar sıraya alınır ve
// internet gelince /api/cevrimdisi/gonder ile ekrandaki formların kullandığı sunucu işlemine gider (lib/offline.ts).
// İnternetliyken yalnız /cevrimdisi (bekleyen işlemler) bu ekranla açılır; diğer adresler normal sayfadır.
// Yeni tür eklerken: lib/offline.ts OFFLINE_KINDS + burada form + lib/offline-store.ts KIND_LABEL.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CHANGED, enqueue, flush, getSnapshot, qAll, qDel, qPut, refreshSnapshot, sentList, type QItem, type SentItem, type Snapshot } from "@/lib/offline-store";
import { SignaturePad } from "@/components/signature-pad";

type Cust = Snapshot["customers"][number] & { pending?: boolean };
type Job = Snapshot["jobs"][number];
type Fields = Record<string, string>;
type SaveFn = (kind: string, summary: string, fields: Fields, files?: Blob[]) => Promise<void>;

const tl = (v: number) => "₺" + v.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const when = (iso: string) => new Date(iso).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
const hm = (iso: string) => new Date(iso).toLocaleTimeString("tr-TR", { timeZone: "Europe/Istanbul", hour: "2-digit", minute: "2-digit" });
const day = (iso: string) => new Date(iso).toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" });
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Europe/Istanbul" });
const num = (v: string | undefined) => { const x = Number(String(v ?? "").replace(",", ".")); return Number.isFinite(x) ? x : 0; };
const r2 = (v: number) => Math.round(v * 100) / 100;
const digits = (s: string | null | undefined) => (s ?? "").replace(/\D/g, "").replace(/^(90|0)/, "");
const fold = (s: string) => s.toLocaleLowerCase("tr").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ı/g, "i");
const PRIO: Record<string, string> = { ACIL: "Acil" };
const STATUS: Record<string, string> = { CENTER: "Atanmamış", ASSIGNED: "Atandı", POSTPONED: "Ertelendi" };
const START_KEY = "saha.basla.v1"; // "İşe başladım" anı (internetsizken telefonda tutulur, servisi bitirince gönderilir)
const navUrl = (j: Job) => (j.lat && j.lng ? `https://www.google.com/maps/dir/?api=1&destination=${j.lat},${j.lng}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(j.address)}`);

// ───────────────────────── Adres → görünüm ─────────────────────────

type View =
  | { k: "queue" } | { k: "home" } | { k: "jobs" } | { k: "job"; id: string } | { k: "woNew" }
  | { k: "customers" } | { k: "customer"; id: string; tab?: string } | { k: "custNew" }
  | { k: "tasks" } | { k: "stock" } | { k: "sale" } | { k: "collect" } | { k: "net" };

const ID = "([A-Za-z0-9_-]{8,})";
function route(path: string, ekran: string | null): View {
  const p = path.replace(/\/+$/, "") || "/";
  if (p === "/cevrimdisi") return ekran === "tahsilat" ? { k: "collect" } : { k: "queue" };
  if (p === "/" || p === "/saha") return { k: "home" }; // /saha: kaldırılan eski saha ekranının adresi
  if (p === "/is-emirleri/yeni") return { k: "woNew" };
  if (/^\/is-emirleri(\/(tum|atanan|merkez|ertelenen|geciken|yapilan|tamamlanan|iptal|atolye|harita|takvim))?$/.test(p)) return { k: "jobs" };
  let m = p.match(new RegExp(`^/is-emirleri/${ID}(/.*)?$`));
  if (m) return { k: "job", id: m[1] };
  if (p === "/musteriler/yeni") return { k: "custNew" };
  if (p === "/musteriler" || p === "/musteriler/sorgula") return { k: "customers" };
  m = p.match(new RegExp(`^/musteriler/${ID}(/cari)?(/.*)?$`));
  if (m) return { k: "customer", id: m[1], tab: m[2] ? "tahsilat" : undefined };
  if (p.startsWith("/gorevler")) return { k: "tasks" };
  if (p === "/stok" || p === "/stok/hareketler" || p === "/urunler") return { k: "stock" };
  if (p === "/satis" || p === "/satis/yeni") return { k: "sale" };
  return { k: "net" };
}
const TITLE: Record<View["k"], string> = {
  queue: "Bekleyen işlemler", home: "Ana sayfa", jobs: "Servisler", job: "Servis", woNew: "Servis aç", customers: "Müşteriler", customer: "Müşteri",
  custNew: "Yeni müşteri", tasks: "Görevler", stock: "Stok", sale: "Yeni satış", collect: "Tahsilat", net: "Bu ekran internet ister",
};

function Head({ title, sub, children }: { title: string; sub?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="page-head">
      <div className="grow"><h1>{title}</h1>{sub ? <div className="muted">{sub}</div> : null}</div>
      {children ? <div className="actions">{children}</div> : null}
    </div>
  );
}

export function OfflineApp({ ssr, userId, userName, impersonating, iller }: { ssr: string; userId: string; userName: string; impersonating: boolean; iller: readonly string[] }) {
  const [view, setView] = useState<View | null>(null);
  const [snap, setSnap] = useState<Snapshot | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [queue, setQueue] = useState<QItem[]>([]);
  const [sent, setSent] = useState<SentItem[]>([]);
  const [online, setOnline] = useState(true);
  const [edit, setEdit] = useState<QItem | null>(null);
  const [toast, setToast] = useState<{ ok: boolean; m: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const say = (m: string, ok = true) => { setToast({ ok, m }); setTimeout(() => setToast(null), 5000); };
  const reload = useCallback(async () => {
    try { setQueue((await qAll()).filter((q) => q.userId === userId)); } catch { /* */ }
    setSent(sentList());
    try { const s = await getSnapshot(); setSnap(s && s.user.id === userId && s.v === 2 ? s : null); } catch { /* */ }
    setLoaded(true);
  }, [userId]);

  useEffect(() => {
    // Adres sunucuda bilinmez (sayfa telefondan açılır): görünüm tarayıcıda seçilir
    const v = route(location.pathname, new URLSearchParams(location.search).get("ekran"));
    setView(v);
    reload();
    setOnline(navigator.onLine);
    // İnternet gelince: önce bekleyenler gönderilir ve telefondaki veriler tazelenir, sonra normal sayfa açılır
    // (bekleyenler ekranı hariç). Tazeleme olmazsa (sahte "online", sunucuya ulaşılamıyor) sayfa yenilenmez.
    let going = false;
    const a = async () => {
      setOnline(navigator.onLine);
      if (going || !navigator.onLine) return;
      going = true;
      try {
        await flush(userId).catch(() => null);
        const s = await refreshSnapshot().catch(() => null);
        if (s && navigator.onLine && location.pathname.replace(/\/+$/, "") !== "/cevrimdisi") location.reload();
        else reload();
      } finally { going = false; }
    };
    const b = () => setOnline(false);
    window.addEventListener("online", a); window.addEventListener("offline", b); window.addEventListener(CHANGED, reload);
    return () => { window.removeEventListener("online", a); window.removeEventListener("offline", b); window.removeEventListener(CHANGED, reload); };
  }, [reload, userId]);

  // Telefonda açılan (henüz gönderilmemiş) ve az önce gönderilen müşteriler de görünür
  const customers: Cust[] = useMemo(() => {
    const base = snap?.customers ?? [];
    const known = new Set(base.map((c) => c.id));
    const extra: Cust[] = [];
    for (const q of queue) if (q.kind === "customer") extra.push({ id: `tmp:${q.clientId}`, name: q.fields.name, phone: digits(q.fields.phone) || null, phone2: null, no: null, addresses: [], devices: [], pending: true });
    for (const s of sent) if (s.kind === "customer" && s.entityId && !known.has(s.entityId)) extra.push({ id: s.entityId, name: s.summary, phone: null, phone2: null, no: null, addresses: [], devices: [] });
    return [...extra, ...base];
  }, [snap, queue, sent]);

  // Çift dokunuşta aynı işlem iki kez sıraya girmesin
  const saving = useRef(false);
  const save: SaveFn = async (kind, summary, fields, files) => {
    if (saving.current) return;
    saving.current = true;
    try { await enqueue(userId, kind, summary, fields, edit?.clientId, files ?? (edit?.kind === kind ? edit.files : undefined)); } finally { saving.current = false; }
    setEdit(null);
    say(navigator.onLine ? "Kaydedildi, gönderiliyor…" : "Telefona kaydedildi; internet gelince gönderilecek");
    reload();
  };

  async function syncNow() {
    setBusy(true);
    try {
      const r = await flush(userId);
      if (r.auth) say("Oturum kapanmış. Kayıtlar telefonda duruyor; giriş yapınca gönderilir.", false);
      const s = await refreshSnapshot();
      if (!s) say("Veriler güncellenemedi; internet bağlantısını kontrol edin.", false);
      else if (!r.auth) say(`Veriler güncellendi${r.sent ? `, ${r.sent} işlem gönderildi` : ""}${r.failed ? `, ${r.failed} işlem gönderilemedi` : ""}`, !r.failed);
    } finally { setBusy(false); reload(); }
  }

  if (!view) return <div data-cevrimdisi="" data-ssr={ssr} />; // ilk çizim sunucudakiyle aynı kalsın
  const title = TITLE[view.k];
  if (impersonating) return <><Head title={title} /><div className="card">Başka kullanıcı olarak görüntülerken internetsiz işlem yapılmaz.</div></>;

  const isQueue = view.k === "queue";
  const sub = snap ? <>Telefondaki veriler: {when(snap.at)}{online ? "" : " · internet yok"}</> : null;
  const allow = snap?.allow;
  const queuedFinish = (id: string) => queue.find((q) => FINISH_KINDS.includes(q.kind) && q.fields.id === id);

  let body: React.ReactNode = null;
  if (!loaded) body = null;
  else if (!snap) body = (
    <div className="card empty">
      İnternetsiz çalışmak için verilerin (servisler, müşteriler, ürünler, stok) telefona bir kez kaydedilmesi gerekir.
      {online ? <div style={{ marginTop: 8 }}><button className="primary" onClick={syncNow} disabled={busy}>Verileri telefona kaydet</button></div> : " İnternet varken uygulamayı bir kez açın; veriler kendiliğinden kaydedilir."}
    </div>
  );
  else if (view.k === "net") body = <NeedsNet snap={snap} online={online} />;
  else if (view.k === "home") body = <HomeView snap={snap} queue={queue} />;
  else if (view.k === "jobs") body = <JobsView snap={snap} queuedFinish={queuedFinish} />;
  else if (view.k === "job") body = <JobView key={view.id} snap={snap} id={view.id} queued={queuedFinish(view.id)} photosQueued={queuedPhotos(queue, view.id)} customers={customers} save={save} />;
  else if (view.k === "woNew") body = allow?.workOrder ? <div className="card"><WorkOrderForm snap={snap} customers={customers} save={save} /></div> : <NoPerm />;
  else if (view.k === "customers") body = <CustomersView customers={customers} snap={snap} />;
  else if (view.k === "customer") body = <CustomerView key={view.id} id={view.id} tab={view.tab} snap={snap} customers={customers} queue={queue} save={save} />;
  else if (view.k === "custNew") body = allow?.customer ? <div className="card"><CustomerForm customers={customers} iller={iller} save={save} /></div> : <NoPerm />;
  else if (view.k === "tasks") body = <TasksView snap={snap} customers={customers} queue={queue} save={save} />;
  else if (view.k === "stock") body = <StockView snap={snap} save={save} />;
  else if (view.k === "sale") body = allow?.sale ? <div className="card"><SaleForm snap={snap} customers={customers} save={save} /></div> : <NoPerm />;
  else if (view.k === "collect") body = allow?.cariTahsilat || allow?.woCollect ? <div className="card"><CollectForms snap={snap} customers={customers} edit={null} queued={queue.filter((q) => q.kind === "woCollect").map((q) => q.fields.id)} save={save} /></div> : <NoPerm />;

  const pend = queue.filter((q) => q.state !== "failed"), failed = queue.filter((q) => q.state === "failed");
  return (
    <div className="saha" data-cevrimdisi="" data-ssr={ssr}>
      <Head title={title} sub={isQueue ? "İnternet yokken yaptığınız işlemler telefonda durur; internet gelince sırayla kaydedilir." : sub}>
        {isQueue ? <button className="sm" onClick={syncNow} disabled={!online || busy}>{busy ? "Güncelleniyor…" : "Verileri güncelle ve gönder"}</button> : null}
        {!isQueue && online && !loaded ? null : !isQueue && online ? <button className="sm" onClick={() => location.reload()}>Sayfayı yeniden aç</button> : null}
      </Head>
      {toast ? <div className={`flash ${toast.ok ? "ok" : "err"}`} role="status">{toast.m}</div> : null}
      {!isQueue && online && loaded ? <div className="flash err small">Sunucuya ulaşılamadı; telefondaki son verilerle açıldı. İnternet düzelince &quot;Sayfayı yeniden aç&quot;a basın.</div> : null}

      {isQueue ? (
        <>
          {snap ? <p className="small muted">Telefondaki veriler: {when(snap.at)} · {pend.length} işlem sırada{failed.length ? `, ${failed.length} gönderilemedi` : ""}</p> : null}
          {queue.length ? (
            <div className="card">
              {queue.map((q) => (
                <div key={q.clientId}>
                  <div className="cd-q">
                    <div>
                      <b>{q.label}</b> · {q.summary} <span className="small muted">{when(q.createdAt)}</span>{q.files?.length ? <span className="small muted"> · {q.files.length} fotoğraf</span> : null}
                      <div className="small">
                        {q.state === "failed" ? <><span className="badge b-CANCELLED">Gönderilemedi</span> {q.error}</>
                          : q.state === "waiting" ? <><span className="badge b-POSTPONED">Bekliyor</span> {q.error}</>
                          : <><span className="badge b-POSTPONED">Sırada</span> İnternet gelince gönderilecek.</>}
                      </div>
                    </div>
                    <div className="actions">
                      {q.state === "failed" ? <button className="sm" onClick={async () => { await qPut({ ...q, state: "pending", error: undefined }); if (navigator.onLine) await flush(userId); reload(); }}>Tekrar dene</button> : null}
                      {(q.state !== "pending" || !online) && EDITABLE.includes(q.kind) ? <button className="sm" onClick={() => setEdit(edit?.clientId === q.clientId ? null : q)}>{edit?.clientId === q.clientId ? "Vazgeç" : "Düzelt"}</button> : null}
                      <button className="sm danger" onClick={async () => { if (confirm("Bu işlem telefondan silinsin mi? Gönderilmemiş bilgiler kaybolur.")) { await qDel(q.clientId); reload(); } }}>Sil</button>
                    </div>
                  </div>
                  {edit?.clientId === q.clientId && snap ? (
                    <div className="card" style={{ marginTop: 8 }}>
                      <div className="small muted">Düzeltip kaydedince yeniden gönderilir.</div>
                      <EditForm q={q} snap={snap} customers={customers} iller={iller} save={save} />
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          ) : <div className="card empty">Telefonda bekleyen işlem yok.</div>}
          {sent.length ? (
            <div className="card">
              <h3 style={{ marginTop: 0 }}>Son gönderilenler</h3>
              {sent.slice(0, 10).map((s) => (
                <div key={s.clientId} className="cd-q"><div><span className="badge b-COMPLETED">Kaydedildi</span> <b>{s.label}</b> · {s.summary} <span className="small muted">{when(s.at)}</span></div>
                  {s.path && s.entityId && online ? <a className="btn sm" href={s.path}>Aç</a> : null}</div>
              ))}
            </div>
          ) : null}
          {snap ? <OfflineLinks snap={snap} /> : null}
        </>
      ) : body}
      {snap?.customersCut ? <p className="small muted">Müşteri sayısı çok olduğu için telefona ilk {snap.customers.length.toLocaleString("tr-TR")} müşteri kaydedildi.</p> : null}
      {snap?.jobsCut ? <p className="small muted">Telefona ilk {snap.jobs.length.toLocaleString("tr-TR")} açık servis kaydedildi.</p> : null}
      <p className="small muted">{userName} · İnternet gerektirenler: raporlar ve muhasebe toplamları, e-Fatura / e-Arşiv, SMS, e-posta, online ödeme linki, Excel ve PDF. Bunları internet gelince ilgili ekrandan yapın.</p>
    </div>
  );
}

/** İş bitirme: internetsiz ekrandan (woFinish) ya da normal servis sayfasındaki formdan (woDone) sıraya giren */
const FINISH_KINDS = ["woFinish", "woDone"];
/** Normal servis sayfasından sıraya giren fotoğraflar (woPhoto): bitirmede "en az 1 fotoğraf" sayısına katılır */
const queuedPhotos = (queue: QItem[], id: string) => queue.filter((q) => q.kind === "woPhoto" && q.fields.workOrderId === id).reduce((a, q) => a + (q.files?.length ?? 0), 0);

const EDITABLE = ["sale", "cariTahsilat", "woCollect", "customer", "workOrder", "customerNote", "task", "stock", "woFinish", "taskDone"];

function NoPerm() { return <div className="card empty">Rolünüzde bu işlem için yetki yok.</div>; }

/** İnternetsiz açılabilen ekranlar (menünün telefondaki karşılığı). */
function OfflineLinks({ snap }: { snap: Snapshot }) {
  const a = snap.allow, s = snap.see;
  const links: [string, string][] = [
    ...(s.jobs ? [["/is-emirleri/tum", s.allJobs ? "Servisler" : "İşlerim"] as [string, string]] : []),
    ...(a.workOrder ? [["/is-emirleri/yeni", "Servis aç"] as [string, string]] : []),
    ...(s.customers || snap.customers.length ? [["/musteriler/sorgula", "Müşteriler"] as [string, string]] : []),
    ...(a.customer ? [["/musteriler/yeni", "Yeni müşteri"] as [string, string]] : []),
    ...(a.cariTahsilat || (a.woCollect && snap.collect.length) ? [["/cevrimdisi?ekran=tahsilat", "Tahsilat"] as [string, string]] : []),
    ...(a.sale ? [["/satis/yeni", "Yeni satış"] as [string, string]] : []),
    ...(a.task ? [["/gorevler", "Görevler"] as [string, string]] : []),
    ...(s.stock || a.stock ? [["/stok", "Stok"] as [string, string]] : []),
    ["/cevrimdisi", "Bekleyen işlemler"],
  ];
  return <div className="actions" style={{ flexWrap: "wrap" }}>{links.map(([h, l]) => <a key={h} className="btn sm" href={h}>{l}</a>)}</div>;
}

function NeedsNet({ snap, online }: { snap: Snapshot; online: boolean }) {
  return (
    <div className="card">
      <p>{online ? "Sunucuya ulaşılamadığı için bu ekran açılamadı." : "İnternet yok."} Raporlar, muhasebe toplamları ve kasa bakiyeleri gibi güncel veri isteyen ekranlar internetsiz açılmaz; eski rakam yanıltır.</p>
      <p className="small muted">İnternetsiz şunları yapabilirsiniz (telefondaki veriler: {when(snap.at)}):</p>
      <OfflineLinks snap={snap} />
    </div>
  );
}

// ───────────────────────── Ana sayfa ─────────────────────────

function HomeView({ snap, queue }: { snap: Snapshot; queue: QItem[] }) {
  const mine = snap.jobs.filter((j) => j.mine);
  const late = snap.tasks.filter((t) => Date.parse(t.dueAt) < Date.now());
  return (
    <>
      <div className="card"><OfflineLinks snap={snap} /></div>
      {snap.see.jobs ? (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>{mine.length ? `Atanan işlerim (${mine.length})` : `Açık servisler (${snap.jobs.length})`}</h3>
          {(mine.length ? mine : snap.jobs).slice(0, 8).map((j) => <JobRow key={j.id} j={j} queued={!!queue.find((q) => FINISH_KINDS.includes(q.kind) && q.fields.id === j.id)} showTech={!mine.length} />)}
          {!snap.jobs.length ? <p className="muted">Açık servis yok.</p> : null}
        </div>
      ) : null}
      {snap.allow.taskDone && snap.tasks.length ? <div className="card"><h3 style={{ marginTop: 0 }}>Görevlerim ({snap.tasks.length}{late.length ? `, ${late.length} geciken` : ""})</h3><a className="btn sm" href="/gorevler">Görevleri aç</a></div> : null}
      {snap.allow.woCollect && snap.collect.length ? <div className="card"><h3 style={{ marginTop: 0 }}>Tahsilat bekleyen servisler ({snap.collect.length})</h3><a className="btn sm" href="/cevrimdisi?ekran=tahsilat">Tahsilata git</a></div> : null}
    </>
  );
}

// ───────────────────────── Servisler ─────────────────────────

function JobRow({ j, queued, showTech }: { j: Job; queued: boolean; showTech?: boolean }) {
  return (
    <a href={`/is-emirleri/${j.id}`} className="cd-q" style={{ color: "inherit", textDecoration: "none" }}>
      <div>
        <b>#{j.orderNo} {j.customer}</b> <span className="small muted">{j.service}</span>
        {j.priority && PRIO[j.priority] ? <> <span className={`badge ${j.priority === "ACIL" ? "b-CANCELLED" : "b-POSTPONED"}`}>{PRIO[j.priority]}</span></> : null}
        {queued ? <> <span className="badge b-POSTPONED">Bitirme sırada</span></> : null}
        <div className="small">{j.address}</div>
        <div className="small muted">
          {STATUS[j.status] ?? j.status}{j.scheduledAt ? ` · Planlanan ${day(j.scheduledAt)}` : ""}{j.appointmentAt ? ` · Randevu ${when(j.appointmentAt)}` : ""}{showTech && j.technician ? ` · ${j.technician}` : ""}
        </div>
      </div>
      <div className="small">Alınacak <b>{tl(j.due)}</b></div>
    </a>
  );
}

function JobsView({ snap, queuedFinish }: { snap: Snapshot; queuedFinish: (id: string) => QItem | undefined }) {
  const [q, setQ] = useState("");
  const [only, setOnly] = useState<"mine" | "all">(snap.jobs.some((j) => j.mine) ? "mine" : "all");
  const list = useMemo(() => {
    const f = fold(q.trim()), d = digits(q);
    return snap.jobs.filter((j) => (only === "all" || j.mine) && (!f || fold(j.customer).includes(f) || String(j.orderNo) === q.trim() || (d.length >= 3 && digits(j.phone).includes(d)) || fold(j.address).includes(f)));
  }, [q, only, snap.jobs]);
  if (!snap.see.jobs) return <NoPerm />;
  return (
    <div className="card">
      <div className="inline" style={{ gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Müşteri, servis no, telefon, adres" style={{ minWidth: 220 }} />
        {snap.see.allJobs && snap.jobs.some((j) => j.mine) ? <select value={only} onChange={(e) => setOnly(e.target.value as "mine" | "all")}><option value="mine">Bana atananlar</option><option value="all">Tüm açık servisler</option></select> : null}
        {snap.allow.workOrder ? <a className="btn sm" href="/is-emirleri/yeni">Servis aç</a> : null}
      </div>
      <p className="small muted">Açık servisler (atanmamış, atanmış, ertelenmiş). Kapanmış servisler internetsiz listelenmez.</p>
      {list.length ? list.map((j) => <JobRow key={j.id} j={j} queued={!!queuedFinish(j.id)} showTech={snap.see.allJobs} />) : <p className="muted">Servis bulunamadı.</p>}
    </div>
  );
}

function JobView({ snap, id, queued, photosQueued = 0, customers, save }: { snap: Snapshot; id: string; queued?: QItem; photosQueued?: number; customers: Cust[]; save: SaveFn }) {
  const j0 = snap.jobs.find((x) => x.id === id);
  const j = j0 && photosQueued ? { ...j0, photos: j0.photos + photosQueued } : j0;
  const col = snap.collect.find((x) => x.id === id);
  const [open, setOpen] = useState(false);
  const [started, setStarted] = useState<string | null>(null);
  useEffect(() => { try { setStarted((JSON.parse(localStorage.getItem(START_KEY) || "{}") as Record<string, string>)[id] ?? null); } catch { /* */ } }, [id]);
  const markStart = () => {
    const at = new Date().toISOString();
    try { const m = JSON.parse(localStorage.getItem(START_KEY) || "{}"); m[id] = at; localStorage.setItem(START_KEY, JSON.stringify(m)); } catch { /* */ }
    setStarted(at);
  };
  if (!j && col) return <div className="card"><WoCollect w={col} snap={snap} save={save} /></div>;
  if (!j) return <div className="card empty">Bu servis telefonda yok. Telefona yalnız açık servisler kaydedilir; kapanmış servisler internet gelince açılır.</div>;
  const c = customers.find((x) => x.id === j.customerId);
  return (
    <div className="card saha-job">
      <div className="row-between"><b>#{j.orderNo} · {j.customer}</b><span className="small">{j.priority && PRIO[j.priority] ? <span className={`badge ${j.priority === "ACIL" ? "b-CANCELLED" : "b-POSTPONED"}`}>{PRIO[j.priority]}</span> : null} {STATUS[j.status] ?? j.status}</span></div>
      {j.appointmentAt ? <div className="small"><b>Randevu:</b> {when(j.appointmentAt)}{j.appointmentEnd ? `–${hm(j.appointmentEnd)}` : ""}</div> : null}
      {j.device ? <div className="small">Cihaz: {j.device}</div> : null}
      {j.fault ? <div className="small">Bildirilen arıza: {j.fault}</div> : null}
      <div className="small">{j.service}{j.scheduledAt ? ` · Planlanan ${day(j.scheduledAt)}` : ""}{j.technician ? ` · ${j.technician}` : ""}</div>
      <div className="small">{j.address}</div>
      {j.target ? <div className="small"><b>Nakil, yeni adres:</b> {j.target}</div> : null}
      {j.items.length ? <div className="small">{j.items.join(", ")}</div> : null}
      {j.description ? <div className="small muted">{j.description}</div> : null}
      <div>Alınacak: <b>{tl(j.due)}</b>{j.saleDue ? <span className="small muted"> · {tl(j.saleDue)} satış #{j.saleNo} borcu dahil</span> : null}{j.partnerJob ? <span className="small muted"> · partner servisi</span> : null} <span className="small muted">(son güncellemedeki tutar)</span></div>
      {queued ? (
        <div className="small"><span className={`badge ${queued.state === "failed" ? "b-CANCELLED" : "b-POSTPONED"}`}>{queued.state === "failed" ? "Gönderilemedi" : "Bitirme sırada"}</span> {queued.state === "failed" ? <>{queued.error} · <a href="/cevrimdisi">Bekleyen işlemlerde düzeltin</a></> : "İnternet gelince gönderilecek."}</div>
      ) : (
        <>
          <div className="actions" style={{ marginTop: 8 }}>
            {j.phone ? <a className="btn sm" href={`tel:0${j.phone}`}>Ara</a> : null}
            <a className="btn sm" href={navUrl(j)} target="_blank" rel="noreferrer">Yol tarifi</a>
            {c ? <a className="btn sm" href={`/musteriler/${c.id}`}>Müşteri</a> : null}
            {j.mine && snap.allow.woFinish ? (j.startedAt || started ? <span className="small muted">Başladı {hm((j.startedAt || started)!)}</span> : <button className="sm" onClick={markStart}>İşe başladım</button>) : null}
            {j.mine && snap.allow.woFinish ? <button className="sm primary" onClick={() => setOpen(!open)}>İŞİ BİTİR</button> : null}
          </div>
          {open ? <FinishForm j={j} maxPhotos={snap.maxPhotos} started={started} save={save} onDone={() => setOpen(false)} /> : null}
        </>
      )}
    </div>
  );
}

function getPos(): Promise<GeolocationPosition | null> {
  return new Promise((res) => {
    if (!("geolocation" in navigator)) return res(null);
    navigator.geolocation.getCurrentPosition(res, () => res(null), { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
  });
}

/** İşi bitir: nakit, kalan ödeme şekli, fotoğraf, arıza tespiti, imza, konum. Sunucuda iş detayındaki "İşi bitir" ile aynı kurallar (lib/finishWork.ts). */
function FinishForm({ j, maxPhotos, started, save, onDone, init, initFiles }: { j: Job; maxPhotos: number; started: string | null; save: SaveFn; onDone?: () => void; init?: Fields; initFiles?: Blob[] }) {
  const { setErr, Err } = useErr();
  const [busy, setBusy] = useState(false);
  return (
    <form className="form-grid saha-form" onSubmit={async (e) => {
      e.preventDefault(); setErr(null);
      const f = new FormData(e.currentTarget);
      const cash = num(String(f.get("collectedAmount") || "0"));
      if (cash < 0) return setErr("Tutar negatif olamaz");
      if (cash - j.due > 0.009) return setErr(`Alınan nakit, alınacak tutardan (${tl(j.due)}) fazla olamaz`);
      // nakit önce işe, artanı bağlı satışa; kalan ödeme şekli yalnız işin kalanı için sorulur
      const rest = r2(j.due - (j.saleDue ?? 0) - cash);
      const rm = String(f.get("remainderMethod") || "");
      if (rest > 0.009 && !j.partnerJob && !rm) return setErr(`Kalan ${tl(rest)} için ödeme şeklini seçin`);
      const picked = (f.getAll("photo") as File[]).filter((x) => x && x.size > 0);
      const photos: Blob[] = picked.length ? picked : initFiles ?? [];
      if (j.photos + photos.length < 1) return setErr("Servisi bitirmek için en az 1 fotoğraf çekin veya seçin");
      if (j.photos + photos.length > maxPhotos) return setErr(`En fazla ${maxPhotos} fotoğraf eklenebilir`);
      const sig = String(f.get("signature") || "");
      if (sig && String(f.get("signedName") || "").trim().length < 2) return setErr("İmzalayanın adını yazın");
      setBusy(true);
      try {
        const fields: Fields = { id: j.id, collectedAmount: String(cash), remainderMethod: rm, closeNote: String(f.get("closeNote") || ""), photoType: String(f.get("photoType") || "OTHER"), diagnosis: String(f.get("diagnosis") || "") };
        if (sig) Object.assign(fields, { signature: sig, signedName: String(f.get("signedName")).trim() });
        else if (init?.signature) Object.assign(fields, { signature: init.signature, signedName: init.signedName ?? "" });
        if (started && !j.startedAt) fields.startedAt = started;
        else if (init?.startedAt) fields.startedAt = init.startedAt;
        if (f.get("saveToCustomer") === "on") {
          const p = await getPos();
          if (p) Object.assign(fields, { gpsLat: String(p.coords.latitude), gpsLng: String(p.coords.longitude), gpsAccuracy: String(Math.round(p.coords.accuracy)), saveToCustomer: "on" });
          else if (init?.gpsLat) for (const k of ["gpsLat", "gpsLng", "gpsAccuracy", "saveToCustomer"]) fields[k] = init[k] ?? "";
        }
        await save("woFinish", `#${j.orderNo} ${j.customer}${cash ? ` · ${tl(cash)} nakit` : ""}`, fields, photos);
        onDone?.();
      } finally { setBusy(false); }
    }}>
      <label className="f">Alınan nakit (en çok {tl(j.due)})<input name="collectedAmount" type="number" step="0.01" min={0} max={j.due} defaultValue={init?.collectedAmount ?? j.due} inputMode="decimal" /></label>
      {j.partnerJob ? <p className="small muted wide">Kalan tutarı partner tahsil eder.</p> : (
        <label className="f">Kalan ödeme<select name="remainderMethod" defaultValue={init?.remainderMethod ?? ""}><option value="">Kalan yok</option><option value="TRANSFER">Havale</option><option value="CARD">Kredi kartı</option><option value="OPEN">Açık hesap</option></select></label>
      )}
      <label className="f">Fotoğraf türü<select name="photoType" defaultValue={init?.photoType ?? "INSTALL"}><option value="BEFORE">İşlem öncesi</option><option value="AFTER">İşlem sonrası</option><option value="INSTALL">Kurulum</option><option value="MOUNT">Montaj</option><option value="FILTER">Filtre değişimi</option><option value="OTHER">Diğer</option></select></label>
      <label className="f">Fotoğraf {initFiles?.length ? `(telefonda ${initFiles.length} fotoğraf var; yenisini seçerseniz yerine geçer)` : j.photos ? `(serviste ${j.photos} fotoğraf var)` : "(zorunlu)"}<input name="photo" type="file" accept="image/*" multiple required={!j.photos && !initFiles?.length} /></label>
      <label className="f wide">Arıza tespiti<textarea name="diagnosis" rows={2} placeholder="Ne buldunuz?" defaultValue={init?.diagnosis} /></label>
      <label className="f wide">Not<textarea name="closeNote" rows={2} defaultValue={init?.closeNote} /></label>
      <div className="wide"><div className="small"><b>Müşteri imzası</b> (isteğe bağlı){init?.signature ? " · telefonda kayıtlı imza var" : ""}</div><SignaturePad /><label className="f">İmzalayan ad soyad<input name="signedName" defaultValue={init?.signedName} /></label></div>
      <label className="f wide"><span><input type="checkbox" name="saveToCustomer" defaultChecked={init ? init.saveToCustomer === "on" : true} /> Müşterinin yanındayım, konumunu kaydet</span></label>
      <Err />
      <div className="wide"><button className="primary" disabled={busy}>{typeof navigator !== "undefined" && navigator.onLine ? "İŞİ BİTİR" : "Kaydet (internet gelince gönderilir)"}</button></div>
    </form>
  );
}

// ───────────────────────── Müşteriler ─────────────────────────

function CustomersView({ customers, snap }: { customers: Cust[]; snap: Snapshot }) {
  const [q, setQ] = useState("");
  const hits = useMemo(() => {
    const t = q.trim();
    if (t.length < 2) return customers.filter((c) => c.pending).slice(0, 30);
    const f = fold(t), d = digits(t);
    return customers.filter((c) => fold(c.name).includes(f) || (d.length >= 3 && (digits(c.phone).includes(d) || digits(c.phone2).includes(d))) || (c.no != null && String(c.no) === t)).slice(0, 50);
  }, [q, customers]);
  return (
    <div className="card">
      <div className="inline" style={{ gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ad, telefon ya da müşteri no" style={{ minWidth: 240 }} autoFocus />
        {snap.allow.customer ? <a className="btn sm" href="/musteriler/yeni">Yeni müşteri</a> : null}
      </div>
      {!snap.see.customers ? <p className="small muted">Telefonda yalnız açık işlerinizin müşterileri var.</p> : null}
      {hits.map((c) => c.pending
        ? <div key={c.id} className="cd-q"><div><b>{c.name}</b> <span className="badge b-POSTPONED">telefonda açıldı</span> <span className="small muted">{c.phone ?? ""}</span></div></div>
        : <a key={c.id} href={`/musteriler/${c.id}`} className="cd-q" style={{ color: "inherit", textDecoration: "none" }}><div><b>{c.name}</b> <span className="small muted">{[c.no ? `No ${c.no}` : "", c.phone ?? ""].filter(Boolean).join(" · ")}</span><div className="small muted">{c.addresses[0]?.line ?? ""}</div></div></a>)}
      {q.trim().length >= 2 && !hits.length ? <p className="muted">Bulunamadı.</p> : q.trim().length < 2 ? <p className="small muted">Aramak için en az 2 harf ya da 3 rakam yazın.</p> : null}
    </div>
  );
}

function CustomerView({ id, tab: tab0, snap, customers, queue, save }: { id: string; tab?: string; snap: Snapshot; customers: Cust[]; queue: QItem[]; save: SaveFn }) {
  const c = customers.find((x) => x.id === id);
  const a = snap.allow;
  const tabs = [
    ...(a.customerNote ? [{ k: "not", l: "Not ekle" }] : []),
    ...(a.cariTahsilat ? [{ k: "tahsilat", l: "Tahsilat" }] : []),
    ...(a.workOrder ? [{ k: "is", l: "Servis aç" }] : []),
    ...(a.sale ? [{ k: "satis", l: "Satış" }] : []),
    ...(a.task ? [{ k: "gorev", l: "Görev" }] : []),
  ];
  const [tab, setTab] = useState<string>(tab0 && tabs.some((t) => t.k === tab0) ? tab0 : "");
  if (!c) return <div className="card empty">Bu müşteri telefonda yok.{snap.see.customers ? "" : " Telefona yalnız açık işlerinizin müşterileri kaydedilir."}</div>;
  const jobs = snap.jobs.filter((j) => j.customerId === c.id);
  const init = { customerId: c.id };
  const mine = queue.filter((q) => q.fields.customerId === c.id);
  return (
    <>
      <div className="card">
        <div className="row-between"><b>{c.name}</b><span className="small muted">{c.no ? `Müşteri no ${c.no}` : ""}</span></div>
        <div className="small">{[c.phone, c.phone2].filter(Boolean).map((p) => <a key={p} href={`tel:0${p}`} style={{ marginRight: 10 }}>{p}</a>)}</div>
        {c.addresses.map((ad) => <div key={ad.id} className="small">{ad.line}</div>)}
        {c.devices.length ? <div className="small muted">Cihazlar: {c.devices.map((d) => d.label).join(", ")}</div> : null}
        {jobs.length ? <div style={{ marginTop: 8 }}><div className="small"><b>Açık servisler</b></div>{jobs.map((j) => <JobRow key={j.id} j={j} queued={!!queue.find((q) => FINISH_KINDS.includes(q.kind) && q.fields.id === j.id)} showTech />)}</div> : null}
        {mine.length ? <div className="small" style={{ marginTop: 8 }}><b>Telefonda bekleyen:</b> {mine.map((q) => `${q.label} (${q.summary})`).join(", ")}</div> : null}
        <p className="small muted" style={{ marginBottom: 0 }}>Bakiye ve geçmiş hareketler internet ister.</p>
      </div>
      {tabs.length ? (
        <div className="card">
          <div className="cd-tabs">{tabs.map((t) => <button key={t.k} className={`sm${tab === t.k ? " on" : ""}`} onClick={() => setTab(tab === t.k ? "" : t.k)}>{t.l}</button>)}</div>
          {tab === "not" ? <NoteForm customers={customers} init={init} save={save} /> : null}
          {tab === "tahsilat" ? <CariCollect snap={snap} customers={customers} init={init} save={save} /> : null}
          {tab === "is" ? <WorkOrderForm snap={snap} customers={customers} init={init} save={save} /> : null}
          {tab === "satis" ? <SaleForm snap={snap} customers={customers} init={init} save={save} /> : null}
          {tab === "gorev" ? <TaskForm customers={customers} init={init} save={save} /> : null}
        </div>
      ) : null}
    </>
  );
}

// ───────────────────────── Görevler ─────────────────────────

function TasksView({ snap, customers, queue, save }: { snap: Snapshot; customers: Cust[]; queue: QItem[]; save: SaveFn }) {
  const [doneFor, setDoneFor] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const queuedDone = new Set(queue.filter((q) => q.kind === "taskDone").map((q) => q.fields.id));
  const added = queue.filter((q) => q.kind === "task");
  const now = Date.now();
  if (!snap.allow.taskDone) return <NoPerm />;
  return (
    <>
      <div className="card">
        <div className="row-between"><h3 style={{ margin: 0 }}>Açık görevlerim ({snap.tasks.length})</h3>{snap.allow.task ? <button className="sm" onClick={() => setAdding(!adding)}>{adding ? "Vazgeç" : "Yeni görev"}</button> : null}</div>
        {adding ? <TaskForm customers={customers} save={async (k, s, f) => { await save(k, s, f); setAdding(false); }} /> : null}
        {added.map((q) => <div key={q.clientId} className="cd-q"><div><b>{q.fields.title}</b> <span className="badge b-POSTPONED">telefonda eklendi</span> <span className="small muted">{q.fields.dueAt?.replace("T", " ")}</span></div></div>)}
        {snap.tasks.map((t) => (
          <div key={t.id}>
            <div className="cd-q">
              <div>
                <b>{t.title}</b> <span className="small muted">{when(t.dueAt)}</span>{Date.parse(t.dueAt) < now ? <> <span className="badge b-CANCELLED">Gecikti</span></> : null}
                {t.customer ? <div className="small"><a href={`/musteriler/${t.customer.id}`}>{t.customer.name}</a> {t.customer.phone ? <a href={`tel:0${t.customer.phone}`}>{t.customer.phone}</a> : null}</div> : null}
                {t.note ? <div className="small muted">{t.note}</div> : null}
              </div>
              {queuedDone.has(t.id) ? <span className="badge b-POSTPONED">Tamamlama sırada</span> : <button className="sm" onClick={() => setDoneFor(doneFor === t.id ? null : t.id)}>Tamamlandı</button>}
            </div>
            {doneFor === t.id ? <TaskDoneForm t={t} save={async (k, s, f) => { await save(k, s, f); setDoneFor(null); }} /> : null}
          </div>
        ))}
        {!snap.tasks.length && !added.length ? <p className="muted">Açık görev yok.</p> : null}
      </div>
      <p className="small muted">Hatırlatmalar ve tamamlanmış görevler internet ister.</p>
    </>
  );
}

const TASK_RESULTS: [string, string][] = [["", "Sonuç seçmeden"], ["GORUSULDU", "Görüşüldü"], ["ULASILAMADI", "Ulaşılamadı"], ["MESGUL", "Meşgul"], ["DUSUNECEK", "Düşünecek"], ["OLUMLU", "Olumlu"], ["OLUMSUZ", "Olumsuz"]];
function TaskDoneForm({ t, save, init }: { t: { id: string; title: string }; save: SaveFn; init?: Fields }) {
  return (
    <form className="form-grid" onSubmit={async (e) => {
      e.preventDefault();
      const f = new FormData(e.currentTarget);
      await save("taskDone", t.title.slice(0, 60), { id: t.id, result: String(f.get("result") ?? ""), note: String(f.get("note") ?? "") });
    }}>
      <label className="f">Sonuç<select name="result" defaultValue={init?.result ?? ""}>{TASK_RESULTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
      <label className="f wide">Not<input name="note" defaultValue={init?.note} /></label>
      <div className="wide"><button className="primary">Görevi tamamla</button></div>
    </form>
  );
}

// ───────────────────────── Stok ─────────────────────────

function StockView({ snap, save }: { snap: Snapshot; save: SaveFn }) {
  const [q, setQ] = useState("");
  const [move, setMove] = useState(false);
  const total = useMemo(() => { const m = new Map<string, number>(); for (const l of snap.levels) m.set(l.p, (m.get(l.p) ?? 0) + l.q); return m; }, [snap.levels]);
  const van = useMemo(() => new Map((snap.van?.levels ?? []).map((l) => [l.p, l.q])), [snap.van]);
  const hits = useMemo(() => {
    const t = q.trim(); const f = fold(t);
    return (t ? snap.products.filter((x) => x.barcode === t || x.code === t || fold(x.name).includes(f)) : snap.products).slice(0, 60);
  }, [q, snap.products]);
  const whName = (id: string) => snap.warehouses.find((w) => w.id === id)?.name ?? "";
  if (!snap.see.stock && !snap.allow.stock && !snap.allow.sale) return <NoPerm />;
  return (
    <>
      <div className="card">
        <div className="inline" style={{ gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ürün adı, stok kodu ya da barkod" style={{ minWidth: 240 }} />
          {snap.allow.stock ? <button className="sm" onClick={() => setMove(!move)}>{move ? "Vazgeç" : "Stok hareketi"}</button> : null}
        </div>
        {move ? <StockForm snap={snap} save={async (k, s, f) => { await save(k, s, f); setMove(false); }} /> : null}
        <p className="small muted">Miktarlar telefondaki son verilerdir ({when(snap.at)}); arada yapılan satış ve hareketler görünmez.{snap.van ? ` Araç deposu: ${snap.van.name}.` : ""}</p>
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Ürün</th><th>Kod</th>{snap.levels.length ? <th className="num">Toplam</th> : null}{snap.van ? <th className="num">Aracımda</th> : null}{snap.saleWarehouse ? <th className="num">{snap.saleWarehouse.name}</th> : null}<th className="num">Fiyat</th></tr></thead>
          <tbody>{hits.map((p) => (
            <tr key={p.id}>
              <td>{p.name}{snap.levels.length ? <div className="small muted">{snap.levels.filter((l) => l.p === p.id && l.q).map((l) => `${whName(l.w)}: ${l.q.toLocaleString("tr-TR")}`).join(" · ")}</div> : null}</td>
              <td className="small">{p.code ?? ""}</td>
              {snap.levels.length ? <td className="num">{(total.get(p.id) ?? 0).toLocaleString("tr-TR")}</td> : null}
              {snap.van ? <td className="num">{(van.get(p.id) ?? 0).toLocaleString("tr-TR")}</td> : null}
              {snap.saleWarehouse ? <td className="num">{(p.saleStock ?? 0).toLocaleString("tr-TR")}</td> : null}
              <td className="num">{tl(p.price)}</td>
            </tr>
          ))}</tbody>
        </table></div>
      </div>
    </>
  );
}

// ───────────────────────── Bekleyen işlemi düzelt ─────────────────────────

function EditForm({ q, snap, customers, iller, save }: { q: QItem; snap: Snapshot; customers: Cust[]; iller: readonly string[]; save: SaveFn }) {
  const f = q.fields;
  switch (q.kind) {
    case "sale": return <SaleForm snap={snap} customers={customers} init={f} save={save} />;
    case "cariTahsilat": return <CariCollect snap={snap} customers={customers} init={f} save={save} />;
    case "woCollect": {
      const w = snap.collect.find((x) => x.id === f.id);
      return w ? <WoCollect w={w} snap={snap} init={f} save={save} /> : <p className="small muted">Bu servis artık telefondaki tahsilat listesinde yok; silip ekrandan girin.</p>;
    }
    case "customer": return <CustomerForm customers={customers} iller={iller} init={f} save={save} />;
    case "workOrder": return <WorkOrderForm snap={snap} customers={customers} init={f} save={save} />;
    case "customerNote": return <NoteForm customers={customers} init={f} save={save} />;
    case "task": return <TaskForm customers={customers} init={f} save={save} />;
    case "stock": return <StockForm snap={snap} init={f} save={save} />;
    case "taskDone": return <TaskDoneForm t={{ id: f.id, title: q.summary }} init={f} save={save} />;
    case "woFinish": {
      const j = snap.jobs.find((x) => x.id === f.id);
      return j ? <FinishForm j={j} maxPhotos={snap.maxPhotos} started={null} init={f} initFiles={q.files} save={save} /> : <p className="small muted">Bu servis artık telefondaki açık servislerde yok (başka biri kapatmış ya da servis değişmiş olabilir). İnternet gelince servisten kontrol edin; gerekirse bu kaydı silin.</p>;
    }
    default: return null;
  }
}

// ───────────────────────── Ortak parçalar ─────────────────────────

function CustPick({ customers, value, onChange, optional }: { customers: Cust[]; value: string; onChange: (id: string) => void; optional?: string }) {
  const [q, setQ] = useState("");
  const sel = customers.find((c) => c.id === value);
  const hits = useMemo(() => {
    const t = q.trim();
    if (t.length < 2) return [];
    const f = fold(t), d = digits(t);
    return customers.filter((c) => fold(c.name).includes(f) || (d.length >= 3 && (digits(c.phone).includes(d) || digits(c.phone2).includes(d))) || (c.no != null && String(c.no) === t)).slice(0, 30);
  }, [q, customers]);
  if (sel) return (
    <div className="wide"><span>Müşteri: <b>{sel.name}</b> {sel.phone ? <span className="small muted">{sel.phone}</span> : null} {sel.pending ? <span className="badge b-POSTPONED">telefonda açıldı</span> : null}</span>{" "}
      <button type="button" className="sm" onClick={() => onChange("")}>Değiştir</button></div>
  );
  return (
    <div className="wide">
      <label className="f">Müşteri {optional ? <span className="small muted">({optional})</span> : null}<input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ad, telefon ya da müşteri no yazın" /></label>
      {hits.length ? <div className="cd-list">{hits.map((c) => <button type="button" key={c.id} onClick={() => { onChange(c.id); setQ(""); }}><b>{c.name}</b> <span className="small muted">{[c.no ? `No ${c.no}` : "", c.phone ?? ""].filter(Boolean).join(" · ")}</span>{c.pending ? <span className="badge b-POSTPONED"> telefonda açıldı</span> : null}</button>)}</div>
        : q.trim().length >= 2 ? <div className="small muted">Bulunamadı. Yeni müşteriyse önce Müşteriler › Yeni müşteri ile ekleyin.</div> : null}
    </div>
  );
}

function useErr() {
  const [err, setErr] = useState<string | null>(null);
  return { err, setErr, Err: () => (err ? <div className="flash err wide">{err}</div> : null) };
}

const custName = (customers: Cust[], id: string) => customers.find((c) => c.id === id)?.name ?? "";

// ───────────────────────── Satış ─────────────────────────

type Line = { key: string; kind: "P" | "S"; id: string; name: string; qty: string; price: string; disc: string; serials: string; track: string | null; isDevice: boolean; addAsDevice: boolean };

function SaleForm({ snap, customers, init, save }: { snap: Snapshot; customers: Cust[]; init?: Fields; save: SaveFn }) {
  const items = useMemo(() => [
    ...snap.products.map((p) => ({ kind: "P" as const, ...p })),
    ...snap.services.map((s) => ({ kind: "S" as const, id: s.id, name: s.name, code: null, barcode: null, unit: null, track: null, isDevice: false, price: s.price, saleStock: null })),
  ], [snap]);
  const [customerId, setCustomerId] = useState(init?.customerId ?? "");
  const [lines, setLines] = useState<Line[]>(() => {
    try {
      return (JSON.parse(init?.lines ?? "[]") as { productId?: string; serviceId?: string; quantity: number; unitPrice: number; discount: number; serials?: string; addAsDevice?: boolean }[]).map((l, i) => {
        const it = items.find((x) => x.id === (l.productId ?? l.serviceId));
        return { key: String(i), kind: l.productId ? "P" : "S", id: (l.productId ?? l.serviceId)!, name: it?.name ?? "(listede yok)", qty: String(l.quantity), price: String(l.unitPrice), disc: String(l.discount || ""), serials: l.serials ?? "", track: it?.track ?? null, isDevice: !!it?.isDevice, addAsDevice: !!l.addAsDevice };
      });
    } catch { return []; }
  });
  const initPays = (() => { try { return JSON.parse(init?.payments ?? "[]") as { method: string; amount: number; posDeviceId?: string; bankId?: string; installments?: number }[]; } catch { return []; } })();
  const pv = (m: string) => initPays.find((p) => p.method === m);
  const [cash, setCash] = useState(pv("CASH") ? String(pv("CASH")!.amount) : "");
  const [card, setCard] = useState(pv("CARD") ? String(pv("CARD")!.amount) : "");
  const [pos, setPos] = useState(pv("CARD")?.posDeviceId ?? snap.poses[0]?.id ?? "");
  const [inst, setInst] = useState(String(pv("CARD")?.installments ?? 1));
  const [tr, setTr] = useState(pv("TRANSFER") ? String(pv("TRANSFER")!.amount) : "");
  const [bank, setBank] = useState(pv("TRANSFER")?.bankId ?? snap.banks[0]?.id ?? "");
  const [note, setNote] = useState(init?.note ?? "");
  const [q, setQ] = useState("");
  const { setErr, Err } = useErr();

  const hits = useMemo(() => {
    const t = q.trim(); if (!t) return [];
    const f = fold(t);
    const exact = items.filter((x) => x.barcode === t || x.code === t);
    if (exact.length) return exact;
    return items.filter((x) => fold(x.name).includes(f) || (x.code && fold(x.code).includes(f))).slice(0, 25);
  }, [q, items]);
  const add = (x: (typeof items)[number]) => {
    setLines((ls) => {
      const ex = ls.find((l) => l.id === x.id && !l.track);
      if (ex) return ls.map((l) => (l === ex ? { ...l, qty: String(num(l.qty) + 1) } : l));
      return [...ls, { key: `${Date.now()}`, kind: x.kind, id: x.id, name: x.name, qty: "1", price: String(x.price), disc: "", serials: "", track: x.track, isDevice: x.isDevice, addAsDevice: x.isDevice }];
    });
    setQ("");
  };
  const upd = (k: string, p: Partial<Line>) => setLines((ls) => ls.map((l) => (l.key === k ? { ...l, ...p } : l)));
  const lineAmt = (l: Line) => r2(num(l.qty) * num(l.price) - num(l.disc));
  const total = r2(lines.reduce((a, l) => a + lineAmt(l), 0));
  const paid = r2(num(cash) + num(card) + num(tr));

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(null);
    if (!lines.length) return setErr("Sepet boş");
    for (const l of lines) {
      if (!(num(l.qty) > 0)) return setErr(`${l.name}: miktar sıfırdan büyük olmalı`);
      if (num(l.disc) < 0 || num(l.disc) > r2(num(l.qty) * num(l.price))) return setErr(`${l.name}: indirim satır tutarını aşamaz`);
    }
    if (paid - total > 0.009) return setErr(`Alınan (${tl(paid)}) toplamdan (${tl(total)}) fazla olamaz`);
    if (!customerId && total - paid > 0.009) return setErr("Perakende müşteriye borç bırakılamaz; tamamını tahsil edin ya da müşteri seçin");
    if (num(card) > 0 && !pos) return setErr("Kart ödemesi için POS cihazı seçin");
    if (num(tr) > 0 && !bank) return setErr("Havale için banka hesabı seçin");
    const pays = [
      num(cash) > 0 ? { method: "CASH", amount: r2(num(cash)) } : null,
      num(card) > 0 ? { method: "CARD", amount: r2(num(card)), posDeviceId: pos, installments: Number(inst) || 1 } : null,
      num(tr) > 0 ? { method: "TRANSFER", amount: r2(num(tr)), bankId: bank } : null,
    ].filter(Boolean);
    const out = lines.map((l) => ({ ...(l.kind === "P" ? { productId: l.id } : { serviceId: l.id }), quantity: num(l.qty), unitPrice: r2(num(l.price)), discount: r2(num(l.disc)), serials: l.serials, addAsDevice: l.addAsDevice && !!customerId }));
    await save("sale", `${custName(customers, customerId) || "Perakende"} · ${tl(total)}`, { customerId, lines: JSON.stringify(out), payments: JSON.stringify(pays), note });
    setLines([]); setCash(""); setCard(""); setTr(""); setNote(""); setCustomerId("");
  }

  return (
    <form className="form-grid" onSubmit={submit}>
      <CustPick customers={customers} value={customerId} onChange={setCustomerId} optional="boş bırakılırsa perakende" />
      <label className="f wide">Ürün / hizmet ekle<input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (hits.length === 1) add(hits[0]); } }} placeholder="Ad, stok kodu ya da barkod" /></label>
      {hits.length ? <div className="cd-list wide">{hits.map((x) => <button type="button" key={x.kind + x.id} onClick={() => add(x)}><b>{x.name}</b> <span className="small muted">{[x.code, tl(x.price), x.kind === "S" ? "hizmet" : x.saleStock != null ? `depoda ${x.saleStock.toLocaleString("tr-TR")}` : ""].filter(Boolean).join(" · ")}</span></button>)}</div> : null}
      <div className="wide">
        {lines.map((l) => {
          const p = l.kind === "P" ? snap.products.find((x) => x.id === l.id) : null;
          const low = p && p.saleStock != null && p.saleStock < num(l.qty);
          return (
            <div key={l.key}>
              <div className="cd-line">
                <div><b>{l.name}</b>{low ? <div className="small warn">Son bilinen stok {p!.saleStock}; satış yine kaydedilir, depo eksiye düşer</div> : null}</div>
                <input aria-label="Miktar" value={l.qty} inputMode="decimal" onChange={(e) => upd(l.key, { qty: e.target.value })} />
                <input aria-label="Birim fiyat" value={l.price} inputMode="decimal" onChange={(e) => upd(l.key, { price: e.target.value })} />
                <input aria-label="İndirim" placeholder="İndirim" value={l.disc} inputMode="decimal" onChange={(e) => upd(l.key, { disc: e.target.value })} />
                <button type="button" className="sm danger" onClick={() => setLines((ls) => ls.filter((x) => x.key !== l.key))}>Çıkar</button>
              </div>
              {l.track ? <label className="f">Seri / lot numaraları<input value={l.serials} onChange={(e) => upd(l.key, { serials: e.target.value })} placeholder="Virgülle ayırın" /></label> : null}
              {l.isDevice && customerId ? <label className="small"><input type="checkbox" checked={l.addAsDevice} onChange={(e) => upd(l.key, { addAsDevice: e.target.checked })} /> Müşterinin cihazlarına ekle</label> : null}
            </div>
          );
        })}
        <div style={{ marginTop: 6 }}>Toplam: <b>{tl(total)}</b> · Alınan: <b>{tl(paid)}</b>{total - paid > 0.009 ? <> · Kalan borç: <b>{tl(r2(total - paid))}</b></> : null}</div>
      </div>
      <label className="f">Nakit<input value={cash} inputMode="decimal" onChange={(e) => setCash(e.target.value)} /></label>
      {snap.poses.length ? <>
        <label className="f">Kredi kartı<input value={card} inputMode="decimal" onChange={(e) => setCard(e.target.value)} /></label>
        <label className="f">POS<select value={pos} onChange={(e) => setPos(e.target.value)}>{snap.poses.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
        <label className="f">Taksit<select value={inst} onChange={(e) => setInst(e.target.value)}>{[1, 2, 3, 4, 5, 6, 9, 12].map((x) => <option key={x} value={x}>{x === 1 ? "Peşin" : `${x} taksit`}</option>)}</select></label>
      </> : null}
      {snap.banks.length ? <>
        <label className="f">Havale / EFT<input value={tr} inputMode="decimal" onChange={(e) => setTr(e.target.value)} /></label>
        <label className="f">Banka<select value={bank} onChange={(e) => setBank(e.target.value)}>{snap.banks.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
      </> : null}
      <div className="wide actions"><button type="button" className="sm" onClick={() => setCash(String(r2(Math.max(0, total - num(card) - num(tr)))))}>Kalanı nakit al</button></div>
      <label className="f wide">Not<input value={note} onChange={(e) => setNote(e.target.value)} /></label>
      <p className="small muted wide">Satış numarası ve stok düşümü gönderildiğinde yapılır. Stok depo: {snap.saleWarehouse?.name ?? "tanımlı değil"}.</p>
      <Err />
      <div className="wide"><button className="primary">Satışı kaydet</button></div>
    </form>
  );
}

// ───────────────────────── Tahsilat ─────────────────────────

function CollectForms({ snap, customers, edit, queued, save }: { snap: Snapshot; customers: Cust[]; edit: QItem | null; queued: string[]; save: SaveFn }) {
  return (
    <>
      {snap.allow.cariTahsilat ? <CariCollect snap={snap} customers={customers} init={edit?.kind === "cariTahsilat" ? edit.fields : undefined} save={save} /> : null}
      {snap.allow.woCollect && snap.collect.length ? (
        <div style={{ marginTop: 16 }}>
          <h3>Tahsilat bekleyen servisler</h3>
          {snap.collect.map((w) => {
            const init = edit?.kind === "woCollect" && edit.fields.id === w.id ? edit.fields : undefined;
            return queued.includes(w.id) && !init
              ? <div key={w.id} className="cd-q"><div><b>#{w.orderNo}</b> · {w.customer} <span className="badge b-POSTPONED">Tahsilat sırada</span></div></div>
              : <WoCollect key={w.id} w={w} snap={snap} init={init} save={save} />;
          })}
        </div>
      ) : null}
      {!snap.allow.cariTahsilat && !snap.collect.length ? <p className="muted">Size tahsilata gönderilmiş servis yok.</p> : null}
    </>
  );
}

function CariCollect({ snap, customers, init, save }: { snap: Snapshot; customers: Cust[]; init?: Fields; save: SaveFn }) {
  const [customerId, setCustomerId] = useState(init?.customerId ?? "");
  const [source, setSource] = useState(init?.source ?? snap.sources[0]?.id ?? "");
  const { setErr, Err } = useErr();
  return (
    <form className="form-grid" onSubmit={async (e) => {
      e.preventDefault(); setErr(null);
      const form = e.currentTarget;
      const f = new FormData(form);
      const amount = r2(num(String(f.get("amount"))));
      if (!customerId) return setErr("Müşteri seçin");
      if (!(amount > 0)) return setErr("Tutar sıfırdan büyük olmalı");
      if (!source) return setErr("Kasa, banka ya da POS seçin");
      await save("cariTahsilat", `${custName(customers, customerId)} · ${tl(amount)}`, { customerId, amount: String(amount), source, installments: String(f.get("installments") ?? "1"), date: init?.date ?? today(), note: String(f.get("note") ?? "") });
      form.reset(); setCustomerId("");
    }}>
      <CustPick customers={customers} value={customerId} onChange={setCustomerId} />
      <label className="f">Tutar (₺)<input name="amount" inputMode="decimal" defaultValue={init?.amount} required /></label>
      <label className="f">Kasa / banka / POS<select value={source} onChange={(e) => setSource(e.target.value)}>{snap.sources.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select></label>
      {source.startsWith("pos:") ? <label className="f">Taksit<select name="installments" defaultValue={init?.installments ?? "1"}>{[1, 2, 3, 4, 5, 6, 9, 12].map((x) => <option key={x} value={x}>{x === 1 ? "Peşin" : `${x} taksit`}</option>)}</select></label> : null}
      <label className="f wide">Açıklama<input name="note" defaultValue={init?.note} /></label>
      <p className="small muted wide">Tahsilat, yapıldığı günün tarihiyle müşterinin cari hesabına ve seçilen kasaya yazılır.</p>
      <Err />
      <div className="wide"><button className="primary">Tahsilatı kaydet</button></div>
    </form>
  );
}

function WoCollect({ w, snap, init, save }: { w: Snapshot["collect"][number]; snap: Snapshot; init?: Fields; save: SaveFn }) {
  const [method, setMethod] = useState(init?.paymentMethod ?? "CASH");
  const { setErr, Err } = useErr();
  return (
    <form className="form-grid" style={{ borderBottom: "1px solid var(--line-2)", paddingBottom: 10, marginBottom: 10 }} onSubmit={async (e) => {
      e.preventDefault(); setErr(null);
      const form = e.currentTarget;
      const f = new FormData(form);
      const amount = r2(num(String(f.get("amount"))));
      if (!(amount > 0)) return setErr("Tutar girin");
      if (amount - w.rem > 0.009) return setErr(`Kalan alacak ${tl(w.rem)}; daha fazlası alınamaz`);
      if (method === "OTHER" && !String(f.get("note") ?? "").trim()) return setErr("Diğer ödemede ne ile ödendiğini açıklamaya yazın");
      await save("woCollect", `#${w.orderNo} ${w.customer} · ${tl(amount)}`, { id: w.id, amount: String(amount), paymentMethod: method, posDeviceId: String(f.get("posDeviceId") ?? ""), bankId: String(f.get("bankId") ?? ""), installments: String(f.get("installments") ?? "1"), note: String(f.get("note") ?? "") });
    }}>
      <div className="wide"><b>#{w.orderNo}</b> · {w.customer} · kalan <b>{tl(w.rem)}</b> <span className="small muted">(son güncellemedeki tutar)</span></div>
      <label className="f">Alınan tutar<input name="amount" inputMode="decimal" defaultValue={init?.amount ?? w.rem} /></label>
      <label className="f">Ödeme<select value={method} onChange={(e) => setMethod(e.target.value)}><option value="CASH">Nakit</option><option value="CARD">Kredi kartı</option><option value="TRANSFER">Havale / EFT</option><option value="OTHER">Diğer (açıklamaya yazın)</option></select></label>
      {method === "CARD" ? <label className="f">POS<select name="posDeviceId" defaultValue={init?.posDeviceId}><option value="">—</option>{snap.poses.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label> : null}
      {method === "TRANSFER" ? <label className="f">Banka<select name="bankId" defaultValue={init?.bankId}><option value="">—</option>{snap.banks.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label> : null}
      <label className="f wide">Açıklama<input name="note" defaultValue={init?.note} /></label>
      <Err />
      <div className="wide"><button className="primary">Tahsilatı kaydet</button></div>
    </form>
  );
}

// ───────────────────────── Yeni müşteri ─────────────────────────

function CustomerForm({ customers, iller, init, save }: { customers: Cust[]; iller: readonly string[]; init?: Fields; save: SaveFn }) {
  const [isCompany, setIsCompany] = useState(init?.isCompany === "on");
  const [dup, setDup] = useState<string | null>(null);
  const { setErr, Err } = useErr();
  const v = (k: string) => init?.[k] ?? "";
  return (
    <form className="form-grid" onSubmit={async (e) => {
      e.preventDefault(); setErr(null);
      const form = e.currentTarget;
      const f = new FormData(form);
      const g = (k: string) => String(f.get(k) ?? "").trim();
      if (!g("name")) return setErr("Ad soyad / unvan zorunlu");
      if (!g("city") || !g("district")) return setErr("Adres için il ve ilçe zorunlu");
      const ph = digits(g("phone"));
      const same = ph.length >= 7 ? customers.find((c) => digits(c.phone) === ph || digits(c.phone2) === ph) : null;
      if (same && f.get("allowDuplicate") !== "on") { setDup(same.name); return setErr(`Bu telefon "${same.name}" müşterisinde kayıtlı. Yine de kaydetmek için "Aynı telefonla kaydet" kutusunu işaretleyin.`); }
      const fields: Fields = { partnerId: "SELF" };
      for (const k of ["name", "phone", "phone2", "email", "companyTitle", "taxNumber", "taxOffice", "city", "district", "neighborhood", "avenue", "street", "buildingNo", "apartmentNo", "addressNote", "deviceName", "notes"]) if (g(k)) fields[k] = g(k);
      if (isCompany) fields.isCompany = "on";
      if (f.get("allowDuplicate") === "on") fields.allowDuplicate = "on";
      await save("customer", g("name"), fields);
      form.reset(); setIsCompany(false); setDup(null);
    }}>
      <label className="f wide">Ad soyad / unvan<input name="name" defaultValue={v("name")} required /></label>
      <label className="f">Telefon<input name="phone" type="tel" defaultValue={v("phone")} /></label>
      <label className="f">2. telefon<input name="phone2" type="tel" defaultValue={v("phone2")} /></label>
      <label className="f">E-posta<input name="email" type="email" defaultValue={v("email")} /></label>
      <label className="f"><span><input type="checkbox" checked={isCompany} onChange={(e) => setIsCompany(e.target.checked)} /> Firma</span></label>
      {isCompany ? <>
        <label className="f">Firma unvanı<input name="companyTitle" defaultValue={v("companyTitle")} /></label>
        <label className="f">Vergi no<input name="taxNumber" defaultValue={v("taxNumber")} /></label>
        <label className="f">Vergi dairesi<input name="taxOffice" defaultValue={v("taxOffice")} /></label>
      </> : null}
      <label className="f">İl<select name="city" defaultValue={v("city")} required><option value="">Seçin</option>{iller.map((x) => <option key={x}>{x}</option>)}</select></label>
      <label className="f">İlçe<input name="district" defaultValue={v("district")} required /></label>
      <label className="f">Mahalle<input name="neighborhood" defaultValue={v("neighborhood")} /></label>
      <label className="f">Cadde<input name="avenue" defaultValue={v("avenue")} /></label>
      <label className="f">Sokak<input name="street" defaultValue={v("street")} /></label>
      <label className="f">Bina no<input name="buildingNo" defaultValue={v("buildingNo")} /></label>
      <label className="f">Daire no<input name="apartmentNo" defaultValue={v("apartmentNo")} /></label>
      <label className="f wide">Adres tarifi<textarea name="addressNote" rows={2} defaultValue={v("addressNote")} /></label>
      <label className="f">Cihaz (isteğe bağlı)<input name="deviceName" defaultValue={v("deviceName")} placeholder="ör. su arıtma cihazı" /></label>
      <label className="f wide">Not<textarea name="notes" rows={2} defaultValue={v("notes")} /></label>
      {dup || init?.allowDuplicate ? <label className="f wide"><span><input type="checkbox" name="allowDuplicate" defaultChecked={!!init?.allowDuplicate} /> Aynı telefonla kaydet</span></label> : null}
      <p className="small muted wide">Müşteri numarası gönderildiğinde verilir. Bu müşteriye internetsiz satış, tahsilat, servis ve not girebilirsiniz; müşteri önce gönderilir.</p>
      <Err />
      <div className="wide"><button className="primary">Müşteriyi kaydet</button></div>
    </form>
  );
}

// ───────────────────────── Servis ─────────────────────────

function WorkOrderForm({ snap, customers, init, save }: { snap: Snapshot; customers: Cust[]; init?: Fields; save: SaveFn }) {
  const [customerId, setCustomerId] = useState(init?.customerId ?? "");
  const [serviceId, setServiceId] = useState(init?.serviceId ?? "");
  const c = customers.find((x) => x.id === customerId);
  const svc = snap.services.find((s) => s.id === serviceId);
  const { setErr, Err } = useErr();
  const v = (k: string) => init?.[k] ?? "";
  return (
    <form className="form-grid" onSubmit={async (e) => {
      e.preventDefault(); setErr(null);
      const form = e.currentTarget;
      const f = new FormData(form);
      const g = (k: string) => String(f.get(k) ?? "").trim();
      if (!customerId) return setErr("Müşteri seçin");
      if (!serviceId) return setErr("Hizmet seçin");
      if (!g("scheduledAt")) return setErr("Planlanan tarihi seçin");
      if (svc?.needsTarget && !g("targetAddressId")) return setErr("Nakil / devir için yeni montaj adresini seçin");
      const fields: Fields = { customerId, serviceId, warrantyField: "1" };
      for (const k of ["addressId", "targetAddressId", "customerDeviceId", "scheduledAt", "technicianId", "priority", "requestType", "description", "appointmentAt"]) if (g(k)) fields[k] = g(k);
      if (f.get("addServiceItem") === "on") fields.addServiceItem = "on";
      if (f.get("underWarranty") === "on") fields.underWarranty = "on";
      await save("workOrder", `${c?.name ?? ""} · ${svc?.name ?? ""}`, fields);
      form.reset(); setCustomerId(""); setServiceId("");
    }}>
      <div className="acil-secim wide" role="radiogroup" aria-label="Öncelik">
        <label className="acil-n"><input type="radio" name="priority" value="NORMAL" defaultChecked={v("priority") !== "ACIL"} /> Normal</label>
        <label className="acil-a"><input type="radio" name="priority" value="ACIL" defaultChecked={v("priority") === "ACIL"} /> Acil</label>
      </div>
      <CustPick customers={customers} value={customerId} onChange={setCustomerId} />
      {c ? (c.pending || !c.addresses.length
        ? <><input type="hidden" name="addressId" value="@primary" /><p className="small muted wide">Adres: müşterinin ana adresi.</p></>
        : <label className="f wide">Adres<select name="addressId" defaultValue={v("addressId") || c.addresses[0]?.id}>{c.addresses.map((a) => <option key={a.id} value={a.id}>{a.line}</option>)}</select></label>) : null}
      {c && c.devices.length ? <label className="f">Cihaz<select name="customerDeviceId" defaultValue={v("customerDeviceId")}><option value="">—</option>{c.devices.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}</select></label> : null}
      <label className="f">Hizmet<select value={serviceId} onChange={(e) => setServiceId(e.target.value)} required><option value="">Seçin</option>{snap.services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
      {svc?.needsTarget ? (c && !c.pending && c.addresses.length > 1
        ? <label className="f wide">Yeni montaj adresi<select name="targetAddressId" defaultValue={v("targetAddressId")}><option value="">Seçin</option>{c.addresses.map((a) => <option key={a.id} value={a.id}>{a.line}</option>)}</select></label>
        : <p className="small warn wide">Nakil servisinin yeni adresi internetsiz eklenemez; müşteride kayıtlı ikinci adres yoksa bu servisi internet gelince açın.</p>) : null}
      <label className="f">Planlanan tarih<input name="scheduledAt" type="date" defaultValue={v("scheduledAt") || today()} required /></label>
      <label className="f">Randevu (isteğe bağlı)<input name="appointmentAt" type="datetime-local" defaultValue={v("appointmentAt")} /></label>
      {snap.allow.assign ? <label className="f">Personel<select name="technicianId" defaultValue={v("technicianId")}><option value="">Merkeze (atanmamış)</option>{snap.technicians.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label> : null}
      
      <label className="f wide">Açıklama<textarea name="description" rows={2} defaultValue={v("description")} /></label>
      {svc && svc.price > 0 ? <label className="f wide"><span><input type="checkbox" name="addServiceItem" defaultChecked={init ? init.addServiceItem === "on" : true} /> Hizmet fiyatını ({tl(svc.price)}) ilk kalem yap</span></label> : null}
      <label className="f wide"><span><input type="checkbox" name="underWarranty" defaultChecked={init?.underWarranty === "on"} /> Garanti kapsamında</span></label>
      <p className="small muted wide">Servis numarası gönderildiğinde verilir; personele bildirim de o an gider.</p>
      <Err />
      <div className="wide"><button className="primary">Servisi kaydet</button></div>
    </form>
  );
}

// ───────────────────────── Not, görev ─────────────────────────

function NoteForm({ customers, init, save }: { customers: Cust[]; init?: Fields; save: SaveFn }) {
  const [customerId, setCustomerId] = useState(init?.customerId ?? "");
  const { setErr, Err } = useErr();
  return (
    <form className="form-grid" onSubmit={async (e) => {
      e.preventDefault(); setErr(null);
      const form = e.currentTarget;
      const text = String(new FormData(form).get("text") ?? "").trim();
      if (!customerId) return setErr("Müşteri seçin");
      if (!text) return setErr("Not boş olamaz");
      await save("customerNote", `${custName(customers, customerId)} · ${text.slice(0, 40)}`, { customerId, text });
      form.reset(); setCustomerId("");
    }}>
      <CustPick customers={customers} value={customerId} onChange={setCustomerId} />
      <label className="f wide">Not<textarea name="text" rows={3} defaultValue={init?.text} required /></label>
      <Err />
      <div className="wide"><button className="primary">Notu kaydet</button></div>
    </form>
  );
}

function TaskForm({ customers, init, save }: { customers: Cust[]; init?: Fields; save: SaveFn }) {
  const [customerId, setCustomerId] = useState(init?.customerId ?? "");
  const { setErr, Err } = useErr();
  const tomorrow = new Date(Date.now() + 86400000).toLocaleDateString("en-CA", { timeZone: "Europe/Istanbul" }) + "T10:00";
  return (
    <form className="form-grid" onSubmit={async (e) => {
      e.preventDefault(); setErr(null);
      const form = e.currentTarget;
      const f = new FormData(form);
      const title = String(f.get("title") ?? "").trim(), dueAt = String(f.get("dueAt") ?? "");
      if (!title) return setErr("Ne yapılacağını yazın");
      if (!dueAt) return setErr("Ne zaman yapılacağını seçin");
      await save("task", title.slice(0, 60), { title, dueAt, customerId, note: String(f.get("note") ?? "") });
      form.reset(); setCustomerId("");
    }}>
      <label className="f wide">Ne yapılacak<input name="title" defaultValue={init?.title} required /></label>
      <label className="f">Ne zaman<input name="dueAt" type="datetime-local" defaultValue={init?.dueAt ?? tomorrow} required /></label>
      <CustPick customers={customers} value={customerId} onChange={setCustomerId} optional="isteğe bağlı" />
      <label className="f wide">Not<textarea name="note" rows={2} defaultValue={init?.note} /></label>
      <p className="small muted wide">Görev size atanır.</p>
      <Err />
      <div className="wide"><button className="primary">Görevi kaydet</button></div>
    </form>
  );
}

// ───────────────────────── Stok hareketi ─────────────────────────

function StockForm({ snap, init, save }: { snap: Snapshot; init?: Fields; save: SaveFn }) {
  const [op, setOp] = useState(init?.op ?? "OUT");
  const [productId, setProductId] = useState(init?.productId ?? "");
  const [wh, setWh] = useState(init?.warehouseId ?? snap.warehouses[0]?.id ?? "");
  const [q, setQ] = useState("");
  const { setErr, Err } = useErr();
  const p = snap.products.find((x) => x.id === productId);
  const lvl = (w: string) => snap.levels.filter((l) => l.p === productId && l.w === w).reduce((a, l) => a + l.q, 0);
  const hits = useMemo(() => {
    const t = q.trim(); if (!t) return [];
    const f = fold(t);
    return snap.products.filter((x) => x.barcode === t || x.code === t || fold(x.name).includes(f)).slice(0, 25);
  }, [q, snap.products]);
  return (
    <form className="form-grid" onSubmit={async (e) => {
      e.preventDefault(); setErr(null);
      const form = e.currentTarget;
      const f = new FormData(form);
      const g = (k: string) => String(f.get(k) ?? "").trim();
      const qty = num(g("quantity"));
      if (!p) return setErr("Ürün seçin");
      if (!wh) return setErr("Depo seçin");
      if (!(qty > 0)) return setErr("Miktar sıfırdan büyük olmalı");
      if (op === "TRANSFER" && (!g("toWarehouseId") || g("toWarehouseId") === wh)) return setErr("Farklı bir hedef depo seçin");
      const fields: Fields = { op, productId: p.id, warehouseId: wh, quantity: String(qty), owner: "FIRMA" };
      for (const k of ["toWarehouseId", "unitCost", "note", "serials"]) if (g(k)) fields[k] = g(k);
      const whName = (id: string) => snap.warehouses.find((w) => w.id === id)?.name ?? "";
      await save("stock", `${{ IN: "Giriş", OUT: "Çıkış", TRANSFER: "Transfer" }[op]} · ${p.name} × ${qty} · ${whName(wh)}${op === "TRANSFER" ? ` → ${whName(g("toWarehouseId"))}` : ""}`, fields);
      form.reset(); setProductId("");
    }}>
      <label className="f">İşlem<select value={op} onChange={(e) => setOp(e.target.value)}><option value="IN">Stok girişi</option><option value="OUT">Stok çıkışı</option><option value="TRANSFER">Depolar arası transfer</option></select></label>
      {p ? <div className="wide">Ürün: <b>{p.name}</b> {p.code ? <span className="small muted">{p.code}</span> : null} <button type="button" className="sm" onClick={() => setProductId("")}>Değiştir</button></div> : <>
        <label className="f wide">Ürün<input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ad, stok kodu ya da barkod" /></label>
        {hits.length ? <div className="cd-list wide">{hits.map((x) => <button type="button" key={x.id} onClick={() => { setProductId(x.id); setQ(""); }}><b>{x.name}</b> <span className="small muted">{x.code ?? ""}</span></button>)}</div> : null}
      </>}
      <label className="f">{op === "TRANSFER" ? "Çıkan depo" : "Depo"}<select value={wh} onChange={(e) => setWh(e.target.value)}>{snap.warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></label>
      {op === "TRANSFER" ? <label className="f">Giren depo<select name="toWarehouseId" defaultValue={init?.toWarehouseId ?? ""}><option value="">Seçin</option>{snap.warehouses.filter((w) => w.id !== wh).map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></label> : null}
      <label className="f">Miktar{p?.unit ? ` (${p.unit})` : ""}<input name="quantity" inputMode="decimal" defaultValue={init?.quantity} required /></label>
      {op === "IN" ? <label className="f">Birim maliyet (isteğe bağlı)<input name="unitCost" inputMode="decimal" defaultValue={init?.unitCost} /></label> : null}
      {p?.track ? <label className="f wide">Seri / lot numaraları<input name="serials" defaultValue={init?.serials} placeholder="Virgülle ayırın" /></label> : null}
      <label className="f wide">Açıklama<input name="note" defaultValue={init?.note} /></label>
      {p && wh ? <p className="small muted wide">Son bilinen miktar bu depoda: {lvl(wh).toLocaleString("tr-TR")}. Stok, gönderildiği an yeniden kontrol edilir.</p> : null}
      <Err />
      <div className="wide"><button className="primary">Hareketi kaydet</button></div>
    </form>
  );
}
