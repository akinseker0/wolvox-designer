"use client";
// [MÜŞTERİ 2026-12-30] Yeni birim: e-Fatura karşılığı yazılan addan kendiliğinden gelir. Ad tanınırsa düz yazıdır
// (değiştirilemez); tanınmazsa Adet seçili liste çıkar, istenirse değiştirilir.
import { useState } from "react";
import { UNIT_CODES, UNIT_NAME, guessUnitCode } from "@/lib/einvoice/unitCodes";

export function NewUnitFields({ dec }: { dec: [number, string][] }) {
  const [name, setName] = useState("");
  const [pick, setPick] = useState("C62");
  const g = guessUnitCode(name);
  return (
    <>
      <label className="f">Birim adı<input name="name" required placeholder="Ör. Kg, Metre, Rulo" value={name} onChange={(e) => setName(e.target.value)} /></label>
      <label className="f">Miktar<select name="decimals" defaultValue="0">{dec.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      <label className="f">e-Fatura karşılığı
        {g ? <input readOnly tabIndex={-1} value={`${UNIT_NAME[g]} (${g})`} aria-label="e-Fatura karşılığı (birim adından)" style={{ width: 190, background: "var(--panel-2)" }} /> : (
          <select name="code" value={pick} onChange={(e) => setPick(e.target.value)} style={{ width: 190 }}>
            {UNIT_CODES.map(([k, v]) => <option key={k} value={k}>{v} ({k})</option>)}
          </select>
        )}
      </label>
    </>
  );
}
