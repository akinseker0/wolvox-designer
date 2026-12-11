"use client";
import { useEffect } from "react";

/** "PDF indir": yazdırma penceresini açar; oradan "PDF olarak kaydet" seçilir. */
export function PrintOnLoad() {
  useEffect(() => { const t = setTimeout(() => window.print(), 400); return () => clearTimeout(t); }, []);
  return null;
}
