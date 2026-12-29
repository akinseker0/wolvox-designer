"use client";
// Firma telefonları ve e-postaları: satır ekle / kaldır (16-ayarlar.md satır 7-8). Kayıt "Kaydet" ile yapılır.
import { useState } from "react";

type Row = { type: string; number: string; note: string };

export function RepeatRows({ kind, rows, types }: { kind: "phone" | "email"; rows: Row[]; types?: [string, string][] }) {
  const blank = (): Row & { k: number } => ({ type: "LANDLINE", number: "", note: "", k: Math.random() });
  const [list, setList] = useState(() => (rows.length ? rows : [blank()]).map((r) => ({ ...r, k: Math.random() })));
  const phone = kind === "phone";
  return (
    <div>
      {list.map((r, i) => (
        <div className="inline" key={r.k} style={{ marginBottom: 6 }}>
          {phone ? <select name="phoneType" defaultValue={r.type || "LANDLINE"}>{(types ?? []).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select> : null}
          {phone
            ? <input name="phoneNumber" defaultValue={r.number} placeholder="0212 000 00 00" />
            : <input type="email" name="emailAddr" defaultValue={r.number} placeholder="E-posta" />}
          <input name={phone ? "phoneNote" : "emailNote"} defaultValue={r.note} placeholder={phone ? "Açıklama (ör. Muhasebe)" : "Açıklama (ör. Fatura)"} />
          <button type="button" className="btn sm" onClick={() => setList((l) => (l.length > 1 ? l.filter((_, j) => j !== i) : [blank()]))}>
            {phone ? "Numarayı kaldır" : "E-postayı kaldır"}
          </button>
        </div>
      ))}
      {/* [2026-12-29] ekle düğmesi son satırın yanına değil altına (satırlar inline-flex olduğu için yanına düşüyordu) */}
      <div><button type="button" className="btn sm" onClick={() => setList((l) => [...l, blank()])}>{phone ? "Numara ekle" : "E-posta ekle"}</button></div>
    </div>
  );
}
