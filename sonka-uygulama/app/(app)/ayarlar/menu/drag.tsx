"use client";
// Menü düzeni: satırları sürükle-bırak ile sıralar ve "Sıra" kutularını yeniden numaralar (16-ayarlar.md satır 31).
import { useRef, type ReactNode } from "react";

export function DragRows({ children }: { children: ReactNode }) {
  const body = useRef<HTMLTableSectionElement>(null);
  const dragging = useRef<HTMLTableRowElement | null>(null);
  const renumber = () => {
    body.current?.querySelectorAll<HTMLTableRowElement>("tr[data-drag]").forEach((tr, i) => {
      const inp = tr.querySelector<HTMLInputElement>('input[name^="order_"]');
      if (inp) inp.value = String(i + 1);
    });
  };
  return (
    <tbody
      ref={body}
      onDragStart={(e) => {
        const tr = (e.target as HTMLElement).closest?.("tr[data-drag]") as HTMLTableRowElement | null;
        if (!tr || (e.target as HTMLElement).closest("input,select,textarea,button,details")) { e.preventDefault(); return; }
        dragging.current = tr; tr.style.opacity = "0.5"; e.dataTransfer.effectAllowed = "move";
      }}
      onDragOver={(e) => {
        const over = (e.target as HTMLElement).closest?.("tr[data-drag]") as HTMLTableRowElement | null;
        const d = dragging.current;
        if (!d || !over || over === d) return;
        e.preventDefault();
        const r = over.getBoundingClientRect();
        over.parentElement?.insertBefore(d, e.clientY > r.top + r.height / 2 ? over.nextSibling : over);
      }}
      onDragEnd={() => { if (dragging.current) dragging.current.style.opacity = ""; dragging.current = null; renumber(); }}
      onMouseDown={(e) => {
        const tr = (e.target as HTMLElement).closest("tr[data-drag]") as HTMLTableRowElement | null;
        if (tr) tr.draggable = !(e.target as HTMLElement).closest("input,select,textarea,button,details");
      }}
    >
      {children}
    </tbody>
  );
}
