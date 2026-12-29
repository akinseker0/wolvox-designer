"use client";
import { useState, useTransition } from "react";
import { createBulkWorkOrders, previewBulkWorkOrders } from "@/app/actions/workorders";
import { Submit } from "@/components/client";
import { readTableFile } from "@/lib/sheetRead";
import { FEATURES } from "@/lib/features";
import { KeepForm } from "@/components/keep-form";

type Row = { ad: string; tel: string; il: string; ilce: string; adres: string; hizmet: string; tarih: string; aciklama: string; firma: string };
type Preview = Awaited<ReturnType<typeof previewBulkWorkOrders>>;
type Ok = Extract<Preview, { rows: unknown }>;

const key = (s: string) => s.trim().toLocaleLowerCase("tr");

/** Toplu servis: dosya → önizleme (yeni / kayıtlı müşteri, tanımsız hizmet, sarı "Firma eşleştirme") → oluştur. */
export function BulkWo({ techs, users, meId, companyName }: { techs: { id: string; name: string }[]; users: { id: string; name: string }[]; meId: string; companyName: string }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [prev, setPrev] = useState<Ok | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [firmMap, setFirmMap] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();

  function check(next: Row[], map: Record<string, string>) {
    start(async () => {
      const r = await previewBulkWorkOrders(next, map);
      if ("error" in r) { setErr(r.error ?? "Önizleme yapılamadı"); setPrev(null); } else { setErr(null); setPrev(r); }
    });
  }
  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const all = await readTableFile(f);
    const body = /ad/i.test((all[0] ?? []).join(" ")) ? all.slice(1) : all;
    const next = body.map((r) => ({ ad: r[0] ?? "", tel: r[1] ?? "", il: r[2] ?? "", ilce: r[3] ?? "", adres: r[4] ?? "", hizmet: r[5] ?? "", tarih: r[6] ?? "", aciklama: r[7] ?? "", firma: r[8] ?? "" })).filter((r) => r.ad.trim() || r.tel.trim());
    setRows(next); setFirmMap({}); setPrev(null);
    if (next.length) check(next, {});
  }
  function mapFirm(firm: string, v: string) {
    const m = { ...firmMap };
    if (v) m[key(firm)] = v; else delete m[key(firm)];
    setFirmMap(m);
    check(rows, m);
  }

  const bad = prev ? prev.rows.filter((x) => x.errors.length).length : 0;
  const newCount = prev ? prev.rows.filter((x) => !x.customer).length : 0;
  // eşleşmeyen firmalar: önizlemenin bildirdikleri + bu sayfada eşleştirilenler (listeden düşmesin)
  const firms = prev ? [...new Set([...prev.unmatchedFirms, ...rows.map((r) => r.firma.trim()).filter((f) => f && firmMap[key(f)])])] : [];

  return (
    <KeepForm action={createBulkWorkOrders}>
      <input type="file" accept=".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={onFile} />
      {err ? <p className="flash err">{err}</p> : null}
      {pending ? <p className="small muted">Satırlar kontrol ediliyor…</p> : null}
      {FEATURES.partner && prev && firms.length ? (
        <div className="card" style={{ background: "var(--warn-c)", color: "var(--on-warn-c)", margin: "10px 0" }}>
          <b>Firma eşleştirme</b>
          <p className="small muted">Bu firma adları tanımlı partnerlerle eşleşmedi. Her biri için bir partner ya da kendi müşterimiz seçin. Kayıtlı müşterilerde firma değişmez.</p>
          {firms.map((f) => (
            <label key={f} className="f">{f}
              <select value={firmMap[key(f)] ?? ""} onChange={(e) => mapFirm(f, e.target.value)}>
                <option value="">Seçin</option>
                <option value="SELF">{companyName} (kendi müşterimiz)</option>
                {prev.partners.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
          ))}
        </div>
      ) : null}
      {rows.length && prev ? (
        <>
          <p className="small">{rows.length} satır · {newCount} yeni müşteri açılacak{bad ? <> · <b style={{ color: "var(--bad)" }}>{bad} satırda sorun var</b></> : null}</p>
          <div style={{ maxHeight: 420, overflow: "auto", margin: "10px 0" }}>
            <table><thead><tr><th>#</th><th>Adı Soyadı</th><th>Telefon</th><th>Müşteri</th><th>İlçe / il</th><th>Hizmet</th><th>Planlanan</th>{FEATURES.partner ? <th>Firma</th> : null}<th>Sorun</th></tr></thead>
              <tbody>{rows.slice(0, 500).map((r, i) => {
                const p = prev.rows[i];
                return (
                  <tr key={i} style={p?.errors.length ? { background: "var(--bad-c)" } : undefined}>
                    <td>{i + 1}</td><td>{r.ad}</td><td>{r.tel}</td>
                    <td>{p?.customer ? <span className="small">Kayıtlı: {p.customer}</span> : <span className="small muted">Yeni</span>}</td>
                    <td>{r.ilce} / {r.il}</td>
                    <td>{p?.service ?? <span style={{ color: "var(--bad)" }}>{r.hizmet || "—"}</span>}</td>
                    <td>{p?.date ?? r.tarih}</td>
                    {FEATURES.partner ? <td style={r.firma && !p?.firmMatched ? { background: "var(--warn-c)" } : undefined}>{r.firma || "—"}</td> : null}
                    <td className="small">{p?.errors.join("; ")}</td>
                  </tr>
                );
              })}</tbody>
            </table>
            {rows.length > 500 ? <p className="small muted">İlk 500 satır gösteriliyor; tümü kontrol edildi.</p> : null}
          </div>
          <input type="hidden" name="rows" value={JSON.stringify(rows)} />
          <input type="hidden" name="firmMap" value={JSON.stringify(firmMap)} />
          <div className="inline">
            <label className="f">Personel (hepsine)<select name="technicianId" defaultValue=""><option value="">Atanmamış (merkez)</option>{techs.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
            <label className="f">Satıcı (hepsine)<select name="sellerId" defaultValue={meId}><option value="NONE">Yok</option>{users.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
            {bad > 0 || pending ? <button className="primary" type="button" disabled>{rows.length} servisi oluştur</button> : <Submit className="primary">{rows.length} servisi oluştur</Submit>}
          </div>
        </>
      ) : null}
    </KeepForm>
  );
}
