"use client";
// Fatura tasarımı > XSLT kod ekranı: solda şablon kodu, sağda örnek faturaya uygulanmış hâli (kaydetmeden yenilenir).
// Önizleme ayrı bir çerçevede (motor) çizilir: lib/einvoice/xsltEngine.ts. Bu bileşen yalnız metni ve örnek faturayı oraya yollar.
// [MÜŞTERİ 2026-12-18] Birden fazla tasarım kaydedilir ("Tasarımlar" düğmesi); biri faturada kullanılır. Telefonda kod gösterilmez.
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Submit } from "@/components/client";
import { useAppDialog, type Ask } from "@/components/app-dialog";
import { useRouter } from "next/navigation";
import { checkXslt, lineOf } from "@/lib/einvoice/xsltCheck";
import { FIRMA_LOGO, fillLogo } from "@/lib/einvoice/xsltKeys";
import { nbsp } from "@/lib/format";
import { KeepForm } from "@/components/keep-form";

const BASE = "/ayarlar/fatura-tasarimi";
export type Belge = "fatura" | "earsiv" | "irsaliye" | "servis";
const SAMPLES: Record<Belge, Record<string, string>> = {
  fatura: { earsiv: "e-Arşiv fatura", internet: "e-Arşiv, internet satışı", efatura: "e-Fatura" },
  earsiv: { earsiv: "e-Arşiv fatura", internet: "e-Arşiv, internet satışı" },
  irsaliye: { arac: "e-İrsaliye, kendi aracımızla", kargo: "e-İrsaliye, kargo ile" },
  servis: { saha: "Servis fişi, saha servisi", atolye: "Servis fişi, atölyeye gelen cihaz" },
};
// Önizlemede görünmesi beklenen örnek değerler (ubl/route.ts ve lib/serviceDoc.ts ile aynı)
const SAMPLE_NO: Record<string, string> = { earsiv: "ORN2026000000123", internet: "ORN2026000000123", efatura: "ORN2026000000124", arac: "ORN2026000000125", kargo: "ORN2026000000125", saha: "20260123", atolye: "20260124" };
/** Belgeye göre metinler ve adres eki. base: tasarım seçilmezse kullanılan (e-Arşivde faturanınki). */
const TXT: Record<Belge, { on: string; On: string; q: string; doc: string; noun: string; base: string }> = {
  fatura: { on: "faturada", On: "Faturada", q: "", doc: "fatura", noun: "fatura", base: "Hazır şablon" },
  earsiv: { on: "e-Arşivde", On: "e-Arşivde", q: "belge=earsiv&", doc: "earsiv", noun: "fatura", base: "Faturanın tasarımı" },
  irsaliye: { on: "e-İrsaliyede", On: "e-İrsaliyede", q: "belge=irsaliye&", doc: "irsaliye", noun: "irsaliye", base: "Hazır şablon" },
  servis: { on: "servis fişinde", On: "Servis fişinde", q: "belge=servis&", doc: "servis", noun: "servis fişi", base: "Hazır şablon" },
};
const SAMPLE_ETTN = "00000000-0000-4000-8000-000000000000";

/** Tarayıcının XML hata metninden kalıp cümleleri ayıklar (Chrome / Firefox / Safari). */
function parserText(s: string | null): string {
  return (s ?? "").replace(/This page contains the following errors:|Below is a rendering of the page up to the first error\.?/g, "").replace(/\s+/g, " ").trim();
}

