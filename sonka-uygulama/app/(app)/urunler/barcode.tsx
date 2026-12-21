"use client";
import { useState, useTransition } from "react";
import { generateBarcode } from "@/app/actions/catalog";

export function BarcodeField({ defaultValue }: { defaultValue: string }) {
  const [v, setV] = useState(defaultValue);
  const [pending, start] = useTransition();
  return (
    <label className="f">Barkod
      {/* [MÜŞTERİ 2026-12-21] Kutu ile düğme tek satırda; dar kartta kutu daralır, kartın dışına taşmaz */}
      <span className="inline" style={{ display: "flex", flexWrap: "nowrap", width: "100%" }}>
        <input name="barcode" value={v} onChange={(e) => setV(e.target.value)} style={{ flex: "1 1 0", minWidth: 0 }} />
        <button type="button" className="sm" style={{ flex: "none" }} disabled={pending} onClick={() => start(async () => setV(await generateBarcode()))}>Barkod oluştur</button>
      </span>
    </label>
  );
}
