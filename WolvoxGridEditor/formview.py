"""Wolvox formunu Delphi tasarım yüzeyi gibi çizen ve üzerinde buton yerleştirilen canvas.

- werp.exe'den çıkarılan formlayout.json (her bileşenin Left/Top/Width/Height/Caption/parent) ile çizer.
- Grid'e çift tıkla  -> on_grid(grid_name) (grid düzen editörü)
- "Buton Ekle" modunda tıkla -> yeni buton bırakılır; sürükle=taşı, köşeden=boyutlandır.
  Butonun parent'ı, bırakıldığı panel/sekme otomatik bulunur; başlık/konum düzenlenir.
- on_newbutton(info) ile buton bilgisini (parent, left, top, width, height, caption) dışarı verir.

Çizim yaklaşıktır (tasarım-anı koordinatları); Align tam simüle edilmez ama form tanınır.
"""
from __future__ import annotations
import tkinter as tk

FAMILY_STYLE = {
    "panel":  dict(fill="#ece9d8", outline="#aca899"),
    "group":  dict(fill="#f4f2ea", outline="#9a9a9a"),
    "edit":   dict(fill="white", outline="#7f9db9"),
    "button": dict(fill="#e1e1e1", outline="#707070"),
    "grid":   dict(fill="#ffffff", outline="#1565c0"),
    "page":   dict(fill="#f4f2ea", outline="#9a9a9a"),
    "tabbar": dict(fill="#d7d7d7", outline="#9a9a9a"),
    "check":  dict(fill="", outline=""),
    "label":  dict(fill="", outline=""),
    "image":  dict(fill="#f0f0f0", outline="#c0c0c0"),
    "other":  dict(fill="#f7f7f7", outline="#cccccc"),
}


def family(cls: str) -> str:
    c = cls.lower()
    if "grid" in c: return "grid"
    if "toolbar" in c: return "toolbar"
    if "bitbtn" in c or "speedbutton" in c or "toolbutton" in c or c.endswith("button"): return "button"
    if "pagecontrol" in c or "notebook" in c: return "page"
    if "tabsheet" in c: return "tab"
    if "groupbox" in c or "radiogroup" in c: return "group"
    if any(k in c for k in ("panel", "scrollbox")): return "panel"
    if any(k in c for k in ("label", "dbtext", "statictext")): return "label"
    if "checkbox" in c: return "check"
    if any(k in c for k in ("edit", "combobox", "memo", "calcedit", "dateedit", "listbox",
                            "maskedit", "spinedit", "lookup", "datetime")): return "edit"
    if "image" in c: return "image"
    return "other"


