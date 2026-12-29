"use client";
import { useState } from "react";
import { importEarnings } from "@/app/actions/finance";
import { Submit } from "@/components/client";
import { readTableFile, trNum } from "@/lib/sheetRead";
import { KeepForm } from "@/components/keep-form";

type Row = { date?: string; person?: string; type?: string; orderNo?: string; note?: string; amount: number; status?: string };

/** Hakediş Excel'i: Excel'e aktar çıktısındaki sütunlar ya da örnek dosya */
export function EarningImport() {
  const [rows, setRows] = useState<Row[]>([]);
  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const all = await readTableFile(f);
    const head = (all[0] ?? []).map((h) => h.toLocaleLowerCase("tr").trim());
    const hasHead = head.some((h) => /personel|tutar/.test(h));
    const idx = (re: RegExp, def: number) => { const i = head.findIndex((h) => re.test(h)); return hasHead ? i : def; };
    const iDate = idx(/^tarih/, -1), iPerson = idx(/personel|ad soyad/, 0), iType = idx(/^tür/, -1), iNo = idx(/iş no|servis no/, -1);
    const iNote = idx(/hizmet|servis türü|açıklama/, -1), iAmount = idx(/tutar/, 1), iStatus = idx(/durum/, -1);
    const at = (r: string[], i: number) => (i >= 0 ? (r[i] ?? "").trim() || undefined : undefined);
    const body = hasHead ? all.slice(1) : all;
    setRows(body.map((r) => ({ date: at(r, iDate), person: at(r, iPerson), type: at(r, iType), orderNo: at(r, iNo), note: at(r, iNote), amount: trNum(at(r, iAmount)), status: at(r, iStatus) }))
      .filter((r) => r.person || Number.isFinite(r.amount)));
  }
  const paid = rows.filter((r) => /ödendi/i.test(r.status ?? "")).length;
  return (
    <KeepForm action={importEarnings}>
      <div className="inline">
        <input type="file" accept=".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={onFile} />
        <a className="btn" href="/finans/hakedisler/yukle/ornek">Örnek Excel</a>
      </div>
      {rows.length ? (
        <>
          <div style={{ maxHeight: 360, overflow: "auto", margin: "10px 0" }}>
            <table className="t"><thead><tr><th>Satır</th><th>Tarih</th><th>Personel</th><th>Tür</th><th>Servis no</th><th>Hizmet / açıklama</th><th>Tutar</th><th>Durum</th></tr></thead>
              <tbody>{rows.slice(0, 500).map((r, i) => <tr key={i}><td>{i + 2}</td><td>{r.date ?? "bugün"}</td><td>{r.person ?? "—"}</td><td>{r.type ?? "Servis"}</td><td>{r.orderNo ?? ""}</td><td>{r.note ?? ""}</td><td>{Number.isFinite(r.amount) ? r.amount.toFixed(2) : "?"}</td><td>{r.status ?? ""}</td></tr>)}</tbody>
            </table>
          </div>
          {paid ? <p className="small muted">{paid} satır &quot;Ödendi&quot; olduğu için atlanacak. Ödeme her zaman Hakedişler ekranından kasa ya da banka seçilerek yapılır.</p> : null}
          <input type="hidden" name="rows" value={JSON.stringify(rows)} />
          <Submit className="primary">{rows.length - paid} hakedişi Bekliyor olarak ekle</Submit>
        </>
      ) : <p className="small muted">Zorunlu sütunlar: Personel (ad soyad ya da e-posta) ve Tutar. İsteğe bağlı: Tarih (gg.aa.yyyy), Tür (Servis, Satıcı primi, Satış primi), Servis no, Hizmet ya da Açıklama. Excel&apos;e aktar çıktısı da olduğu gibi yüklenebilir. Bir satırda hata varsa dosyanın hiçbiri kaydedilmez; daha önce aynı kayıt varsa o satır atlanır.</p>}
    </KeepForm>
  );
}
