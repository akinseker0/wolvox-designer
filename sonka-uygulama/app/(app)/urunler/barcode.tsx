"use client";
import { useState, useTransition } from "react";
import { generateBarcode } from "@/app/actions/catalog";

export function BarcodeField({ defaultValue }: { defaultValue: string }) {
  const [v, setV] = useState(defaultValue);
  const [pending, start] = useTransition();
  return (
    <label className="f">Barkod
      <span className="inline">
        <input name="barcode" value={v} onChange={(e) => setV(e.target.value)} />
        <button type="button" className="sm" disabled={pending} onClick={() => start(async () => setV(await generateBarcode()))}>Barkod oluştur</button>
      </span>
    </label>
  );
}
