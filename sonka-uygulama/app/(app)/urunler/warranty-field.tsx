"use client";
import { useState } from "react";

/** [MÜŞTERİ 2026-12-22] Garantili kutusu; işaretlenince garanti bitiş tarihi seçilir (zorunlu) */
export function WarrantyField({ defaultOn, defaultUntil }: { defaultOn: boolean; defaultUntil: string }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <div className="f warranty-field">
      <input type="hidden" name="warrantyForm" value="1" />
      <label className="check"><input type="checkbox" name="warranty" value="1" checked={on} onChange={(e) => setOn(e.target.checked)} /> Garantili</label>
      {on ? (
        <label className="f">Garanti bitiş tarihi<input type="date" name="warrantyUntil" required defaultValue={defaultUntil} /></label>
      ) : null}
    </div>
  );
}
