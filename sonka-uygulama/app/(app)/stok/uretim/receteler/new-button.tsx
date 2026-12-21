"use client";
// [MÜŞTERİ 2026-12-21] "Yeni reçete" bulunamıyordu (form sayfanın altında, telefonda listenin altında kalıyordu):
// başlıktaki düğme forma kaydırır ve ilk alana (mamul arama) odaklanır.
export function NewRecipeButton({ available }: { available: boolean }) {
  if (!available) return <button type="button" className="btn" disabled title="Bütün ürünlerin reçetesi var">Yeni reçete: reçetesi olmayan ürün kalmadı</button>;
  return (
    <a
      className="btn primary"
      href="#yeni-recete"
      onClick={(e) => {
        const card = document.getElementById("yeni-recete");
        if (!card) return;
        e.preventDefault();
        // [MÜŞTERİ 2026-12-21] Form zaten tamamen görünüyorsa sayfa kaydırılmaz; değilse başlığı üst çubuğun altında kalacak
        // şekilde kaydırılır (globals.css: .card[id] scroll-margin-top). Önceden üst çubuğun altına giriyor ya da gereksiz kayıyordu.
        const r = card.getBoundingClientRect();
        const top = parseFloat(getComputedStyle(card).scrollMarginTop) || 0;
        if (r.top < top || r.bottom > innerHeight) card.scrollIntoView({ behavior: "smooth", block: r.height + top > innerHeight ? "start" : "nearest" });
        history.replaceState(null, "", "#yeni-recete");
        card.querySelector<HTMLElement>("input:not([type=hidden]), select")?.focus({ preventScroll: true });
      }}
    >
      Yeni reçete
    </a>
  );
}
