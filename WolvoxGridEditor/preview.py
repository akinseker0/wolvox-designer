"""Grid'i Wolvox görünümüne yakın canlı çizen, üzerinde doğrudan düzenleme yapılan canvas.

Etkileşim:
  - Sütun başlığına tıkla: seç
  - Başlığı sürükle: sırayı değiştir (araya taşı)
  - Sütunun sağ kenarından tut-sürükle: genişliği değiştir
  - Sağ tık: Gizle / Renk… / Genişlik…  menüsü
Gizli sütunlar önizlemede gösterilmez; tekrar görünür yapmak için yandaki liste kullanılır.
"""
from __future__ import annotations
import tkinter as tk
from tkinter import colorchooser
from agr import color_to_rgb, rgb_to_color

HEADER_BG = "#d7d7d7"
SELBORDER = "#1565c0"
GRIDLINE = "#c0c0c0"
EDGE = 4                      # sağ kenar yakalama toleransı (px)
SAMPLE_ROWS = 6


def _sample(field: str, i: int) -> str:
    f = field.upper()
    if any(k in f for k in ("KODU", "KOD", "NO", "BARKOD", "EVRAK")):
        return f"{field[:2].upper()}{i+1:05d}"
    if any(k in f for k in ("TARIH", "VADE")):
        return f"{(i%28)+1:02d}.0{(i%9)+1}.2026"
    if any(k in f for k in ("TUTAR", "FIYAT", "BAKIYE", "MIKTAR", "KDV", "ORAN", "TOPLAM", "BORC", "ALACAK")):
        return f"{(i+1)*1234.5:,.2f}"
    if "TEL" in f or "GSM" in f or "CEP" in f:
        return f"0{(i%5)+2}12 345 67 {i:02d}"
    if "UNVAN" in f or "ADI" in f or "ADSOYAD" in f or "MUSTERI" in f:
        return ["Örnek Ticaret Ltd.", "Deneme A.Ş.", "Ahmet Yılmaz", "Mehmet Demir", "Ayşe Kaya", "Can Ateş"][i % 6]
    if "ILI" in f or "SEHIR" in f or "IL" == f:
        return ["İstanbul", "Ankara", "İzmir", "Bursa", "Antalya", "Konya"][i % 6]
    if "ILCE" in f:
        return ["Kadıköy", "Çankaya", "Bornova", "Nilüfer", "Muratpaşa", "Selçuklu"][i % 6]
    if "ADRES" in f:
        return "Örnek Mah. Deneme Cad. No:" + str(i + 1)
    return f"Örnek {i+1}"


