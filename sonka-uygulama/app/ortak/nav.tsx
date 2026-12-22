"use client";
import { usePathname } from "next/navigation";

const ITEMS: [string, string][] = [["/ortak", "Özet"], ["/ortak/tahsilat", "Tahsilat"], ["/ortak/isler", "Servisler"], ["/ortak/isler/yeni", "Yeni servis"], ["/ortak/musteriler", "Müşteriler"], ["/ortak/cari", "Cari hesap"], ["/ortak/stok", "Stok"], ["/ortak/toplu", "Toplu ekle"]];

export function OrtakNav() {
  const p = usePathname();
  const active = (h: string) => (h === "/ortak" ? p === h : h === "/ortak/isler" ? p.startsWith(h) && !p.startsWith("/ortak/isler/yeni") : p.startsWith(h));
  return <nav className="ortak-nav noprint">{ITEMS.map(([h, l]) => <a key={h} href={h} className={active(h) ? "active" : ""}>{l}</a>)}</nav>;
}
