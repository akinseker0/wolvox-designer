#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""werp.exe -> string katalogu (ASCII + UTF-16LE, Turkce dahil) + VA.
Cikti (idx/):
  werp_stringler.tsv     : va  enc(A/W)  text        (tum stringler, benzersiz)
  werp_str_sql.tsv       : SQL/tablo/alan gorunumlu stringler (SELECT/INSERT/FROM.. veya BUYUK_HARF_ALTCIZGI)
  werp_str_mesaj.tsv     : Turkce UI mesaji gorunumlu stringler
VA = ImageBase + RVA + (offset - PointerToRawData); sembol katalogu ile ayni uzay."""
import re, struct, os

EXE = r"C:\AKINSOFT\Wolvox9\Erp\werp.exe"
D   = r"C:\Temp\claude\a8acace2cbff77d8\4caa69fa-08a8-403c-bbbb-ab61202b82cb\scratchpad\idx"
MIN = 4
MAXLEN = 300

data = open(EXE, "rb").read()

# --- PE ayristirma: offset -> VA haritasi ---
e_lfanew = struct.unpack_from("<I", data, 0x3C)[0]
assert data[e_lfanew:e_lfanew+4] == b"PE\0\0", "PE imzasi yok"
coff = e_lfanew + 4
num_sec = struct.unpack_from("<H", data, coff+2)[0]
size_opt = struct.unpack_from("<H", data, coff+16)[0]
opt = coff + 20
magic = struct.unpack_from("<H", data, opt)[0]
image_base = struct.unpack_from("<I", data, opt+28)[0] if magic == 0x10b else struct.unpack_from("<Q", data, opt+24)[0]
sec_tab = opt + size_opt
secs = []  # (praw, sraw, va_start)
for i in range(num_sec):
    off = sec_tab + i*40
    vsize, vaddr, sraw, praw = struct.unpack_from("<IIII", data, off+8)
    secs.append((praw, sraw, vaddr))
secs.sort()

def off_to_va(off):
    for praw, sraw, vaddr in secs:
        if praw <= off < praw + sraw:
            return image_base + vaddr + (off - praw)
    return None

# --- ASCII tarama ---
seen = {}  # (va, text) -> enc   (benzersiz)
ascii_re = re.compile(rb"[\x20-\x7e]{%d,}" % MIN)
for m in ascii_re.finditer(data):
    off = m.start()
    va = off_to_va(off)
    if va is None:
        continue
    t = m.group().decode("ascii", "replace")[:MAXLEN]
    seen[(va, t)] = "A"

# --- UTF-16LE tarama (cp 0x20..0x2FFF; Turkce + Latin + noktalama) ---
i = 0
n = len(data)
while i < n - 1:
    cp = data[i] | (data[i+1] << 8)
    if 0x20 <= cp <= 0x2FFF and cp != 0x7F:
        j = i
        chars = []
        while j < n - 1:
            c = data[j] | (data[j+1] << 8)
            if 0x20 <= c <= 0x2FFF and c != 0x7F:
                chars.append(c); j += 2
            else:
                break
        if len(chars) >= MIN:
            va = off_to_va(i)
            if va is not None:
                t = "".join(chr(c) for c in chars)[:MAXLEN]
                seen[(va, t)] = "W"
        i = j + 2
    else:
        i += 1

rows = [(va, enc, t) for (va, t), enc in seen.items()]
rows.sort(key=lambda r: r[0])

with open(os.path.join(D, "werp_stringler.tsv"), "w", encoding="utf-8") as f:
    f.write("va\tenc\ttext\n")
    for va, enc, t in rows:
        f.write(f"0x{va:08X}\t{enc}\t{t}\n")

# --- SQL / tablo / alan gorunumu ---
sql_kw = re.compile(r"\b(SELECT|INSERT|UPDATE|DELETE|FROM|WHERE|JOIN|INNER|LEFT|ORDER BY|GROUP BY|GENERATOR|GEN_ID|EXECUTE|PROCEDURE|COALESCE)\b", re.I)
tbl_re = re.compile(r"^[A-Z][A-Z0-9_]{3,}$")  # BUYUK_HARF tablo/alan adi gorunumu
with open(os.path.join(D, "werp_str_sql.tsv"), "w", encoding="utf-8") as f:
    f.write("va\tenc\ttext\n")
    for va, enc, t in rows:
        if sql_kw.search(t) or tbl_re.match(t.strip()):
            f.write(f"0x{va:08X}\t{enc}\t{t}\n")

# --- Turkce UI mesaji gorunumu (Turkce'ye ozgu harf iceren, bosluklu cumle) ---
tr_chars = set("çğıöşüÇĞİÖŞÜ")
with open(os.path.join(D, "werp_str_mesaj.tsv"), "w", encoding="utf-8") as f:
    f.write("va\tenc\ttext\n")
    for va, enc, t in rows:
        if any(ch in tr_chars for ch in t) and " " in t and len(t) >= 6:
            f.write(f"0x{va:08X}\t{enc}\t{t}\n")

def cnt(p):
    return sum(1 for _ in open(os.path.join(D, p), encoding="utf-8")) - 1
print(f"ImageBase: 0x{image_base:08X}  bolum: {len(secs)}")
print(f"Toplam benzersiz string: {len(rows)}")
print(f"  SQL/tablo gorunumu: {cnt('werp_str_sql.tsv')}")
print(f"  Turkce mesaj gorunumu: {cnt('werp_str_mesaj.tsv')}")
print(f"werp_stringler.tsv: {os.path.getsize(os.path.join(D,'werp_stringler.tsv'))//1024} KB")
