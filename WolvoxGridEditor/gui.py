"""Wolvox Grid Düzenleyici — görsel arayüz (Tkinter).

Tüm Wolvox formlarını listeler, seçilen formun grid'inin sütunlarını
(sıra, görünürlük, genişlik, renk, dondurulan sütun, satır yüksekliği) düzenlemeyi
ve düzeni seçili kullanıcılara dağıtmayı sağlar. .agr dosyalarını Wolvox'un
yazdığı biçimle (UTF-8 BOM, CRLF) kaydeder; yazmadan önce .bak yedeği alır.
"""
from __future__ import annotations
import os, sys, traceback
import tkinter as tk
from tkinter import ttk, messagebox, colorchooser, filedialog

from manager import Project
from agr import color_to_rgb, rgb_to_color
from preview import GridPreview


class App(tk.Tk):
    def __init__(self):
        super().__init__()
        self.title("Wolvox Designer  ·  by akinseker")
        self.geometry("1180x720")
        self.minsize(960, 600)
        self.project: Project | None = None
        self.rows = []          # aktif gridin MergedColumn listesi (düzenlenebilir sıra)
        self.layout = None      # altındaki GridLayout
        self._build()
        self._autodetect()

    # ---------------- arayüz ----------------
    def _build(self):
        top = ttk.Frame(self, padding=6); top.pack(fill="x")
        ttk.Label(top, text="Wolvox Designer", font=("Segoe UI", 11, "bold")).pack(side="left", padx=(0, 2))
        ttk.Label(top, text="by akinseker", foreground="#1565c0").pack(side="left", padx=(0, 16))
        ttk.Label(top, text="Wolvox Erp:").pack(side="left")
        self.var_root = tk.StringVar()
        ttk.Entry(top, textvariable=self.var_root, width=48).pack(side="left", padx=4)
        ttk.Button(top, text="…", width=3, command=self._pick_root).pack(side="left")
        ttk.Button(top, text="Yükle", command=self._load_root).pack(side="left", padx=4)
        ttk.Label(top, text="Kullanıcı:").pack(side="left", padx=(16, 2))
        self.var_user = tk.StringVar()
        self.cmb_user = ttk.Combobox(top, textvariable=self.var_user, width=16, state="readonly")
        self.cmb_user.pack(side="left")
        self.cmb_user.bind("<<ComboboxSelected>>", lambda e: (self._detect_backend(), self._reload_grid()))
        self.lbl_backend = ttk.Label(top, text="", foreground="#0a7"); self.lbl_backend.pack(side="left", padx=12)
        self.backend = None
        ttk.Button(top, text="Dışa Aktar", command=self._export_layouts).pack(side="left", padx=(12, 2))
        ttk.Button(top, text="İçe Aktar", command=self._import_layouts).pack(side="left")
        # güncelleme kontrolü
        self.lbl_catalog = ttk.Label(top, text="", foreground="#a60"); self.lbl_catalog.pack(side="right")
        self.btn_refresh = ttk.Button(top, text="Katalog Yenile", command=self._refresh_catalog)
        self.btn_refresh.pack(side="right", padx=4)

        main = ttk.Panedwindow(self, orient="horizontal"); main.pack(fill="both", expand=True, padx=6, pady=6)

        # sol: form listesi
        left = ttk.Frame(main); main.add(left, weight=1)
        ttk.Label(left, text="Form ara:").pack(anchor="w")
        self.var_search = tk.StringVar(); self.var_search.trace_add("write", lambda *a: self._filter_forms())
        ttk.Entry(left, textvariable=self.var_search).pack(fill="x")
        self.lst_forms = tk.Listbox(left, width=34, activestyle="dotbox")
        self.lst_forms.pack(fill="both", expand=True, pady=4)
        self.lst_forms.bind("<<ListboxSelect>>", lambda e: self._on_form())
        self.lbl_formcount = ttk.Label(left, text=""); self.lbl_formcount.pack(anchor="w")

        # orta/sağ: sekmeler (Grid Düzeni | Form Tasarımı)
        self.nb = ttk.Notebook(main); main.add(self.nb, weight=3)
        right = ttk.Frame(self.nb); self.nb.add(right, text="  Grid Düzeni  ")
        design = ttk.Frame(self.nb); self.nb.add(design, text="  Form Tasarımı  ")
        dbar = ttk.Frame(design); dbar.pack(side="bottom", fill="x")
        ttk.Button(dbar, text="Seçili Yeni Butonun Script'ini Üret", command=self._design_btn_script).pack(side="left", padx=4, pady=3)
        self.lbl_design = ttk.Label(dbar, text="Buton Ekle → ekrana bırak → sürükle/boyutlandır → bu düğme ile script üret")
        self.lbl_design.pack(side="left", padx=8)
        from formview import FormView
        self.formview = FormView(design, on_grid=self._design_grid,
                                 on_newbutton=self._design_newbutton, on_select=self._design_select)
        self.formview.pack(fill="both", expand=True)
        self.nb.bind("<<NotebookTabChanged>>", lambda e: self._on_tab())

        bar = ttk.Frame(right); bar.pack(fill="x")
        ttk.Label(bar, text="Grid:").pack(side="left")
        self.var_grid = tk.StringVar()
        self.cmb_grid = ttk.Combobox(bar, textvariable=self.var_grid, width=24, state="readonly")
        self.cmb_grid.pack(side="left", padx=4)
        self.cmb_grid.bind("<<ComboboxSelected>>", lambda e: (self._pick_best_variant(), self._reload_grid()))
        self.var_variant = tk.StringVar(value="")
        ttk.Label(bar, text="Düzen:").pack(side="left", padx=(12, 2))
        self.cmb_variant = ttk.Combobox(bar, textvariable=self.var_variant, width=22, state="readonly")
        self.cmb_variant.pack(side="left")
        self.cmb_variant.bind("<<ComboboxSelected>>", lambda e: self._reload_grid())
        self.lbl_ds = ttk.Label(bar, text=""); self.lbl_ds.pack(side="left", padx=12)

        # --- alt çubuklar en altta sabitlensin (önce pack side=bottom) ---
        sb = ttk.Frame(right)       # kaydet çubuğu
        tb = ttk.Frame(right)       # araç çubuğu
        sb.pack(side="bottom", fill="x", pady=6)
        tb.pack(side="bottom", fill="x")

        # üst: Wolvox gibi önizleme  |  alt: detay liste  (dikey bölünür)
        body = ttk.Panedwindow(right, orient="vertical"); body.pack(fill="both", expand=True, pady=4)
        pv = ttk.Labelframe(body, text="Önizleme (Wolvox görünümü) — başlığı sürükle=sırala, kenardan çek=genişlet, sağ tık=gizle/renk")
        self.preview = GridPreview(pv, get_rows=lambda: self.rows,
                                   on_change=self._preview_changed, on_select=self._select_index)
        self.preview.pack(fill="both", expand=True, padx=2, pady=2)
        body.add(pv, weight=3)

        lf = ttk.Labelframe(body, text="Alan listesi")
        cols = ("vis", "field", "caption", "width", "color")
        self.tree = ttk.Treeview(lf, columns=cols, show="headings", selectmode="browse", height=8)
        for c, t, w in (("vis", "Görünür", 64), ("field", "Alan", 200), ("caption", "Başlık", 240),
                        ("width", "Genişlik", 80), ("color", "Renk", 110)):
            self.tree.heading(c, text=t); self.tree.column(c, width=w, anchor="w")
        self.tree.pack(fill="both", expand=True)
        self.tree.bind("<Double-1>", self._on_double)
        self.tree.bind("<<TreeviewSelect>>", lambda e: self.preview.redraw() if self._sync_sel() else None)
        self.tree.bind("<space>", lambda e: self._toggle_visible())
        self.tree.tag_configure("hidden", foreground="#999")
        body.add(lf, weight=2)
        ttk.Button(tb, text="▲ Yukarı", command=lambda: self._move(-1)).pack(side="left")
        ttk.Button(tb, text="▼ Aşağı", command=lambda: self._move(1)).pack(side="left", padx=(4, 12))
        ttk.Button(tb, text="Görünürlüğü Değiştir", command=self._toggle_visible).pack(side="left")
        ttk.Button(tb, text="Genişlik…", command=self._edit_width).pack(side="left", padx=4)
        ttk.Button(tb, text="Renk…", command=self._edit_color).pack(side="left")
        ttk.Label(tb, text="   Dondurulan sütun:").pack(side="left")
        self.var_fixed = tk.IntVar(value=0)
        ttk.Spinbox(tb, from_=0, to=10, width=4, textvariable=self.var_fixed).pack(side="left")
        ttk.Label(tb, text=" Satır yük.:").pack(side="left")
        self.var_rowh = tk.IntVar(value=17)
        ttk.Spinbox(tb, from_=12, to=40, width=4, textvariable=self.var_rowh).pack(side="left")
        self.var_fixed.trace_add("write", lambda *a: self._apply_params())
        self.var_rowh.trace_add("write", lambda *a: self._apply_params())

        # kaydet çubuğu (sb yukarıda tanımlandı, en altta)
        ttk.Button(sb, text="Kaydet (bu kullanıcı)", command=self._save).pack(side="left")
        ttk.Button(sb, text="Kaydet + Kullanıcılara Dağıt…", command=self._deploy).pack(side="left", padx=6)
        ttk.Button(sb, text="Diskten Yeniden Oku", command=self._reload_grid).pack(side="left")
        ttk.Button(sb, text="↶ İlk Haline Getir", command=self._restore_orig).pack(side="left", padx=(12, 2))
        ttk.Button(sb, text="Yedeklerden Geri Al…", command=self._restore_pick).pack(side="left")
        ttk.Button(sb, text="➕ Ek Kolon Üret", command=self._colgen).pack(side="right")
        ttk.Button(sb, text="➕ Buton Üret", command=self._buttongen).pack(side="right", padx=4)
        self.status = ttk.Label(self, text="", relief="sunken", anchor="w"); self.status.pack(fill="x", side="bottom")

    # ---------------- veri ----------------
    def _say(self, msg): self.status.config(text=msg); self.update_idletasks()

    def _autodetect(self):
        roots = Project.find_roots()
        if roots:
            self.var_root.set(roots[0]); self._load_root()
        else:
            self._say("Wolvox bulunamadı — Erp klasörünü seç.")

    def _pick_root(self):
        d = filedialog.askdirectory(title="Wolvox ...\\Erp klasörünü seç")
        if d: self.var_root.set(d)

    def _load_root(self):
        root = self.var_root.get().strip()
        if not os.path.isdir(os.path.join(root, "Settings", "Ini")):
            messagebox.showerror("Hata", "Seçilen klasörde Settings\\Ini yok. Wolvox9\\Erp klasörünü seç."); return
        try:
            self.project = Project(root)
        except Exception as e:
            messagebox.showerror("Hata", f"Katalog yüklenemedi:\n{e}"); return
        users = self.project.users()
        self.cmb_user["values"] = users
        if users and not self.var_user.get(): self.var_user.set(users[0])
        self._all_forms = self.project.forms()
        self._filter_forms()
        self._detect_backend()
        self._check_catalog()
        self._say(f"{root} • {len(self._all_forms)} form • kullanıcı: {', '.join(users)} • Veritabanı: {self.backend or '?'}")

    # ---------------- dışa / içe aktarma ----------------
    def _export_layouts(self):
        if not self.project or not self.var_user.get():
            messagebox.showinfo("Önce yükle", "Önce Wolvox klasörünü ve kullanıcıyı seç."); return
        scope = messagebox.askyesnocancel("Dışa Aktar",
            f"'{self.var_user.get()}' kullanıcısının TÜM grid düzenleri aktarılsın mı?\n\n"
            "Evet = tümü\nHayır = sadece seçili form\nİptal = vazgeç")
        if scope is None: return
        only = None if scope else getattr(self, "_cur_form", None)
        if scope is False and not only:
            messagebox.showinfo("Form seç", "Sadece seçili form için önce soldan bir form seç."); return
        p = filedialog.asksaveasfilename(defaultextension=".wdpkg",
                                         filetypes=[("Wolvox Designer paketi", "*.wdpkg"), ("JSON", "*.json")],
                                         initialfile=f"gridduzen_{self.var_user.get()}{'_'+only if only else ''}.wdpkg")
        if not p: return
        try:
            n = self.project.export_layouts(self.var_user.get(), p, only_form=only)
        except Exception as e:
            messagebox.showerror("Hata", str(e)); return
        messagebox.showinfo("Tamam", f"{n} grid düzeni paketlendi:\n{p}\n\nBu dosyayı müşteriye verip 'İçe Aktar' ile yükleyebilirsin.")
        self._say(f"{n} düzen dışa aktarıldı: {p}")

    def _import_layouts(self):
        if not self.project:
            messagebox.showinfo("Önce yükle", "Önce Wolvox klasörünü seç."); return
        p = filedialog.askopenfilename(filetypes=[("Wolvox Designer paketi", "*.wdpkg"), ("JSON", "*.json"), ("Tümü", "*.*")])
        if not p: return
        users = self.project.users()
        d = tk.Toplevel(self); d.title("İçe Aktar"); d.transient(self); d.grab_set()
        ttk.Label(d, text="Düzenler hangi kullanıcıya yazılsın?", padding=10).pack(anchor="w")
        v_u = tk.StringVar(value=self.var_user.get() or (users[0] if users else ""))
        for u in users:
            ttk.Radiobutton(d, text=u, variable=v_u, value=u).pack(anchor="w", padx=20)
        v_ow = tk.BooleanVar(value=True)
        ttk.Checkbutton(d, text="Mevcut düzenlerin üzerine yaz (yedekle)", variable=v_ow).pack(anchor="w", padx=12, pady=6)
        def go():
            try:
                yaz, atla, meta = self.project.import_layouts(p, v_u.get(), overwrite=v_ow.get())
            except Exception as e:
                messagebox.showerror("Hata", str(e)); return
            d.destroy()
            messagebox.showinfo("Tamam", f"İçe aktarıldı.\nYazılan: {yaz}  Atlanan: {atla}\n"
                                f"Kaynak: {meta.get('kaynak_kullanici')} • Wolvox {meta.get('surum')}\n\n"
                                "Wolvox'ta ilgili formları kapatıp açınca düzenler gelir.")
            if v_u.get() == self.var_user.get() and getattr(self, "_cur_form", None):
                self._reload_grid()
            self._say(f"İçe aktarıldı: {yaz} düzen -> {v_u.get()}")
        ttk.Button(d, text="İçe Aktar", command=go).pack(pady=10)

    # ---------------- güncelleme kontrolü ----------------
    def _check_catalog(self):
        try:
            durum, kurulu, katalog = self.project.catalog_status()
        except Exception:
            self.lbl_catalog.config(text=""); return
        if durum == "guncel":
            self.lbl_catalog.config(text=f"✓ Katalog güncel (Wolvox {kurulu})", foreground="#0a7")
        elif durum == "eski":
            self.lbl_catalog.config(text=f"⚠ Wolvox {kurulu} (katalog {katalog}) — Yenile!", foreground="#c00")
            messagebox.showinfo("Wolvox güncellenmiş",
                                f"Kurulu Wolvox sürümü: {kurulu}\nKatalog sürümü: {katalog}\n\n"
                                "Formlar değişmiş olabilir. 'Katalog Yenile' ile güncel formları tanıtabilirsin.")
        else:
            self.lbl_catalog.config(text="Katalog durumu bilinmiyor", foreground="#a60")

    def _refresh_catalog(self):
        if not self.project: return
        if not messagebox.askyesno("Katalog Yenile",
                                   "Kurulu werp.exe okunup form/grid kataloğu yeniden üretilecek (~birkaç saniye). Devam?"):
            return
        self._say("Katalog yenileniyor…")
        try:
            meta = self.project.refresh_catalog()
        except Exception as e:
            messagebox.showerror("Hata", f"Katalog yenilenemedi:\n{e}"); return
        self._all_forms = self.project.forms()
        self._filter_forms()
        self._check_catalog()
        messagebox.showinfo("Tamam", f"Katalog yenilendi.\nWolvox {meta.get('version')} • {meta.get('forms')} form • {meta.get('grids')} grid")
        self._say(f"Katalog yenilendi: Wolvox {meta.get('version')} • {meta.get('forms')} form")

    # ---------------- form tasarım sekmesi ----------------
    def _on_tab(self):
        if self.nb.index("current") == 1 and getattr(self, "_cur_form", None):
            self._load_design()

    def _load_design(self):
        lay = self.project.layout.get(self._cur_form)
        if lay:
            self.formview.set_form(lay)
        else:
            self.formview.set_form({"cls": self._cur_form, "w": 800, "h": 600,
                                    "cap": "(yerleşim yok — Katalog Yenile gerekebilir)"})

    def _design_grid(self, grid_name):
        """Form tasarımında grid'e çift tık -> Grid Düzeni sekmesinde aç."""
        if grid_name in self.project.grids(self._cur_form):
            self.var_grid.set(grid_name); self.nb.select(0); self._reload_grid()

    def _design_newbutton(self, b):
        """Form tasarımında buton bırakıldı/taşındı -> durum çubuğu."""
        self._say(f"Yeni buton: parent={b['parent']} konum=({b['l']},{b['t']}) {b['w']}×{b['h']} '{b['cap']}'  "
                  f"— script için sağ alttaki 'Buton Script Üret'")

    def _design_select(self, sel):
        if sel and sel[0] == "ctrl":
            n = sel[1]
            self._say(f"Seçili: {n['nm']} ({n['cls']})")
        elif sel and sel[0] == "newbtn":
            b = sel[1]
            self.lbl_design.config(text=f"Seçili yeni buton: '{b['cap']}' parent={b['parent']} ({b['l']},{b['t']}) {b['w']}×{b['h']}")

    def _design_btn_script(self):
        b = getattr(self.formview, "selected_new", None)
        if not b:
            messagebox.showinfo("Buton yok", "Önce 'Buton Ekle' ile ekrana bir buton bırak ve seç."); return
        self._buttongen(prefill=b)

    def _detect_backend(self):
        try:
            self.backend = self.project.detect_backend(self.var_user.get())
        except Exception:
            self.backend = None
        if self.backend:
            self.lbl_backend.config(text=f"● Veritabanı: {self.backend}",
                                    foreground="#0a7" if self.backend == "Firebird" else "#06c")
        else:
            self.lbl_backend.config(text="● Veritabanı: ? (tespit edilemedi)", foreground="#a60")

    def _filter_forms(self):
        q = self.var_search.get().lower()
        self.lst_forms.delete(0, "end")
        self._shown = []
        for cls, cap, n in getattr(self, "_all_forms", []):
            if q in cls.lower() or q in (cap or "").lower():
                self.lst_forms.insert("end", f"{cap}  ·  {cls}  ({n})")
                self._shown.append(cls)
        self.lbl_formcount.config(text=f"{len(self._shown)} form")

    def _on_form(self):
        sel = self.lst_forms.curselection()
        if not sel or not self.project: return
        cls = self._shown[sel[0]]
        grids = list(self.project.grids(cls))
        self.cmb_grid["values"] = grids
        if grids: self.var_grid.set(grids[0])
        self._cur_form = cls
        self._pick_best_variant()
        self._refresh_variants()
        self._reload_grid()
        # Form Tasarımı sekmesi açıksa onu da yenile (yoksa hep önceki form görünür)
        try:
            if self.nb.index("current") == 1:
                self._load_design()
        except Exception:
            pass

    def _pick_best_variant(self):
        """Grid'in mevcut düzenini yansıtan varyantı (sütunu olan .agr) otomatik seç."""
        if not self.var_grid.get(): return
        bv = self.project.best_variant(self.var_user.get(), self._cur_form, self.var_grid.get())
        self.var_variant.set("İkincil (_o.agr)" if bv == "_o" else "Ana düzen (.agr)")

    def _refresh_variants(self):
        if not self.project or not getattr(self, "_cur_form", None): return
        u, g = self.var_user.get(), self.var_grid.get()
        var = self.project.agr_variants(u, self._cur_form, g) if g else {}
        labels = {"": "Ana düzen (.agr)", "_o": "İkincil (_o.agr)"}
        vals = [labels[v] + (" ✓" if v in var else " (yok)") for v in ("", "_o")]
        self.cmb_variant["values"] = vals
        if not self.var_variant.get() or self.var_variant.get() not in vals:
            self.var_variant.set(vals[0])

    def _variant_code(self):
        return "_o" if self.var_variant.get().startswith("İkincil") else ""

    def _reload_grid(self):
        if not self.project or not getattr(self, "_cur_form", None) or not self.var_grid.get():
            return
        self._refresh_variants()
        try:
            rows, layout = self.project.merged(self.var_user.get(), self._cur_form,
                                               self.var_grid.get(), self._variant_code())
        except Exception as e:
            messagebox.showerror("Hata", f"Grid okunamadı:\n{e}\n{traceback.format_exc()}"); return
        self.rows, self.layout = rows, layout
        if hasattr(self, "preview"): self.preview.selected = None
        self.var_fixed.set(layout.fixedcols)
        self.var_rowh.set(layout.rowsheight)
        gi = self.project.grids(self._cur_form).get(self.var_grid.get(), {})
        self.lbl_ds.config(text=f"DataSet: {gi.get('dataset') or '?'}")
        self._refresh_tree()
        if not self.rows:
            self.lbl_ds.config(text="⚠ Bu grid'in sütunları çalışma anında oluşur (özel rapor / dinamik grid). "
                                    "Wolvox'ta formu açıp sütunları oluşturunca burada görünür.")
        self._say(f"{self._cur_form} / {self.var_grid.get()}{self._variant_code()} — {len(self.rows)} alan "
                  f"({sum(1 for r in self.rows if r.visible)} görünür)")

    def _refresh_tree(self, keep=None):
        self.tree.delete(*self.tree.get_children())
        for i, r in enumerate(self.rows):
            self.tree.insert("", "end", iid=str(i),
                             values=("☑" if r.visible else "☐", r.field, r.caption,
                                     r.width if r.visible else "-", f"{r.color}"),
                             tags=() if r.visible else ("hidden",))
        if keep is not None and 0 <= keep < len(self.rows):
            self.tree.selection_set(str(keep)); self.tree.focus(str(keep)); self.tree.see(str(keep))
        if hasattr(self, "preview"):
            self.preview.set_params(self.var_rowh.get() or 17, self.var_fixed.get() or 0)
            self.preview.selected = keep if keep is not None else self.preview.selected
            self.preview.redraw()

    def _sel(self):
        s = self.tree.selection()
        return int(s[0]) if s else None

    # --- önizleme <-> liste senkronu ---
    def _preview_changed(self):
        """Önizlemede sütun taşındı/boyutlandı/gizlendi/renklendi -> listeyi tazele."""
        self._refresh_tree(keep=self.preview.selected)

    def _select_index(self, i):
        """Önizlemede sütun seçildi -> listede de seç."""
        if 0 <= i < len(self.rows):
            self.tree.selection_set(str(i)); self.tree.focus(str(i)); self.tree.see(str(i))

    def _sync_sel(self):
        """Listede seçim değişti -> önizleme seçilisini eşitle."""
        i = self._sel()
        if i is not None and hasattr(self, "preview"):
            self.preview.selected = i
            return True
        return False

    def _apply_params(self):
        """Dondurma / satır yüksekliği değişince önizlemeyi güncelle."""
        if hasattr(self, "preview") and self.rows:
            try:
                self.preview.set_params(self.var_rowh.get() or 17, self.var_fixed.get() or 0)
                self.preview.redraw()
            except tk.TclError:
                pass

    # ---------------- düzenleme ----------------
    def _move(self, d):
        i = self._sel()
        if i is None: return
        j = i + d
        if not (0 <= j < len(self.rows)): return
        self.rows[i], self.rows[j] = self.rows[j], self.rows[i]
        self._refresh_tree(keep=j)

    def _toggle_visible(self):
        i = self._sel()
        if i is None: return
        self.rows[i].visible = not self.rows[i].visible
        if self.rows[i].visible and self.rows[i].width <= 0:
            self.rows[i].width = 80
        self._refresh_tree(keep=i)

    def _edit_width(self):
        i = self._sel()
        if i is None: return
        self._popup_int("Genişlik (piksel)", self.rows[i].width, lambda v: self._set_width(i, v))

    def _set_width(self, i, v):
        self.rows[i].width = max(0, v);
        if v > 0: self.rows[i].visible = True
        self._refresh_tree(keep=i)

    def _edit_color(self):
        i = self._sel()
        if i is None: return
        init = "#%02x%02x%02x" % color_to_rgb(self.rows[i].color)
        res = colorchooser.askcolor(init, title=f"{self.rows[i].caption} — hücre rengi")
        if res and res[0]:
            r, g, b = map(int, res[0])
            self.rows[i].color = rgb_to_color(r, g, b)
            self._refresh_tree(keep=i)

    def _on_double(self, e):
        col = self.tree.identify_column(e.x)
        i = self._sel()
        if i is None: return
        if col == "#1": self._toggle_visible()
        elif col == "#4": self._edit_width()
        elif col == "#5": self._edit_color()

    def _popup_int(self, title, val, cb):
        d = tk.Toplevel(self); d.title(title); d.transient(self); d.grab_set(); d.resizable(False, False)
        ttk.Label(d, text=title).pack(padx=12, pady=(12, 4))
        v = tk.IntVar(value=val); e = ttk.Spinbox(d, from_=0, to=2000, textvariable=v, width=10)
        e.pack(padx=12); e.focus_set()
        def ok(): cb(v.get()); d.destroy()
        ttk.Button(d, text="Tamam", command=ok).pack(pady=10); d.bind("<Return>", lambda ev: ok())

    # ---------------- kaydetme ----------------
    def _rows_payload(self):
        return [{"field": r.field, "visible": r.visible, "width": r.width,
                 "width_hidden": -1, "color": r.color} for r in self.rows]

    def _make_layout(self):
        return self.project.build_layout(self._cur_form, self.var_grid.get(), self._rows_payload(),
                                         selfgrid={"FIXEDCOLS": self.var_fixed.get(), "ROWSHEIGHT": self.var_rowh.get()},
                                         base=self.layout)

    def _save(self):
        if not self.layout: return
        try:
            g = self._make_layout()
            path = self.project.agr_path(self.var_user.get(), self._cur_form, self.var_grid.get(), self._variant_code())
            os.makedirs(os.path.dirname(path), exist_ok=True)
            g.save(path, backup=True)
            self.layout = g
            self._say(f"Kaydedildi: {path}  (yedek: .bak)")
            messagebox.showinfo("Tamam", f"Kaydedildi:\n{path}\n\nYedek: {os.path.basename(path)}.bak\n"
                                         "Wolvox'ta formu kapatıp açınca düzen gelir.")
        except Exception as e:
            messagebox.showerror("Hata", f"Kaydedilemedi:\n{e}")

    def _cur_path(self):
        return self.project.agr_path(self.var_user.get(), self._cur_form, self.var_grid.get(), self._variant_code())

    def _restore_orig(self):
        if not self.project or not getattr(self, "_cur_form", None): return
        from agr import list_backups, restore_backup
        path = self._cur_path()
        orig = path + ".orig"
        if not os.path.exists(orig):
            messagebox.showinfo("Yedek yok", "Bu grid için henüz kaydetme yapılmadığından ilk-orijinal yedeği yok.\n"
                                "(İlk kaydetmede otomatik .orig oluşur.)"); return
        if messagebox.askyesno("İlk haline getir", "Bu gridin düzeni ilk (hiç değiştirilmemiş) haline döndürülecek.\nDevam?"):
            restore_backup(orig, path); self._reload_grid()
            self._say("İlk orijinal geri yüklendi.")

    def _restore_pick(self):
        if not self.project or not getattr(self, "_cur_form", None): return
        from agr import list_backups, restore_backup
        path = self._cur_path()
        baks = list_backups(path)
        if not baks:
            messagebox.showinfo("Yedek yok", "Bu grid için henüz yedek oluşmadı."); return
        d = tk.Toplevel(self); d.title("Yedeklerden geri al"); d.transient(self); d.grab_set()
        ttk.Label(d, text="Geri alınacak yedeği seç:").pack(anchor="w", padx=12, pady=8)
        lb = tk.Listbox(d, width=48, height=min(12, len(baks)))
        for label, _ in baks: lb.insert("end", label)
        lb.pack(padx=12); lb.selection_set(0)
        def go():
            s = lb.curselection()
            if not s: return
            restore_backup(baks[s[0]][1], path); d.destroy(); self._reload_grid()
            self._say(f"Geri alındı: {baks[s[0]][0]}")
        ttk.Button(d, text="Geri Al", command=go).pack(pady=10)

    def _colgen(self):
        if not self.project or not getattr(self, "_cur_form", None) or not self.var_grid.get():
            messagebox.showinfo("Önce grid seç", "Önce soldan bir form ve üstten bir grid seç."); return
        import colgen
        gi = self.project.grids(self._cur_form).get(self.var_grid.get(), {})
        ds = gi.get("dataset") or ""
        known = [f[0] for f in gi.get("fields", [])]
        capmap = {f[0]: (f[1] if len(f) > 1 and f[1] else f[0]) for f in gi.get("fields", [])}

        d = tk.Toplevel(self); d.title("Ek Hesaplanmış Kolon Üret"); d.transient(self); d.grab_set()
        d.geometry("860x620")
        top = ttk.Frame(d, padding=8); top.pack(fill="x")
        ttk.Label(top, text=f"Form: {self._cur_form}    Grid: {self.var_grid.get()}    DataSet: {ds or '?'}",
                  font=("Segoe UI", 9, "bold")).pack(anchor="w")
        if not ds:
            ttk.Label(top, foreground="#b00", text="Bu grid'in DataSet'i katalogda yok; script'te DataSet adını elle düzelt.").pack(anchor="w")

        frm = ttk.Frame(d, padding=8); frm.pack(fill="x")
        ttk.Label(frm, text="Kolon alan adı:").grid(row=0, column=0, sticky="w")
        v_field = tk.StringVar(value="YENI_KOLON"); ttk.Entry(frm, textvariable=v_field, width=22).grid(row=0, column=1, sticky="w", padx=4)
        ttk.Label(frm, text="Başlık:").grid(row=0, column=2, sticky="w")
        v_cap = tk.StringVar(value="Yeni Kolon"); ttk.Entry(frm, textvariable=v_cap, width=22).grid(row=0, column=3, sticky="w", padx=4)
        ttk.Label(frm, text="Genişlik:").grid(row=0, column=4, sticky="w")
        v_w = tk.IntVar(value=90); ttk.Spinbox(frm, from_=20, to=600, textvariable=v_w, width=6).grid(row=0, column=5, sticky="w", padx=4)
        ttk.Label(frm, text="Tip:").grid(row=1, column=0, sticky="w", pady=4)
        v_type = tk.StringVar(value="Sayı"); ttk.Combobox(frm, textvariable=v_type, values=list(colgen.PASCAL_TYPE), width=10, state="readonly").grid(row=1, column=1, sticky="w", padx=4)
        ttk.Label(frm, text="Formül tipi:").grid(row=1, column=2, sticky="w")
        v_mode = tk.StringVar(value="ifade")
        ttk.Radiobutton(frm, text="İfade (alanlarla)", variable=v_mode, value="ifade").grid(row=1, column=3, sticky="w")
        ttk.Radiobutton(frm, text="SQL (satır başına)", variable=v_mode, value="sql").grid(row=1, column=4, columnspan=2, sticky="w")
        ttk.Label(frm, text="Veritabanı (SQL lehçesi):").grid(row=2, column=0, sticky="w", pady=4)
        det = self.backend or ""
        v_dialect = tk.StringVar(value=(f"Otomatik ({det})" if det else "Otomatik"))
        ttk.Combobox(frm, textvariable=v_dialect, width=18, state="readonly",
                     values=[f"Otomatik ({det})" if det else "Otomatik", "Firebird", "MSSQL"]).grid(row=2, column=1, sticky="w", padx=4)
        ttk.Label(frm, text="(SUM/COUNT/MAX/tek-değer ikisinde de aynı; satır sınırı FB=FIRST, MSSQL=TOP)",
                  foreground="#666").grid(row=2, column=2, columnspan=4, sticky="w")

        mid = ttk.Frame(d, padding=8); mid.pack(fill="both", expand=True)
        ttk.Label(mid, text="Formül  (alanı eklemek için sağdaki listeye çift tıkla; alanlar [KÖŞELİ] yazılır):").pack(anchor="w")
        body = ttk.Frame(mid); body.pack(fill="both", expand=True)
        txt_formula = tk.Text(body, height=4, wrap="word"); txt_formula.pack(side="left", fill="both", expand=True)
        txt_formula.insert("1.0", "[" + (known[0] if known else "ALAN1") + "] - [" + (known[1] if len(known) > 1 else "ALAN2") + "]")
        flst = tk.Listbox(body, width=34); flst.pack(side="right", fill="y", padx=(6, 0))
        for f in known:
            flst.insert("end", f"{f}  ·  {capmap.get(f, '')}")
        def ins_field(e=None):
            s = flst.curselection()
            if s: txt_formula.insert("insert", "[" + known[s[0]] + "]")
        flst.bind("<Double-1>", ins_field)

        out = ttk.Labelframe(d, text="Üretilen script", padding=4); out.pack(fill="both", expand=True, padx=8, pady=4)
        txt_out = tk.Text(out, height=12, wrap="none", font=("Consolas", 9)); txt_out.pack(side="left", fill="both", expand=True)
        sc = ttk.Scrollbar(out, command=txt_out.yview); sc.pack(side="right", fill="y"); txt_out.configure(yscrollcommand=sc.set)

        def cur_dialect():
            d = v_dialect.get()
            if d.startswith("Firebird"): return "Firebird"
            if d.startswith("MSSQL"): return "MSSQL"
            return self.backend  # Otomatik
        def uret():
            res = colgen.generate(self._cur_form, self.var_grid.get(), ds or "DATASET_ADI",
                                  v_field.get(), v_cap.get(), v_w.get(), v_type.get(),
                                  v_mode.get(), txt_formula.get("1.0", "end").strip(),
                                  known_fields=known, dialect=cur_dialect())
            txt_out.delete("1.0", "end"); txt_out.insert("1.0", res["script"])
            if res["unknown_fields"]:
                messagebox.showwarning("Bilinmeyen alan", "Bu alanlar grid'de yok, kontrol et:\n" + ", ".join(res["unknown_fields"]))
        def kopyala():
            self.clipboard_clear(); self.clipboard_append(txt_out.get("1.0", "end").strip())
            self._say("Script panoya kopyalandı. Wolvox: Tanımlar → Script Paket İşlemleri'ne yapıştır.")
        def kaydet():
            p = filedialog.asksaveasfilename(defaultextension=".pas", filetypes=[("Pascal Script", "*.pas"), ("Metin", "*.txt")],
                                             initialfile=f"{self._cur_form}_{v_field.get()}.pas")
            if p:
                with open(p, "w", encoding="utf-8-sig") as f: f.write(txt_out.get("1.0", "end").strip() + "\n")
                self._say(f"Kaydedildi: {p}")

        btn = ttk.Frame(d, padding=(8, 2)); btn.pack(fill="x")
        ttk.Button(btn, text="Script Üret", command=uret).pack(side="left")
        ttk.Button(btn, text="Panoya Kopyala", command=kopyala).pack(side="left", padx=6)
        ttk.Button(btn, text="Dosyaya Kaydet…", command=kaydet).pack(side="left")
        ttk.Label(btn, text="  Kurulum: Tanımlar → Script Paket İşlemleri → formu seç → yapıştır → oncreate & OnCalcFields (After)").pack(side="left", padx=8)
        uret()

    def _buttongen(self, prefill=None):
        if not self.project or not getattr(self, "_cur_form", None):
            messagebox.showinfo("Önce form seç", "Soldan bir form seç."); return
        import buttongen
        info = self.project.catalog.get(self._cur_form, {})
        toolbars = [t["name"] for t in info.get("toolbars", [])]
        panels = info.get("panels", [])
        # SQL alanları için: formun ilk grid'inin alanları (seçili kayıt bağlamı)
        grids = info.get("grids", {})
        first_grid = next(iter(grids.values()), {})
        ds_default = first_grid.get("dataset") or ""
        known = [f[0] for f in first_grid.get("fields", [])]

        d = tk.Toplevel(self); d.title("Buton Üret"); d.transient(self); d.grab_set(); d.geometry("880x660")
        ttk.Label(d, text=f"Form: {self._cur_form}", font=("Segoe UI", 9, "bold"), padding=8).pack(anchor="w")
        frm = ttk.Frame(d, padding=8); frm.pack(fill="x")
        ttk.Label(frm, text="Buton yazısı:").grid(row=0, column=0, sticky="w")
        v_cap = tk.StringVar(value=(prefill or {}).get("cap", "Özel İşlem")); ttk.Entry(frm, textvariable=v_cap, width=24).grid(row=0, column=1, sticky="w", padx=4)
        ttk.Label(frm, text="Nereye:").grid(row=0, column=2, sticky="w")
        v_at = tk.StringVar(value=("panel" if prefill else "toolbar"))
        ttk.Radiobutton(frm, text="Toolbar", variable=v_at, value="toolbar").grid(row=0, column=3, sticky="w")
        ttk.Radiobutton(frm, text="Panel", variable=v_at, value="panel").grid(row=0, column=4, sticky="w")
        ttk.Label(frm, text="Hedef bileşen:").grid(row=1, column=0, sticky="w", pady=4)
        _pf = prefill or {}
        _default_target = _pf.get("parent") or (toolbars[0] if toolbars else (panels[0] if panels else "ToolBar1"))
        v_target = tk.StringVar(value=_default_target)
        cmb_target = ttk.Combobox(frm, textvariable=v_target, width=22, values=toolbars + panels + ([_pf["parent"]] if _pf.get("parent") else []))
        cmb_target.grid(row=1, column=1, sticky="w", padx=4)
        def upd_targets(*a):
            cmb_target["values"] = toolbars if v_at.get() == "toolbar" else panels
            if cmb_target["values"]: v_target.set(cmb_target["values"][0])
        v_at.trace_add("write", upd_targets)
        ttk.Label(frm, text="İş tipi:").grid(row=1, column=2, sticky="w")
        v_act = tk.StringVar(value="mesaj")
        act_cmb = ttk.Combobox(frm, textvariable=v_act, width=28, state="readonly",
                               values=["mesaj — bilgi göster", "sorgu — SELECT çek göster", "execsql — onaylı UPDATE/INSERT", "serbest — kendi kodun"])
        act_cmb.grid(row=1, column=3, columnspan=2, sticky="w")
        act_cmb.set("mesaj — bilgi göster")

        mid = ttk.Labelframe(d, text="İş ayrıntısı", padding=8); mid.pack(fill="both", expand=True, padx=8)
        ttk.Label(mid, text="Mesaj / SQL / kod  (seçili kaydın alanı için [ALAN] yaz):").pack(anchor="w")
        row2 = ttk.Frame(mid); row2.pack(fill="both", expand=True)
        txt_in = tk.Text(row2, height=5, wrap="word"); txt_in.pack(side="left", fill="both", expand=True)
        txt_in.insert("1.0", "Merhaba")
        flst = tk.Listbox(row2, width=30); flst.pack(side="right", fill="y", padx=(6, 0))
        for f in known: flst.insert("end", f)
        flst.bind("<Double-1>", lambda e: txt_in.insert("insert", "[" + known[flst.curselection()[0]] + "]") if flst.curselection() else None)
        ln = ttk.Frame(mid); ln.pack(fill="x", pady=4)
        ttk.Label(ln, text="SQL için dataset (seçili kayıt):").pack(side="left")
        v_ds = tk.StringVar(value=ds_default); ttk.Entry(ln, textvariable=v_ds, width=18).pack(side="left", padx=4)
        ttk.Label(ln, text="Onay metni (execsql):").pack(side="left", padx=(12, 2))
        v_conf = tk.StringVar(value="İşlem yapılsın mı?"); ttk.Entry(ln, textvariable=v_conf, width=24).pack(side="left")

        out = ttk.Labelframe(d, text="Üretilen script", padding=4); out.pack(fill="both", expand=True, padx=8, pady=4)
        txt_out = tk.Text(out, height=12, wrap="none", font=("Consolas", 9)); txt_out.pack(side="left", fill="both", expand=True)
        sc = ttk.Scrollbar(out, command=txt_out.yview); sc.pack(side="right", fill="y"); txt_out.configure(yscrollcommand=sc.set)

        def uret():
            act = v_act.get().split(" ")[0]
            txt = txt_in.get("1.0", "end").strip()
            coords = {}
            if _pf and v_at.get() == "panel":
                coords = dict(left=_pf.get("l", 4), top=_pf.get("t", 2), width=_pf.get("w", 110), height=_pf.get("h", 25))
            res = buttongen.generate(self._cur_form, v_cap.get(), v_cap.get(), v_at.get(), v_target.get(), act,
                                     message=txt, sql=txt, free_body=("  " + txt.replace("\n", "\n  ")),
                                     dataset=v_ds.get(), confirm_text=v_conf.get(), dialect=self.backend, **coords)
            txt_out.delete("1.0", "end"); txt_out.insert("1.0", res["script"])
        def kopyala():
            self.clipboard_clear(); self.clipboard_append(txt_out.get("1.0", "end").strip())
            self._say("Buton script'i panoya kopyalandı.")
        def kaydet():
            p = filedialog.asksaveasfilename(defaultextension=".pas", filetypes=[("Pascal Script", "*.pas"), ("Metin", "*.txt")],
                                             initialfile=f"{self._cur_form}_buton.pas")
            if p:
                open(p, "w", encoding="utf-8-sig").write(txt_out.get("1.0", "end").strip() + "\n"); self._say(f"Kaydedildi: {p}")

        btn = ttk.Frame(d, padding=(8, 2)); btn.pack(fill="x")
        ttk.Button(btn, text="Script Üret", command=uret).pack(side="left")
        ttk.Button(btn, text="Panoya Kopyala", command=kopyala).pack(side="left", padx=6)
        ttk.Button(btn, text="Dosyaya Kaydet…", command=kaydet).pack(side="left")
        ttk.Label(btn, text="  Kurulum: Tanımlar → Script Paket İşlemleri → formu seç → yapıştır → oncreate/onshow (After)").pack(side="left", padx=8)
        act_cmb.bind("<<ComboboxSelected>>", lambda e: uret())
        uret()

    def _deploy(self):
        if not self.layout: return
        users = self.project.users()
        d = tk.Toplevel(self); d.title("Kullanıcılara dağıt"); d.transient(self); d.grab_set()
        ttk.Label(d, text="Bu düzen seçili kullanıcılara yazılacak:").pack(anchor="w", padx=12, pady=8)
        vars = {}
        for u in users:
            v = tk.BooleanVar(value=(u == self.var_user.get())); vars[u] = v
            ttk.Checkbutton(d, text=u, variable=v).pack(anchor="w", padx=20)
        def go():
            chosen = [u for u, v in vars.items() if v.get()]
            if not chosen: return
            try:
                g = self._make_layout()
                w = self.project.deploy(g, self._cur_form, self.var_grid.get(), chosen, self._variant_code())
                d.destroy()
                messagebox.showinfo("Tamam", "Yazıldı:\n" + "\n".join(w.values()))
                self._say(f"{len(w)} kullanıcıya dağıtıldı.")
            except Exception as e:
                messagebox.showerror("Hata", str(e))
        ttk.Button(d, text="Dağıt", command=go).pack(pady=10)


if __name__ == "__main__":
    try:
        App().mainloop()
    except Exception:
        traceback.print_exc()
        input("Hata (kapatmak için Enter)...")
