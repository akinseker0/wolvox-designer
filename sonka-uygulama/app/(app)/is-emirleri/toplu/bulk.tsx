"use client";
import { useState } from "react";
import { createBulkWorkOrders } from "@/app/actions/workorders";
import { Submit } from "@/components/client";
import { readTableFile } from "@/lib/sheetRead";

type Row = { ad: string; tel: string; il: string; ilce: string; adres: string; hizmet: string; tarih: string; aciklama: string };

export function BulkWo({ techs, users, meId }: { techs: { id: string; name: string }[]; users: { id: string; name: string }[]; meId: string }) {
  const [rows, setRows] = useState<Row[]>([]);
  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const all = await readTableFile(f);
    const body = /ad/i.test((all[0] ?? []).join(" ")) ? all.slice(1) : all;
    setRows(body.map((r) => ({ ad: r[0] ?? "", tel: r[1] ?? "", il: r[2] ?? "", ilce: r[3] ?? "", adres: r[4] ?? "", hizmet: r[5] ?? "", tarih: r[6] ?? "", aciklama: r[7] ?? "" })).filter((r) => r.ad.trim() || r.tel.trim()));
  }
  return (
    <form action={createBulkWorkOrders}>
      <input type="file" accept=".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={onFile} />
      {rows.length ? (
        <>
          <div style={{ maxHeight: 360, overflow: "auto", margin: "10px 0" }}>
            <table><thead><tr><th>Adı Soyadı</th><th>Telefon</th><th>İlçe / il</th><th>Hizmet</th><th>Planlanan</th><th>Açıklama</th></tr></thead>
              <tbody>{rows.slice(0, 300).map((r, i) => <tr key={i}><td>{r.ad}</td><td>{r.tel}</td><td>{r.ilce} / {r.il}</td><td>{r.hizmet}</td><td>{r.tarih}</td><td>{r.aciklama}</td></tr>)}</tbody>
            </table>
          </div>
          <input type="hidden" name="rows" value={JSON.stringify(rows)} />
          <div className="inline">
            <label className="f">Teknisyen (hepsine)<select name="technicianId" defaultValue=""><option value="">Atanmamış (merkez)</option>{techs.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
            <label className="f">Satıcı (hepsine)<select name="sellerId" defaultValue={meId}><option value="NONE">Yok</option>{users.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
            <Submit className="primary">{rows.length} iş emrini oluştur</Submit>
          </div>
        </>
      ) : null}
    </form>
  );
}
