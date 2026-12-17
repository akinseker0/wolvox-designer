"use client";
import Link from "next/link";
import { useRenderPathname } from "@/lib/ssr-url";
import { BookOpen } from "lucide-react";

/** Üst çubuk kitap simgesi: açık sayfanın kılavuz bölümünü açar (?sayfa=<yol>). */
export function GuideLink() {
  const path = useRenderPathname();
  const href = path.startsWith("/ayarlar/kilavuz") ? "/ayarlar/kilavuz" : `/ayarlar/kilavuz?sayfa=${encodeURIComponent(path)}`;
  return <Link href={href} className="hb" title="Kılavuz" aria-label="Kılavuz"><BookOpen size={18} /></Link>;
}
