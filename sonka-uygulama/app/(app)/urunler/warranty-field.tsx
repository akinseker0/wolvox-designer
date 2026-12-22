"use client";
import { useState } from "react";

/** [MÜŞTERİ 2026-12-22] "Garantili ürün" kutusu; işaretlenince garanti süresi girilir (yıl ya da ay, zorunlu). Tarih girilmez.
 *  Yeni ürün formunda alan olarak, açık stok kartında kendi Kaydet düğmesiyle (save verilirse) durur. */
export function WarrantyField({ defaultOn, defaultMonths, save }: { defaultOn: boolean; defaultMonths: number | null; save?: React.ReactNode }) {
  const [on, setOn] = useState(defaultOn);
  const [dirty, setDirty] = useState(false);
  const years = defaultMonths != null && defaultMonths % 12 === 0;
  return (
    <div className="warranty-field">
      <input type="hidden" name="warrantyForm" value="1" />
      <label className="check"><input type="checkbox" name="warranty" value="1" checked={on} onChange={(e) => { setOn(e.target.checked); setDirty(true); }} /> Garantili ürün</label>
      {on ? (
        <span className="inline warranty-sure">
          <span className="small muted">Garanti süresi</span>
          <input type="number" name="warrantyAmount" aria-label="Garanti süresi" min={1} max={240} step={1} required inputMode="numeric" defaultValue={defaultMonths != null ? String(years ? defaultMonths / 12 : defaultMonths) : "2"} onChange={() => setDirty(true)} style={{ width: 80 }} />
          <select name="warrantyUnit" aria-label="Süre birimi" defaultValue={defaultMonths != null && !years ? "ay" : "yil"} onChange={() => setDirty(true)} style={{ width: 80 }}><option value="yil">Yıl</option><option value="ay">Ay</option></select>
        </span>
      ) : null}
      {save && (dirty || on) ? save : null}
    </div>
  );
}