export type DesignRow = { id: string; name: string; updatedAt: string; updatedBy?: string };
// Kaydet gönderilmeden önce kod burada saklanır; sunucu reddedip sayfa yenilenirse düzenleyiciye geri konur (kod kaybolmaz).
const BACKUP = "sonka.xslt.taslak"; // belgeye göre sonuna .irsaliye eklenir
type Act = (fd: FormData) => Promise<void>;
const PHONE_MQ = "(max-width: 760px) and (pointer: coarse)";
/** [2026-12-21] "Logo ekle": seçilen resim data: adresine çevrilir (png / jpg 600 px'e küçültülür; svg olduğu gibi, en çok 200 KB). */
const LOGO_MAX_PX = 600, LOGO_MAX_BYTES = 400_000;
async function imageToDataUri(file: File): Promise<string> {
  const read = (f: Blob) => new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = () => rej(new Error("Dosya okunamadı")); r.readAsDataURL(f); });
  if (file.type === "image/svg+xml") {
    if (file.size > 200_000) throw new Error("SVG en çok 200 KB olabilir");
    return read(file);
  }
  if (file.type !== "image/png" && file.type !== "image/jpeg") throw new Error("Logo PNG, JPG ya da SVG olmalı");
  if (file.size > 10_000_000) throw new Error("Resim çok büyük (en çok 10 MB)");
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error("Resim açılamadı")); i.src = url; });
    const k = Math.min(1, LOGO_MAX_PX / Math.max(img.naturalWidth, img.naturalHeight));
    if (k === 1 && file.size <= LOGO_MAX_BYTES * 0.7) return read(file);
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    let out = c.toDataURL(file.type === "image/png" ? "image/png" : "image/jpeg", 0.85);
    if (out.length > LOGO_MAX_BYTES) out = c.toDataURL("image/jpeg", 0.75);
    if (out.length > LOGO_MAX_BYTES) throw new Error("Logo küçültüldükten sonra da çok büyük; daha küçük bir resim seçin");
    return out;
  } finally { URL.revokeObjectURL(url); }
}
const logoTag = (src: string) => `<img src="${src}" alt="Logo" style="max-height:70px;max-width:180px"/>`;

