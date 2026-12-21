"use client";
import { useState } from "react";
import { bulkCreateCustomers } from "@/app/actions/customers";
import { Submit } from "@/components/client";
import { readTableFile } from "@/lib/sheetRead";

type Row = { firma: string; ad: string; tel: string; tel2: string; adres: string; ilce: string; il: string; aciklama: string; grup: string; ok1: string; ok2: string; ok3: string };

export function BulkImport({ groups, customerGroups }: { groups: { id: string; name: string }[]; customerGroups: { id: string; path: string }[] }) {
  const [rows, setRows] = useState<Row[]>([]);
  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const all = await readTableFile(file);
    const body = /ad/i.test((all[0] ?? []).join(" ")) ? all.slice(1) : all;
    setRows(body.map((r) => ({ firma: r[0] ?? "", ad: r[1] ?? "", tel: r[2] ?? "", tel2: r[3] ?? "", adres: r[4] ?? "", ilce: r[5] ?? "", il: r[6] ?? "", aciklama: r[7] ?? "", grup: r[8] ?? "", ok1: r[9] ?? "", ok2: r[10] ?? "", ok3: r[11] ?? "" })).filter((r) => (r.ad || r.firma).trim()));
  }
  return (
    <form action={bulkCreateCustomers}>
      <input type="file" accept=".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={onFile} />
      {rows.length ? (
        <>
          <div className="tablewrap" style={{ maxHeight: 360, overflow: "auto", margin: "10px 0" }}>
            <table className="t"><thead><tr><th>Firma</th><th>Adı Soyadı</th><th>İletişim</th><th>İlçe / il</th><th>Adres</th><th>Grup</th><th>Özel kodlar</th></tr></thead>
              <tbody>{rows.slice(0, 200).map((r, i) => <tr key={i}><td>{r.firma}</td><td>{r.ad}</td><td>{r.tel}</td><td>{r.ilce} / {r.il}</td><td>{r.adres}</td><td>{r.grup}</td><td>{[r.ok1, r.ok2, r.ok3].filter(Boolean).join(" · ")}</td></tr>)}</tbody>
            </table>
          </div>
          <input type="hidden" name="rows" value={JSON.stringify(rows)} />
          <div className="inline">
            {/* Tek grup (partner yok ya da modül kapalı): seçim sorulmaz, kendi müşterimiz */}
            {groups.length > 1 ? <label className="f">Müşteri grubu<select name="partnerId" required defaultValue="">{[<option key="" value="" disabled>Seçin</option>, ...groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)]}</select></label> : <input type="hidden" name="partnerId" value={groups[0]?.id ?? "SELF"} />}
            {customerGroups.length ? <label className="f">Grubu boş satırlara<select name="defaultGroupId" defaultValue=""><option value="">Grupsuz bırak</option>{customerGroups.map((g) => <option key={g.id} value={g.id}>{g.path}</option>)}</select></label> : null}
            <Submit>{rows.length} müşteriyi ekle</Submit>
          </div>
        </>
      ) : null}
    </form>
  );
}
