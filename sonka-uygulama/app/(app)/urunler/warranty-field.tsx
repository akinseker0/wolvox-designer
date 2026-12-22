"use client";
import { useState } from "react";

/** [MÜŞTERİ 2026-12-22] Garantili kutusu; işaretlenince garanti süresi girilir (ay ya da yıl, zorunlu). Bitiş tarihi girilmez:
 *  satılan ürünün garantisi satış tarihinden bu süreyle hesaplanır. */
export function WarrantyField({ defaultOn, defaultMonths }: { defaultOn: boolean; defaultMonths: number | null }) {
  const [on, setOn] = useState(defaultOn);
  const years = defaultMonths != null && defaultMonths % 12 === 0;
  return (
    <div className="f warranty-field">
      <input type="hidden" name="warrantyForm" value="1" />
      <label className="check"><input type="checkbox" name="warranty" value="1" checked={on} onChange={(e) => setOn(e.target.checked)} /> Garantili</label>
      {on ? (
        <label className="f">Garanti süresi
          <span className="inline">
            <input type="number" name="warrantyAmount" min={1} max={240} step={1} required inputMode="numeric" defaultValue={defaultMonths != null ? String(years ? defaultMonths / 12 : defaultMonths) : "2"} style={{ width: 90 }} />
            <select name="warrantyUnit" defaultValue={defaultMonths != null && !years ? "ay" : "yil"} style={{ width: 90 }}><option value="yil">Yıl</option><option value="ay">Ay</option></select>
          </span>
        </label>
      ) : null}
    </div>
  );
}
