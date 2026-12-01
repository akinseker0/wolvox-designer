#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""werp.map -> sembol katalogu (benzersiz fonksiyon/metot + VA).
Cikti:
  werp_semboller.tsv   : va  unit  symbol   (adrese gore benzersiz, unit+ad'a gore sirali)
  werp_birimler.tsv    : unit  fonksiyon_sayisi   (azalan)
VA = map colon-sonrasi 8-hex, 0x onekli (bu build icin dogrulanmis)."""
import re

MAP = r"C:\AKINSOFT\Wolvox9\Erp\werp.map"
OUT_SYM  = r"C:\Temp\claude\a8acace2cbff77d8\4caa69fa-08a8-403c-bbbb-ab61202b82cb\scratchpad\idx\werp_semboller.tsv"
OUT_UNIT = r"C:\Temp\claude\a8acace2cbff77d8\4caa69fa-08a8-403c-bbbb-ab61202b82cb\scratchpad\idx\werp_birimler.tsv"

PUB_RE = re.compile(r"^ 0001:([0-9A-Fa-f]{8})\s+([A-Za-z_][\w.$@]*)\s*$")

seen = {}
for enc in ("latin-1",):
    with open(MAP, "r", encoding=enc, errors="replace") as f:
        for ln in f:
            m = PUB_RE.match(ln.rstrip("\n"))
            if not m:
                continue
            va, sym = m.group(1), m.group(2)
            if va in seen:
                continue
            seen[va] = sym

rows = []
units = {}
for va, sym in seen.items():
    unit = sym.split(".", 1)[0]
    rows.append((unit, sym, va))
    units[unit] = units.get(unit, 0) + 1

rows.sort(key=lambda r: (r[0].lower(), r[1].lower()))
with open(OUT_SYM, "w", encoding="utf-8") as f:
    f.write("va\tunit\tsymbol\n")
    for unit, sym, va in rows:
        f.write(f"0x{va}\t{unit}\t{sym}\n")

with open(OUT_UNIT, "w", encoding="utf-8") as f:
    f.write("unit\tfonksiyon\n")
    for u, c in sorted(units.items(), key=lambda x: -x[1]):
        f.write(f"{u}\t{c}\n")

print(f"Benzersiz sembol: {len(rows)}")
print(f"Birim sayisi: {len(units)}")
import os
print(f"werp_semboller.tsv: {os.path.getsize(OUT_SYM)//1024} KB")
