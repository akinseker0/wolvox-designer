#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""werp_semboller.tsv -> script tip-kaydina alinmis siniflar (RemObjects SIRegister/RIRegister).
SI* = derleme-zamani (tip+imza), RI* = calisma-zamani (gercek cagri baglama)."""
import re, collections

SYM = r"C:\Users\Akın\Documents\WolvoxDesigner\plugin\.claude\skills\wolvox-ic-yapi\data\werp-index\werp_semboller.tsv"
OUT = r"C:\Users\Akın\Documents\WolvoxDesigner\plugin\.claude\skills\wolvox-ic-yapi\data\werp-index\script_kayitli_siniflar.tsv"

# SIRegisterTXXX / RIRegisterTXXX  (tek sinif), ayrica SIRegister_Unit (toplu) ayri
rx = re.compile(r"^(0x[0-9A-Fa-f]+)\t([^\t]+)\t([^\t]+\.(SI|RI)Register(T[A-Za-z0-9_]+))\s*$")
cls = collections.defaultdict(lambda: {"SI": None, "RI": None, "unit": None})
for ln in open(SYM, encoding="utf-8"):
    m = rx.match(ln.rstrip("\n"))
    if not m:
        continue
    va, unit, sym, kind, cname = m.group(1), m.group(2), m.group(3), m.group(4), m.group(5)
    cls[cname]["unit"] = unit
    cls[cname][kind] = va

# kategori = unit sonundaki ad (stdctrls/extctrls/DB/classes/controls/forms/graphics...)
def kat(u):
    return re.sub(r"^uPS[CRI]_?", "", u) or u

rows = []
for cname, d in cls.items():
    rows.append((kat(d["unit"]), cname, d["unit"], d["SI"] or "-", d["RI"] or "-"))
rows.sort(key=lambda r: (r[0].lower(), r[1]))

with open(OUT, "w", encoding="utf-8") as f:
    f.write("kategori\tsinif\tunit\tSI_va(derleme)\tRI_va(calisma)\n")
    for r in rows:
        f.write("\t".join(r) + "\n")

bykat = collections.Counter(r[0] for r in rows)
print(f"Script tip-kaydina alinmis sinif: {len(rows)}")
print("Kategori dagilimi:")
for k, c in bykat.most_common():
    print(f"  {c:3d}  {k}")
# hem SI hem RI olanlar = tam baglanmis
full = sum(1 for r in rows if r[3] != "-" and r[4] != "-")
print(f"Hem SI hem RI (tam baglanmis): {full}  / sadece SI: {sum(1 for r in rows if r[4]=='-')}")
