"use client";
import { useState } from "react";
import { partnerBulkWorkOrders } from "@/app/actions/partnerPortal";
import { Submit } from "@/components/client";
import { readTableFile } from "@/lib/sheetRead";
import { KeepForm } from "@/components/keep-form";

type Row = { ad?: string; tel?: string; il?: string; ilce?: string; adres?: string; hizmet?: string; tarih?: string; aciklama?: string };

export function PartnerBulk({ services }: { services: string[] }) {
  const [rows, setRows] = useState<Row[]>([]);
  const known = new Set(services.map((s) => s.toLocaleLowerCase("tr")));
  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const all = await readTableFile(f);
    const head = (all[0] ?? []).map((h) => h.toLocaleLowerCase("tr").trim());
    const hasHead = head.some((h) => /ad|telefon|hizmet/.test(h));
    const idx = (re: RegExp, def: number) => { const i = head.findIndex((h) => re.test(h)); return hasHead ? i : def; };
    const iAd = idx(/^ad|müşteri/, 0), iTel = idx(/tel/, 1), iIl = idx(/^il$|^il /, 2), iIlce = idx(/ilçe/, 3), iAdres = idx(/adres/, 4), iHiz = idx(/hizmet/, 5), iTar = idx(/tarih/, 6), iAc = idx(/açıklama|not/, 7);
    const at = (r: string[], i: number) => (i >= 0 ? (r[i] ?? "").trim() || undefined : undefined);
    setRows((hasHead ? all.slice(1) : all).map((r) => ({ ad: at(r, iAd), tel: at(r, iTel), il: at(r, iIl), ilce: at(r, iIlce), adres: at(r, iAdres), hizmet: at(r, iHiz), tarih: at(r, iTar), aciklama: at(r, iAc) })).filter((r) => r.ad || r.tel || r.hizmet));
  }
  const bad = rows.filter((r) => !r.hizmet || !known.has(r.hizmet.toLocaleLowerCase("tr"))).length;
  return (
    <KeepForm action={partnerBulkWorkOrders}>
      <div className="inline">
        <input type="file" accept=".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={onFile} />
        <a className="btn" href="/ortak/toplu/ornek">Örnek Excel</a>
      </div>
      {rows.length ? (
        <>
          <div style={{ maxHeight: 360, overflow: "auto", margin: "10px 0" }}>
            <table className="t"><thead><tr><th>Satır</th><th>Ad soyad</th><th>Telefon</th><th>İl / ilçe</th><th>Hizmet</th><th>Tarih</th><th>Açıklama</th></tr></thead>
              <tbody>{rows.slice(0, 500).map((r, i) => { const ok = !!r.hizmet && known.has(r.hizmet.toLocaleLowerCase("tr")); return <tr key={i}><td>{i + 2}</td><td>{r.ad ?? ""}</td><td>{r.tel ?? ""}</td><td>{[r.il, r.ilce].filter(Boolean).join(" / ")}</td><td style={ok ? undefined : { color: "var(--bad)" }}>{r.hizmet ?? "boş"}</td><td>{r.tarih ?? "bugün"}</td><td>{r.aciklama ?? ""}</td></tr>; })}</tbody>
            </table>
          </div>
          {bad ? <p className="small" style={{ color: "var(--bad)" }}>{bad} satırda hizmet adı tanınmadı. Hizmet adları: {services.join(", ")}</p> : null}
          <input type="hidden" name="rows" value={JSON.stringify(rows)} />
          {bad ? <button className="primary" disabled>{rows.length} servisi ekle</button> : <Submit className="primary">{rows.length} servisi ekle</Submit>}
        </>
      ) : <p className="small muted">Sütunlar: Ad soyad, Telefon, İl, İlçe, Adres, Hizmet, Tarih (gg.aa.yyyy, boşsa bugün), Açıklama. Telefon sizin bir müşterinizle eşleşirse servis o müşteriye açılır; eşleşmezse yeni müşteri açılır (ad, il ve ilçe gerekir). Bir satırda sorun varsa dosyanın hiçbiri kaydedilmez.</p>}
    </KeepForm>
  );
}
