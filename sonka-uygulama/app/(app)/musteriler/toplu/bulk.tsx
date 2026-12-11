"use client";
import { useState } from "react";
import { bulkCreateCustomers } from "@/app/actions/customers";
import { Submit } from "@/components/client";

type Row = { firma: string; ad: string; tel: string; tel2: string; adres: string; ilce: string; il: string; aciklama: string };

function parseCsv(text: string): string[][] {
  const t = text.replace(/^﻿/, "");
  const sep = (t.split(/\r?\n/)[0].match(/;/g)?.length ?? 0) >= (t.split(/\r?\n/)[0].match(/,/g)?.length ?? 0) ? ";" : ",";
  const rows: string[][] = [];
  let cur: string[] = [], f = "", q = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) {
      if (ch === '"' && t[i + 1] === '"') { f += '"'; i++; }
      else if (ch === '"') q = false;
      else f += ch;
    } else if (ch === '"') q = true;
    else if (ch === sep) { cur.push(f); f = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && t[i + 1] === "\n") i++;
      cur.push(f); f = ""; if (cur.some((x) => x.trim())) rows.push(cur); cur = [];
    } else f += ch;
  }
  cur.push(f); if (cur.some((x) => x.trim())) rows.push(cur);
  return rows;
}

export function BulkImport({ groups }: { groups: { id: string; name: string }[] }) {
  const [rows, setRows] = useState<Row[]>([]);
  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const all = parseCsv(await file.text());
    const body = /ad/i.test((all[0] ?? []).join(" ")) ? all.slice(1) : all;
    setRows(body.map((r) => ({ firma: r[0] ?? "", ad: r[1] ?? "", tel: r[2] ?? "", tel2: r[3] ?? "", adres: r[4] ?? "", ilce: r[5] ?? "", il: r[6] ?? "", aciklama: r[7] ?? "" })).filter((r) => (r.ad || r.firma).trim()));
  }
  return (
    <form action={bulkCreateCustomers}>
      <input type="file" accept=".csv,text/csv" onChange={onFile} />
      {rows.length ? (
        <>
          <div className="tablewrap" style={{ maxHeight: 360, overflow: "auto", margin: "10px 0" }}>
            <table className="t"><thead><tr><th>Firma</th><th>Adı Soyadı</th><th>İletişim</th><th>İlçe / il</th><th>Adres</th></tr></thead>
              <tbody>{rows.slice(0, 200).map((r, i) => <tr key={i}><td>{r.firma}</td><td>{r.ad}</td><td>{r.tel}</td><td>{r.ilce} / {r.il}</td><td>{r.adres}</td></tr>)}</tbody>
            </table>
          </div>
          <input type="hidden" name="rows" value={JSON.stringify(rows)} />
          <div className="inline">
            <label className="f">Müşteri grubu<select name="partnerId" required defaultValue="">{[<option key="" value="" disabled>Seçin</option>, ...groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)]}</select></label>
            <Submit>{rows.length} müşteriyi ekle</Submit>
          </div>
        </>
      ) : null}
    </form>
  );
}