class GridPreview(tk.Frame):
    def __init__(self, master, get_rows, on_change, on_select, **kw):
        super().__init__(master, **kw)
        self.get_rows = get_rows          # () -> list[MergedColumn] (görüntü sırasında, tümü)
        self.on_change = on_change        # () satırlar değişince (yan listeyi tazele)
        self.on_select = on_select        # (abs_index) sütun seçilince
        self.rowheight = 17
        self.fixedcols = 0
        self.selected = None              # seçili sütunun rows[] içindeki mutlak indeksi
        self._drag = None                 # ('resize'|'move', abs_index, startx, startw)
        self._xmap = []                   # çizilen görünür sütunların (x0,x1,abs_index) listesi

        self.canvas = tk.Canvas(self, bg="white", highlightthickness=1, highlightbackground="#888")
        hbar = tk.Scrollbar(self, orient="horizontal", command=self.canvas.xview)
        self.canvas.configure(xscrollcommand=hbar.set)
        self.canvas.pack(fill="both", expand=True)
        hbar.pack(fill="x")
        self.canvas.bind("<Motion>", self._motion)
        self.canvas.bind("<Button-1>", self._down)
        self.canvas.bind("<B1-Motion>", self._move)
        self.canvas.bind("<ButtonRelease-1>", self._up)
        self.canvas.bind("<Button-3>", self._context)
        self.canvas.bind("<Double-1>", self._dbl)

    def set_params(self, rowheight, fixedcols):
        self.rowheight = max(12, int(rowheight)); self.fixedcols = int(fixedcols)

    # ---------------- çizim ----------------
    def redraw(self):
        c = self.canvas; c.delete("all")
        rows = [r for r in self.get_rows() if r.visible]
        hh = self.rowheight + 10
        rh = self.rowheight + 6
        x = 0; self._xmap = []
        all_rows = self.get_rows()
        for r in rows:
            w = max(8, r.width)
            abs_i = all_rows.index(r)
            # başlık
            sel = (abs_i == self.selected)
            c.create_rectangle(x, 0, x + w, hh, fill=HEADER_BG, outline=GRIDLINE)
            c.create_text(x + 5, hh / 2, anchor="w", text=r.caption, font=("Tahoma", 8, "bold"),
                          fill="#000", width=w - 8)
            # veri hücreleri
            rr, gg, bb = color_to_rgb(r.color)
            cellbg = "#%02x%02x%02x" % (rr, gg, bb)
            for i in range(SAMPLE_ROWS):
                y0 = hh + i * rh
                c.create_rectangle(x, y0, x + w, y0 + rh, fill=cellbg, outline=GRIDLINE)
                c.create_text(x + 5, y0 + rh / 2, anchor="w", text=_sample(r.field, i),
                              font=("Tahoma", 8), fill="#000", width=w - 8)
            if sel:
                c.create_rectangle(x + 1, 1, x + w - 1, hh + SAMPLE_ROWS * rh - 1,
                                   outline=SELBORDER, width=2)
            self._xmap.append((x, x + w, abs_i))
            x += w
        # dondurulan sütun ayracı
        if self.fixedcols and self.fixedcols <= len(self._xmap):
            fx = self._xmap[self.fixedcols - 1][1]
            c.create_line(fx, 0, fx, hh + SAMPLE_ROWS * rh, fill="#1565c0", width=2, dash=(3, 2))
        total_h = hh + SAMPLE_ROWS * rh
        c.configure(scrollregion=(0, 0, max(x, 10), total_h))

    # ---------------- yardımcı ----------------
    def _hit(self, ex):
        """canvas X -> (bölge, abs_index). bölge: 'edge' (genişlet) | 'body' | None"""
        x = self.canvas.canvasx(ex)
        for x0, x1, ai in self._xmap:
            if x1 - EDGE <= x <= x1 + EDGE:
                return "edge", ai
            if x0 <= x < x1:
                return "body", ai
        return None, None

    def _abs_row(self, ai):
        return self.get_rows()[ai]

    # ---------------- etkileşim ----------------
    def _motion(self, e):
        zone, _ = self._hit(e.x)
        self.canvas.configure(cursor="sb_h_double_arrow" if zone == "edge" else "")

    def _down(self, e):
        zone, ai = self._hit(e.x)
        if ai is None:
            return
        self.selected = ai
        self.on_select(ai)
        if zone == "edge":
            self._drag = ("resize", ai, self.canvas.canvasx(e.x), self._abs_row(ai).width)
        else:
            self._drag = ("move", ai, self.canvas.canvasx(e.x), None)
        self.redraw()

    def _move(self, e):
        if not self._drag:
            return
        kind, ai, sx, sw = self._drag
        cx = self.canvas.canvasx(e.x)
        if kind == "resize":
            self._abs_row(ai).width = max(8, int(sw + (cx - sx)))
            self.redraw()
        elif kind == "move":
            zone, over = self._hit(e.x)
            if over is not None and over != ai:
                rows = self.get_rows()
                r = rows.pop(ai)
                rows.insert(over, r)
                # rows yerinde değişti; indeks güncelle
                self.selected = rows.index(r)
                self._drag = ("move", self.selected, cx, None)
                self.on_change()
                self.redraw()

    def _up(self, e):
        if self._drag:
            self._drag = None
            self.on_change()

    def _dbl(self, e):
        zone, ai = self._hit(e.x)
        if ai is not None:
            self._pick_color(ai)

    def _context(self, e):
        zone, ai = self._hit(e.x)
        if ai is None:
            return
        self.selected = ai; self.on_select(ai); self.redraw()
        m = tk.Menu(self, tearoff=0)
        m.add_command(label="Gizle", command=lambda: self._hide(ai))
        m.add_command(label="Renk…", command=lambda: self._pick_color(ai))
        m.add_command(label="Genişlik…", command=lambda: self._pick_width(ai))
        m.tk_popup(e.x_root, e.y_root)

    def _hide(self, ai):
        self._abs_row(ai).visible = False
        self.on_change(); self.redraw()

    def _pick_color(self, ai):
        r = self._abs_row(ai)
        init = "#%02x%02x%02x" % color_to_rgb(r.color)
        res = colorchooser.askcolor(init, title=f"{r.caption} — hücre rengi")
        if res and res[0]:
            rr, gg, bb = map(int, res[0])
            r.color = rgb_to_color(rr, gg, bb)
            self.on_change(); self.redraw()

    def _pick_width(self, ai):
        r = self._abs_row(ai)
        d = tk.Toplevel(self); d.title("Genişlik"); d.transient(self); d.grab_set(); d.resizable(False, False)
        tk.Label(d, text="Genişlik (piksel)").pack(padx=12, pady=(12, 4))
        v = tk.IntVar(value=r.width); sp = tk.Spinbox(d, from_=8, to=2000, textvariable=v, width=10)
        sp.pack(padx=12); sp.focus_set()
        def ok():
            r.width = max(8, v.get()); d.destroy(); self.on_change(); self.redraw()
        tk.Button(d, text="Tamam", command=ok).pack(pady=10); d.bind("<Return>", lambda ev: ok())