class FormView(tk.Frame):
    def __init__(self, master, on_grid=None, on_newbutton=None, on_select=None, **kw):
        super().__init__(master, **kw)
        self.on_grid = on_grid
        self.on_newbutton = on_newbutton
        self.on_select = on_select
        self.layout = None
        self.scale = 1.0
        self.add_mode = False
        self.new_buttons = []        # yerleştirilen yeni butonlar: dict(parent,l,t,w,h,cap,id)
        self._rects = []             # (x0,y0,x1,y1,node,abs_l,abs_t,parent_name) çizilen bileşenler
        self._drag = None
        self.selected_new = None

        bar = tk.Frame(self)
        self.btn_add = tk.Button(bar, text="➕ Buton Ekle", command=self._toggle_add, relief="raised")
        self.btn_add.pack(side="left", padx=2, pady=2)
        tk.Label(bar, text="  (grid'e çift tıkla = düzenle · buton ekle modunda boş yere tıkla)").pack(side="left")
        self.lbl_zoom = tk.Label(bar, text="")
        tk.Button(bar, text="–", width=2, command=lambda: self.zoom(0.9)).pack(side="right")
        tk.Button(bar, text="+", width=2, command=lambda: self.zoom(1.1)).pack(side="right")
        self.lbl_sel = tk.Label(bar, text="", fg="#1565c0"); self.lbl_sel.pack(side="right", padx=8)
        bar.pack(fill="x")

        wrap = tk.Frame(self); wrap.pack(fill="both", expand=True)
        self.canvas = tk.Canvas(wrap, bg="#808080", highlightthickness=0)
        vs = tk.Scrollbar(wrap, orient="vertical", command=self.canvas.yview)
        hs = tk.Scrollbar(self, orient="horizontal", command=self.canvas.xview)
        self.canvas.configure(yscrollcommand=vs.set, xscrollcommand=hs.set)
        vs.pack(side="right", fill="y"); self.canvas.pack(side="left", fill="both", expand=True); hs.pack(fill="x")
        self.canvas.bind("<Button-1>", self._down)
        self.canvas.bind("<B1-Motion>", self._move)
        self.canvas.bind("<ButtonRelease-1>", self._up)
        self.canvas.bind("<Double-1>", self._dbl)

    # ---------------- veri ----------------
    def set_form(self, layout: dict):
        self.layout = layout
        self.new_buttons = []
        self.selected_new = None
        self.add_mode = False
        self.btn_add.config(relief="raised")
        self.redraw()

    def zoom(self, factor):
        self.scale = max(0.3, min(2.5, self.scale * factor))
        self.redraw()

    def _toggle_add(self):
        self.add_mode = not self.add_mode
        self.btn_add.config(relief="sunken" if self.add_mode else "raised",
                            bg="#cfe8ff" if self.add_mode else "SystemButtonFace")

    # ---------------- çizim ----------------
    def redraw(self):
        c = self.canvas; c.delete("all"); self._rects = []
        if not self.layout:
            return
        s = self.scale
        W = self.layout.get("w", 800) * s
        H = self.layout.get("h", 600) * s
        c.create_rectangle(0, 0, W, H, fill="#f4f1ea", outline="#5a5a5a")
        # başlık çubuğu — Wolvox mavi gradient (koyu mavi -> açık mavi)
        hb = 24 * s
        c0 = (0x15, 0x4a, 0x8c); c1 = (0x4e, 0x9a, 0xe0)
        steps = 20
        for i in range(steps):
            f = i / (steps - 1)
            col = "#%02x%02x%02x" % tuple(int(c0[j] + (c1[j] - c0[j]) * f) for j in range(3))
            c.create_rectangle(0, hb * i / steps, W, hb * (i + 1) / steps, fill=col, outline="")
        c.create_text(8 * s, hb / 2, anchor="w", text=self.layout.get("cap") or self.layout["cls"],
                      fill="white", font=("Segoe UI", max(7, int(9.5 * s)), "bold"))
        for bx in (W - 20 * s, W - 38 * s, W - 56 * s):
            c.create_rectangle(bx, 5 * s, bx + 15 * s, hb - 4 * s, fill="#3f7fc4", outline="#1a4a80")
        for ch in self.layout.get("ch", []):
            self._draw(ch, 0, 24, self.layout["cls"])
        for b in self.new_buttons:
            self._draw_newbtn(b)
        # görsel eleman yoksa açıklayıcı not
        if not self._rects and not self.new_buttons:
            cls = self.layout.get("cls", "")
            if cls.upper().startswith("TD_") or cls.upper().startswith("TD"):
                msg = ("Bu bir VERİ MODÜLÜ (TD_…)\n\n"
                       "Görsel eleman içermez — sadece sorgu/dataset tutar.\n"
                       "Başka formlar veriyi buradan çeker. Düzenlenecek arayüz yoktur.")
            else:
                msg = ("Bu formda çizilecek görsel eleman bulunamadı.\n\n"
                       "(Altyapı/temel form olabilir ya da katalog eski olabilir —\n"
                       "üstteki 'Katalog Yenile' denenebilir.)")
            c.create_text(max(W, 300) / 2, max(H, 200) / 2, text=msg, fill="#444",
                          font=("Segoe UI", 11), justify="center")
        self.lbl_zoom.config(text=f"{int(s*100)}%")
        c.configure(scrollregion=(0, 0, W + 10, H + 10))

    def _draw(self, n, ox, oy, parent_name):
        if n.get("hid"):
            return
        s = self.scale
        l = ox + n.get("l", 0); t = oy + n.get("t", 0)
        w = n.get("w", 80); h = n.get("h", 20)
        fam = family(n["cls"])
        x0, y0, x1, y1 = l * s, t * s, (l + w) * s, (t + h) * s
        c = self.canvas

        if fam == "page":
            # sekme başlıkları + aktif sekme içeriği
            tabs = [k for k in n.get("ch", []) if family(k["cls"]) == "tab"]
            th = 20
            c.create_rectangle(x0, y0, x1, y1, **FAMILY_STYLE["page"])
            active = n.get("activepage")
            ai = next((i for i, tb in enumerate(tabs) if tb["nm"] == active), 0)
            tx = x0
            for i, tb in enumerate(tabs):
                cap = tb.get("cap") or tb["nm"]
                tw = max(40 * s, (len(cap) * 6 + 14) * s)
                fillc = "#f4f2ea" if i == ai else "#cfccc0"
                c.create_rectangle(tx, y0, tx + tw, y0 + th * s, fill=fillc, outline="#9a9a9a")
                c.create_text(tx + 6 * s, y0 + th * s / 2, anchor="w", text=cap, font=("Tahoma", int(7.5 * s)))
                tx += tw
            self._rects.append((x0, y0, x1, y1, n, l, t, parent_name))
            # aktif sekmenin içeriği (sekme body = page alanı, th kadar aşağıdan)
            if tabs:
                tab = tabs[ai]
                for ch in tab.get("ch", []):
                    self._draw(ch, l, t + th, tab["nm"])
            return

        if fam == "tab":
            return  # page içinde ele alınır

        if fam == "toolbar":
            c.create_rectangle(x0, y0, x1, y1, fill="#ece9d8", outline="#aca899")
            self._rects.append((x0, y0, x1, y1, n, l, t, parent_name))
            bx = l + 2
            for k in n.get("ch", []):
                kw = k.get("w", 23) or 23
                sep = str(k.get("style", "")).lower().endswith("separator") or str(k.get("style", "")).lower().endswith("divider")
                if sep:
                    c.create_line((bx + kw/2)*s, y0+3*s, (bx + kw/2)*s, y1-3*s, fill="#b0b0b0")
                    bx += kw; continue
                bx0, bx1 = bx*s, (bx+kw)*s
                c.create_rectangle(bx0, y0+1*s, bx1, y1-1*s, fill="#f5f4ef", outline="#c5c2b8")
                kc = k.get("cap")
                if kc:
                    c.create_text((bx0+bx1)/2, (y0+y1)/2, text=kc, font=("Tahoma", max(6, int(7*s))))
                else:
                    # ikon yer tutucu
                    cx, cy = (bx0+bx1)/2, (y0+y1)/2
                    c.create_rectangle(cx-5*s, cy-5*s, cx+5*s, cy+5*s, fill="#9db3d0", outline="#5a7aa0")
                self._rects.append((bx0, y0, bx1, y1, k, bx, t, n["nm"]))
                bx += kw
            return

        cls_l = n["cls"].lower()
        is_combo = "combobox" in cls_l or "lookup" in cls_l or "dbcombo" in cls_l
        style = FAMILY_STYLE.get(fam, FAMILY_STYLE["other"])
        self._rects.append((x0, y0, x1, y1, n, l, t, parent_name))
        cap = n.get("cap")
        fs = max(6, int(7.5 * s))

        if fam in ("panel", "page"):
            # hafif kabartma: açık üst/sol, koyu alt/sağ kenar
            c.create_rectangle(x0, y0, x1, y1, fill=style["fill"], outline=style["outline"])
            c.create_line(x0, y0, x1, y0, fill="#ffffff"); c.create_line(x0, y0, x0, y1, fill="#ffffff")
            c.create_line(x0, y1, x1, y1, fill="#9a9a9a"); c.create_line(x1, y0, x1, y1, fill="#9a9a9a")
        elif fam == "group":
            c.create_rectangle(x0, y0 + 5 * s, x1, y1, fill="", outline="#9aa0b0")
            if cap:
                tw = (len(cap) * 6 + 6) * s
                c.create_rectangle(x0 + 6 * s, y0, x0 + 6 * s + tw, y0 + 11 * s, fill="#f4f1ea", outline="")
                c.create_text(x0 + 9 * s, y0 + 5 * s, anchor="w", text=cap, font=("Tahoma", fs))
        elif fam == "grid":
            c.create_rectangle(x0, y0, x1, y1, fill="white", outline="#1565c0", width=max(1, int(s)))
            # sahte başlık satırı + satır çizgileri
            c.create_rectangle(x0, y0, x1, y0 + 16 * s, fill="#d7d7d7", outline="#9a9a9a")
            for ry in range(1, 6):
                yy = y0 + (16 + 15 * ry) * s
                if yy < y1: c.create_line(x0, yy, x1, yy, fill="#e4e4e4")
            c.create_text((x0 + x1) / 2, (y0 + y1) / 2, text=f"▦ {n['nm']}\n(çift tıkla: düzenle)",
                          fill="#1565c0", font=("Segoe UI", max(7, int(8 * s)), "bold"), justify="center")
        elif fam == "button":
            c.create_rectangle(x0, y0, x1, y1, fill="#e8e8e8", outline="#8a8a8a")
            c.create_line(x0 + 1, y0 + 1, x1 - 1, y0 + 1, fill="#ffffff")
            c.create_line(x0 + 1, y0 + 1, x0 + 1, y1 - 1, fill="#ffffff")
            c.create_text((x0 + x1) / 2, (y0 + y1) / 2, text=cap or n["nm"], font=("Tahoma", fs))
        elif fam == "edit":
            c.create_rectangle(x0, y0, x1, y1, fill="white", outline="#7f9db9")
            df = n.get("df")
            if df:
                c.create_text(x0 + 3 * s, (y0 + y1) / 2, anchor="w", text=df,
                              fill="#8a8a8a", font=("Tahoma", max(6, int(7 * s)), "italic"), width=max(10, x1 - x0 - 16 * s))
            if is_combo:
                aw = 14 * s
                c.create_rectangle(x1 - aw, y0, x1, y1, fill="#ece9d8", outline="#7f9db9")
                c.create_text(x1 - aw / 2, (y0 + y1) / 2, text="▼", font=("Tahoma", max(5, int(6 * s))))
        elif fam == "label":
            # veri bağlı ise (df var) alan adını göster — Caption sadece tasarım placeholder'ı
            if n.get("df"):
                c.create_rectangle(x0, y0, x1, y1, fill="#fbfbf0", outline="#d9d7c5")
                c.create_text(x0 + 2 * s, (y0 + y1) / 2, anchor="w", text="[" + n["df"] + "]",
                              fill="#7a6a3a", font=("Tahoma", max(6, int(7 * s)), "italic"),
                              width=max(10, x1 - x0 - 4 * s))
            else:
                c.create_text(x0, (y0 + y1) / 2, anchor="w", text=cap or "", font=("Tahoma", fs))
        elif fam == "check":
            bs = 12 * s
            c.create_rectangle(x0, (y0+y1)/2 - bs/2, x0 + bs, (y0+y1)/2 + bs/2, fill="white", outline="#707070")
            c.create_text(x0 + bs + 3 * s, (y0 + y1) / 2, anchor="w", text=cap or n["nm"], font=("Tahoma", fs))
        elif fam == "image":
            c.create_rectangle(x0, y0, x1, y1, fill="#f0f0f0", outline="#c0c0c0")
            c.create_line(x0, y0, x1, y1, fill="#d0d0d0"); c.create_line(x1, y0, x0, y1, fill="#d0d0d0")
        else:
            c.create_rectangle(x0, y0, x1, y1, **style)
        # çocuklar
        for ch in n.get("ch", []):
            self._draw(ch, l, t, n["nm"])

    def _draw_newbtn(self, b):
        s = self.scale
        x0, y0 = b["absl"] * s, b["abst"] * s
        x1, y1 = (b["absl"] + b["w"]) * s, (b["abst"] + b["h"]) * s
        sel = (b is self.selected_new)
        self.canvas.create_rectangle(x0, y0, x1, y1, fill="#ffe08a", outline="#d48806" if sel else "#b07000", width=2 if sel else 1)
        self.canvas.create_text((x0+x1)/2, (y0+y1)/2, text=b["cap"], font=("Tahoma", max(7, int(8*s)), "bold"))
        if sel:
            self.canvas.create_rectangle(x1-5, y1-5, x1+3, y1+3, fill="#d48806", outline="")  # resize handle

    # ---------------- hit-test ----------------
    def _hit(self, ex, ey):
        x, y = self.canvas.canvasx(ex), self.canvas.canvasy(ey)
        # en içteki (en son çizilen, en küçük) bileşen
        best = None
        for r in self._rects:
            x0, y0, x1, y1, n, l, t, pn = r
            if x0 <= x <= x1 and y0 <= y <= y1:
                area = (x1-x0)*(y1-y0)
                if best is None or area < best[0]:
                    best = (area, r)
        return best[1] if best else None

    def _hit_newbtn(self, ex, ey):
        x, y = self.canvas.canvasx(ex), self.canvas.canvasy(ey); s = self.scale
        for b in reversed(self.new_buttons):
            if b["absl"]*s <= x <= (b["absl"]+b["w"])*s and b["abst"]*s <= y <= (b["abst"]+b["h"])*s:
                corner = (x >= (b["absl"]+b["w"])*s - 7 and y >= (b["abst"]+b["h"])*s - 7)
                return b, corner
        return None, False

    # ---------------- etkileşim ----------------
    def _down(self, e):
        b, corner = self._hit_newbtn(e.x, e.y)
        if b:
            self.selected_new = b
            self._drag = ("resize" if corner else "move", b,
                          self.canvas.canvasx(e.x), self.canvas.canvasy(e.y), b["absl"], b["abst"], b["w"], b["h"])
            self.redraw()
            if self.on_select: self.on_select(("newbtn", b))
            return
        if self.add_mode:
            self._drop_button(e.x, e.y)
            return
        hit = self._hit(e.x, e.y)
        if hit:
            n = hit[4]
            self.lbl_sel.config(text=f"{n['nm']} ({n['cls']})  {n.get('w','?')}×{n.get('h','?')}")
            self.selected_new = None; self.redraw()
            if self.on_select: self.on_select(("ctrl", n, hit[7]))

    def _drop_button(self, ex, ey):
        x, y = self.canvas.canvasx(ex), self.canvas.canvasy(ey); s = self.scale
        hit = self._hit(ex, ey)
        parent = hit[4]["nm"] if hit else self.layout["cls"]
        pl, pt = (hit[5], hit[6]) if hit else (0, 0)
        absl, abst = x / s, y / s
        b = {"parent": parent, "l": int(absl - pl), "t": int(abst - pt),
             "absl": absl, "abst": abst, "w": 90, "h": 25, "cap": "Yeni Buton",
             "parent_l": pl, "parent_t": pt}
        self.new_buttons.append(b); self.selected_new = b
        self.add_mode = False; self.btn_add.config(relief="raised", bg="SystemButtonFace")
        self.redraw()
        if self.on_select: self.on_select(("newbtn", b))
        if self.on_newbutton: self.on_newbutton(b)

    def _move(self, e):
        if not self._drag: return
        kind, b, sx, sy, bl, bt, bw, bh = self._drag
        cx, cy = self.canvas.canvasx(e.x), self.canvas.canvasy(e.y); s = self.scale
        if kind == "move":
            b["absl"] = bl + (cx - sx) / s; b["abst"] = bt + (cy - sy) / s
            b["l"] = int(b["absl"] - b["parent_l"]); b["t"] = int(b["abst"] - b["parent_t"])
        else:
            b["w"] = max(20, int(bw + (cx - sx) / s)); b["h"] = max(14, int(bh + (cy - sy) / s))
        self.redraw()

    def _up(self, e):
        if self._drag:
            self._drag = None
            if self.on_newbutton and self.selected_new: self.on_newbutton(self.selected_new)

    def _dbl(self, e):
        hit = self._hit(e.x, e.y)
        if hit and family(hit[4]["cls"]) == "grid" and self.on_grid:
            self.on_grid(hit[4]["nm"])
