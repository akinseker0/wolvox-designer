"use client";
import { useState, useTransition } from "react";
import { generateBarcode } from "@/app/actions/catalog";

export function BarcodeField({ defaultValue }: { defaultValue: string }) {
  const [v, setV] = useState(defaultValue);
  const [pending, start] = useTransition();
  return (
    <label className="f">Barkod
      {/* [MÜŞTERİ 2026-12-21] Kutu en az 13 haneli barkodu tam gösterir; yer yetmezse "Barkod oluştur" alt satıra iner, kart dışına taşmaz */}
      <span className="inline" style={{ display: "flex", flexWrap: "wrap", width: "100%" }}>
        <input name="barcode" value={v} onChange={(e) => setV(e.target.value)} style={{ flex: "1 1 170px", minWidth: "min(100%, calc(15ch + 26px))", fontVariantNumeric: "tabular-nums" }} />
        <button type="button" className="sm" style={{ flex: "none" }} disabled={pending} onClick={() => start(async () => setV(await generateBarcode()))}>Barkod oluştur</button>
      </span>
    </label>
  );
}
