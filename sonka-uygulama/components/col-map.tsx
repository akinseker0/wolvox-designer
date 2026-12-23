"use client";
// [2026-12-23] Sütun eşleştirme kutusu: dosyadaki hangi sütun hangi bilgi, otomatik bulunanlar seçili gelir; kullanıcı değiştirebilir.
import type { ColField, ColMapState } from "@/lib/colMap";

export function ColumnMap({ fields, head, sample, map, onChange }: { fields: ColField[]; head: string[]; sample: string[]; map: ColMapState; onChange: (m: ColMapState) => void }) {
  const missing = fields.filter((f) => f.required && !(map[f.key] >= 0));
  return (
    <details open={missing.length > 0} style={{ margin: "8px 0" }}>
      <summary className="small">Sütun eşleştirme ({fields.filter((f) => map[f.key] >= 0).length} / {fields.length} bulundu){missing.length ? ` · eksik: ${missing.map((f) => f.label).join(", ")}` : ""}</summary>
      <div className="form-grid" style={{ marginTop: 6 }}>
        {fields.map((f) => (
          <label key={f.key} className="f">{f.label}{f.required ? " *" : ""}
            <select value={String(map[f.key] ?? -1)} onChange={(e) => onChange({ ...map, [f.key]: Number(e.target.value) })}>
              <option value="-1">Kullanılmasın</option>
              {head.map((h, i) => <option key={i} value={i}>{h || `${i + 1}. sütun`}{sample[i] ? ` (ör. ${String(sample[i]).slice(0, 24)})` : ""}</option>)}
            </select>
          </label>
        ))}
      </div>
    </details>
  );
}