const fmtDate = (iso: string) => { try { return nbsp(new Date(iso).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" })); } catch { return ""; } };

/** Telefon boyutunda dokunmatik ekran: kod gösterilmez (sunucu da telefonu ayrıca engeller). */
function usePhone(): boolean {
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const m = window.matchMedia(PHONE_MQ);
    const on = () => setPhone(m.matches);
    on();
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return phone;
}

/** "Tasarımlar" listesi: aç, faturada kullan, adını değiştir, sil. Hazır şablon silinemez. */
function DesignList({ designs, activeId, openId, opAction, leave, belge, ask }: { designs: DesignRow[]; activeId: string | null; openId: string | null; opAction: Act; leave: (e: React.MouseEvent<HTMLAnchorElement>) => void; belge: Belge; ask: Ask }) {
  const T = TXT[belge];
  // [2026-12-21] Ad sorma ve silme onayı uygulamanın kendi penceresiyle (tarayıcının prompt / confirm penceresi yerine)
  const rename = async (e: React.MouseEvent<HTMLButtonElement>, d: DesignRow) => {
    const f = e.currentTarget.form;
    const name = await ask.prompt({ title: "Tasarımın adını değiştir", label: "Yeni ad", value: d.name, ok: "Kaydet" });
    if (!name || name === d.name || !f) return;
    (f.elements.namedItem("ad") as HTMLInputElement).value = name;
    (f.elements.namedItem("islem") as HTMLInputElement).value = "ad";
    f.requestSubmit();
  };
  const remove = async (e: React.MouseEvent<HTMLButtonElement>, name: string, isActive: boolean) => {
    const f = e.currentTarget.form;
    const ok = await ask.confirm({ title: `"${name}" tasarımı silinsin mi?`, text: isActive ? `${T.On} yine ${T.base.toLocaleLowerCase("tr-TR")} kullanılır.` : "Silinen tasarım geri gelmez.", ok: "Sil", danger: true });
    if (!ok || !f) return;
    (f.elements.namedItem("islem") as HTMLInputElement).value = "sil";
    f.requestSubmit();
  };
  const row = (id: string, name: string, sub: string, isActive: boolean, own: boolean) => (
    <li key={id} className="xslt-design" style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", padding: "6px 0", borderBottom: "1px solid var(--line, #eee)" }}>
      <span style={{ flex: "1 1 200px" }}>
        <b>{name}</b>{isActive ? <span className="badge" style={{ marginLeft: 6 }}>{T.On} kullanılıyor</span> : null}{(own ? id : null) === openId || (!own && openId === null) ? <span className="small muted" style={{ marginLeft: 6 }}>(açık)</span> : null}
        <span className="small muted" style={{ display: "block" }}>{sub}</span>
      </span>
      <Link className="btn small" href={`${BASE}?${T.q}tasarim=${id}#xslt-kod`} onClick={leave}>Aç</Link>
      <KeepForm action={opAction} style={{ display: "contents" }}>
        <input type="hidden" name="belge" value={belge} />
        <input type="hidden" name="tasarimId" value={id} />
        <input type="hidden" name="islem" defaultValue="" />
        <input type="hidden" name="ad" defaultValue="" />
        {!isActive ? <Submit className="btn small" name="op" value="aktif">{T.On} kullan</Submit> : null}
        {own ? <button type="button" className="btn small" onClick={(e) => void rename(e, { id, name, updatedAt: "" })}>Adını değiştir</button> : null}
        {own ? <button type="button" className="btn small danger" onClick={(e) => void remove(e, name, isActive)}>Sil</button> : null}
      </KeepForm>
    </li>
  );
  return (
    <ul className="xslt-designs" style={{ listStyle: "none", padding: 0, margin: "0 0 12px" }}>
      {row("varsayilan", T.base, belge === "earsiv" ? "Faturada kullanılan tasarım (XSLT tasarımı ya da hazır şablon); silinemez" : belge === "fatura" ? "\"Hazır şablon kullan\" ekranındaki seçeneklerle üretilir; silinemez" : "Sonka'nın hazır şablonu; silinemez", activeId === null, false)}
      {designs.map((d) => row(d.id, d.name, `Son kayıt ${fmtDate(d.updatedAt)}${d.updatedBy ? ` · ${d.updatedBy}` : ""}`, d.id === activeId, true))}
    </ul>
  );
}

type Msg = { type: "hazir" } | { type: "motor-hata"; error: string } | { type: "sonuc"; id: number; ok: boolean; error?: string; ms?: number; text?: string; karekod?: boolean };

export function XsltEditor({ saved, designs, activeId, openId, openName, openVersion, saveAction, opAction, belge = "fatura", firmaLogo = null }: {
  saved: string | null; designs: DesignRow[]; activeId: string | null; openId: string | null; openName: string; openVersion: string; saveAction: Act; opAction: Act; belge?: Belge; firmaLogo?: string | null;
}) {
  const T = TXT[belge];
  const backupKey = belge === "fatura" ? BACKUP : `${BACKUP}.${belge}`;
  const phone = usePhone();
  const [dialog, ask] = useAppDialog();
  const router = useRouter();
  const [text, setText] = useState<string>(saved ?? "");
  const [base, setBase] = useState<string>(saved ?? "");
  const [showList, setShowList] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const [loading, setLoading] = useState(!saved);
  const [sample, setSample] = useState(Object.keys(SAMPLES[belge])[0]);
  const [xml, setXml] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [info, setInfo] = useState("");
  const frame = useRef<HTMLIFrameElement>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const seq = useRef(0);

  // Kayıtlı şablon yoksa tasarım ayarlarından üretileni yükle
  const loadDefault = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch(`${BASE}/xslt?${T.q}varsayilan=1`, { cache: "no-store" });
      if (!r.ok) throw new Error(String(r.status));
      const t = await r.text();
      setText(t);
      if (!saved) setBase(t);
    } catch {
      setErrors([`${T.base} kodu yüklenemedi; sayfayı yenileyin`]);
    } finally {
      setLoading(false);
    }
  }, [saved, T.q, T.base]);
  useEffect(() => { if (!saved && !phone) void loadDefault(); }, [saved, phone, loadDefault]);

  // [MADDE 4] Kayıt sunucuda reddedildiyse (sayfa ?hata ile döner) gönderilen kod geri yüklenir
  const restored = useRef(false);
  useEffect(() => {
    if (loading || restored.current) return;
    restored.current = true;
    let b: { id?: string | null; text?: string } | null = null;
    try { b = JSON.parse(sessionStorage.getItem(backupKey) ?? "null"); sessionStorage.removeItem(backupKey); } catch { b = null; }
    if (b && typeof b.text === "string" && (b.id ?? null) === (openId ?? null) && new URLSearchParams(location.search).has("hata")) setText(b.text);
  }, [loading, openId, backupKey]);

  useEffect(() => {
    let off = false;
    setXml(null);
    fetch(`${BASE}/ubl?${T.q}ornek=${sample}`, { cache: "no-store", headers: { "x-sonka-onizleme": "1" } }).then((r) => (r.ok ? r.text() : Promise.reject(r.status))).then((x) => { if (!off) setXml(x); }, () => { if (!off) setErrors([`Örnek ${T.noun} yüklenemedi; sayfayı yenileyin`]); });
    return () => { off = true; };
  }, [sample, T.q, T.noun]);

  // Motordan gelen sonuçlar
  useEffect(() => {
    const on = (ev: MessageEvent) => {
      if (ev.origin !== location.origin || ev.source !== frame.current?.contentWindow) return;
      const m = ev.data as Msg;
      if (m?.type === "hazir") setReady(true);
      else if (m?.type === "motor-hata") setErrors([`Önizleme motoru yüklenemedi: ${m.error}`]);
      else if (m?.type === "sonuc" && m.id === seq.current) {
        if (!m.ok) { setErrors([m.error ?? "Şablon çalıştırılamadı"]); setInfo(""); return; }
        setErrors([]);
        const out = m.text ?? "";
        const extra = [
          !out.includes(SAMPLE_NO[sample]) && `Çıktıda ${T.noun} numarası görünmüyor`,
          belge !== "servis" && !out.includes(SAMPLE_ETTN) && "Çıktıda ETTN görünmüyor",
          (belge === "fatura" || belge === "earsiv") && !m.karekod && "Çıktıda karekod alanı (id=\"karekod\") yok",
        ].filter((x): x is string => !!x);
        setWarnings((w) => [...w.filter((x) => !x.startsWith("Çıktıda")), ...extra]);
        setInfo(`Önizleme ${m.ms} ms`);
      }
    };
    window.addEventListener("message", on);
    // [MADDE 4] Çerçeve bu dinleyiciden önce hazır olduysa "hazir" mesajı kaçmıştır: sor (Safari'de önizleme hiç başlamıyordu)
    frame.current?.contentWindow?.postMessage({ type: "hazirmi" }, location.origin);
    return () => window.removeEventListener("message", on);
  }, [sample, belge, T.noun]);

  // Her değişiklikte (yarım saniye sonra) denetle ve önizlemeyi yenile
  useEffect(() => {
    if (loading) return;
    const t = setTimeout(() => {
      const c = checkXslt(text, belge);
      setWarnings(c.warnings);
      if (c.errors.length) { setErrors(c.errors); setInfo(""); return; }
      const parsed = new DOMParser().parseFromString(text, "application/xml");
      const pe = parsed.getElementsByTagName("parsererror")[0];
      if (pe) { setErrors([`XML hatası: ${parserText(pe.textContent)}`]); setInfo(""); return; }
      if (!ready || !xml) return;
      seq.current += 1;
      // Firma logosu yer tutucusu önizlemede güncel logoyla doldurulur (kayıtta yer tutucu kalır)
      frame.current?.contentWindow?.postMessage({ type: "xslt", id: seq.current, xslt: fillLogo(text, firmaLogo), xml }, location.origin);
    }, 500);
    return () => clearTimeout(t);
  }, [text, xml, ready, loading, belge, firmaLogo]);

  // İmlecin olduğu yere yazar (seçili metin varsa yerine)
  const insertAtCursor = (s: string) => {
    const el = area.current;
    const a = el ? el.selectionStart : text.length, b = el ? el.selectionEnd : text.length;
    setText(text.slice(0, a) + s + text.slice(b));
    requestAnimationFrame(() => { if (el) { el.focus(); el.setSelectionRange(a + s.length, a + s.length); } });
  };
  const fileInput = useRef<HTMLInputElement>(null);
  const onLogoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    try { insertAtCursor(logoTag(await imageToDataUri(f))); setInfo("Logo eklendi"); }
    catch (err) { setErrors([err instanceof Error ? err.message : "Logo eklenemedi"]); }
  };

  // Hata metnindeki satır numarasına git
  const goLine = (msg: string) => {
    const m = /(?:satır|line(?: number)?)\s*(\d+)/i.exec(msg);
    const el = area.current;
    if (!m || !el) return;
    const n = Number(m[1]);
    let i = 0;
    for (let k = 1; k < n && i >= 0; k++) i = text.indexOf("\n", i) + 1;
    el.focus();
    el.setSelectionRange(i, Math.max(i, text.indexOf("\n", i)));
    el.scrollTop = Math.max(0, (n - 5) * 18);
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([text], { type: "application/xml" }));
    const a = document.createElement("a");
    a.href = url; a.download = `sonka-${T.doc}.xslt`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const lines = text ? lineOf(text, text.length) : 1;
  const blocked = loading || errors.length > 0;
  const dirty = !loading && text !== base;
  const leave = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!dirty) return;
    e.preventDefault();
    const href = e.currentTarget.getAttribute("href") ?? BASE;
    void ask.confirm({ title: "Kaydedilmemiş değişiklikler kaybolacak", text: "Devam edilsin mi?", ok: "Devam et", danger: true }).then((ok) => { if (ok) router.push(href); });
  };

  // Kaydet / Farklı kaydet: ad sorulur, uyarı varsa onay alınır, form gönderilir
  const submit = async (mod: "kaydet" | "farkli") => {
    const f = form.current;
    if (!f || blocked) return;
    let name = "";
    if (mod === "farkli") {
      name = (await ask.prompt({ title: openId ? "Farklı kaydet" : "Yeni tasarım olarak kaydet", label: "Yeni tasarımın adı", value: openId ? `${openName} (kopya)` : `Tasarım ${designs.length + 1}`, ok: "Kaydet" })) ?? "";
      if (!name) return;
    }
    if (warnings.length && !(await ask.confirm({ title: "Şablonda uyarılar var", text: <>{warnings.map((w) => <div key={w}>{w}</div>)}<div style={{ marginTop: 6 }}>Yine de kaydedilsin mi?</div></>, ok: "Kaydet" }))) return;
    (f.elements.namedItem("mod") as HTMLInputElement).value = mod;
    (f.elements.namedItem("ad") as HTMLInputElement).value = name;
    try { sessionStorage.setItem(backupKey, JSON.stringify({ id: openId ?? null, text })); } catch { /* yer yoksa yedeksiz gönderilir */ }
    f.requestSubmit();
  };

  if (phone) return <p className="flash">XSLT kodu ve fatura tasarımları telefondan açılmaz ve değiştirilemez; bilgisayardan açın.</p>;
  return (
    <div className="xslt-ed">
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginBottom: 8 }}>
        <button type="button" className="btn" aria-expanded={showList} onClick={() => setShowList((v) => !v)}>Tasarımlar ({designs.length + 1})</button>
        <span>Açık: <b>{openName}</b>{(openId ?? null) === activeId ? <span className="badge" style={{ marginLeft: 6 }}>{T.On} kullanılıyor</span> : null}{dirty ? <span className="small muted" style={{ marginLeft: 6 }}>· kaydedilmedi</span> : null}</span>
        <Link className="btn small" href={`${BASE}?${T.q}tasarim=varsayilan#xslt-kod`} onClick={leave} style={{ marginLeft: "auto" }}>Yeni tasarım</Link>
      </div>
      {showList ? <DesignList designs={designs} activeId={activeId} openId={openId} opAction={opAction} leave={leave} belge={belge} ask={ask} /> : null}
      {dialog}
      <div className="grid g2" style={{ alignItems: "start" }}>
        <form ref={form} action={saveAction}>
          <input type="hidden" name="belge" value={belge} />
          <input type="hidden" name="tasarimId" value={openId ?? ""} />
          <input type="hidden" name="surum" value={openVersion} />
          <input type="hidden" name="acikAd" value={openId ? openName : ""} />
          <input type="hidden" name="mod" defaultValue="kaydet" />
          <input type="hidden" name="ad" defaultValue="" />
          <textarea
            ref={area}
            name="xslt"
            value={loading ? "Yükleniyor…" : text}
            onChange={(e) => setText(e.target.value)}
            readOnly={loading}
            spellCheck={false}
            wrap="off"
            aria-label="XSLT kodu"
            style={{ width: "100%", height: 640, fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace", fontSize: 12.5, lineHeight: "18px", whiteSpace: "pre", tabSize: 2 }}
          />
          <div className="small muted" style={{ margin: "4px 0 8px" }}>{lines} satır · {Math.round(text.length / 1000)} KB{openId ? " · kayıtlı tasarım" : ` · ${T.base.toLocaleLowerCase("tr-TR")} kodu`}</div>
          {errors.length ? (
            <div className="flash err" role="alert">{errors.map((e) => <div key={e}>{e} {/(satır|line(?: number)?)\s*\d+/i.test(e) ? <button type="button" className="btn small" onClick={() => goLine(e)}>Satıra git</button> : null}</div>)}</div>
          ) : null}
          {warnings.length ? <div className="flash" style={{ background: "var(--warn-bg, #fff7e6)", color: "inherit" }}>{warnings.map((w) => <div key={w}>Uyarı: {w}</div>)}</div> : null}
          {!openId || openId !== activeId ? <label className="small" style={{ display: "block", margin: "0 0 8px" }}><input type="checkbox" name="aktif" value="1" defaultChecked={!openId && activeId === null && designs.length === 0} /> Kaydedince {T.on} bu tasarımı kullan</label> : null}
          <div className="actions" style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            {openId ? <button type="button" className="primary" disabled={blocked} title={blocked ? "Önce hataları düzeltin" : undefined} onClick={() => void submit("kaydet")}>Kaydet</button> : null}
            <button type="button" className={openId ? "btn" : "primary"} disabled={blocked} title={blocked ? "Önce hataları düzeltin" : undefined} onClick={() => void submit("farkli")}>{openId ? "Farklı kaydet" : "Yeni tasarım olarak kaydet"}</button>
            <button type="button" className="btn" onClick={download} disabled={loading}>İndir</button>
            <button type="button" className="btn" disabled={loading} title="Resmi seçin; imlecin olduğu yere gömülü resim satırı yazılır" onClick={() => fileInput.current?.click()}>Logo ekle</button>
            <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/svg+xml" hidden onChange={onLogoFile} />
            <button type="button" className="btn" disabled={loading} title={`İmlecin olduğu yere ${FIRMA_LOGO} yazılır; belge çizilirken ve gönderilirken Ayarlar > Genel'deki güncel firma logosu konur`} onClick={() => insertAtCursor(logoTag(FIRMA_LOGO))}>Firma logosunu ekle</button>
            <button type="button" className="btn" onClick={() => void ask.confirm({ title: `Düzenleyicideki kod, ${belge === "earsiv" ? "faturanın tasarımının" : "hazır şablonun"} koduyla değiştirilsin mi?`, text: "Kaydetmeden kalıcı olmaz.", ok: "Değiştir" }).then((ok) => { if (ok) void loadDefault(); })}>{belge === "earsiv" ? "Faturanın tasarımını yükle" : "Hazır şablonun kodunu yükle"}</button>
          </div>
        </form>
        <div>
          <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6 }}>
            <label className="small">Örnek <select value={sample} onChange={(e) => setSample(e.target.value)}>{Object.entries(SAMPLES[belge]).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
            <span className="small muted">{info}</span>
          </div>
          <iframe ref={frame} src={`${BASE}/motor`} onLoad={() => frame.current?.contentWindow?.postMessage({ type: "hazirmi" }, location.origin)} title="XSLT önizlemesi" style={{ width: "100%", height: 640, border: "1px solid var(--line, #ddd)", background: "#fff" }} />
        </div>
      </div>
    </div>
  );
}
