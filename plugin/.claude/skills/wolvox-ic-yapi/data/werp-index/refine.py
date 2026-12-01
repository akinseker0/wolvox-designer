#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Ham string dokumunu (werp_stringler.tsv) yuksek-sinyalli gorunumlere indirger.
Cikti (idx/):
  werp_sql.tsv            : gercek SQL fragmentleri (SELECT/INSERT/.. iceren)
  werp_tablo_generator.tsv: SQL'den cikarilan tablo + generator adlari (tekrar sayisiyla)
  werp_mesaj.tsv          : Turkce UI mesajlari
Ham 55MB dosya gz'lenip saklanir, depoya konmaz."""
import re, os, gzip, shutil, collections

D = r"C:\Temp\claude\a8acace2cbff77d8\4caa69fa-08a8-403c-bbbb-ab61202b82cb\scratchpad\idx"
FULL = os.path.join(D, "werp_stringler.tsv")

sql_kw = re.compile(r"\b(SELECT|INSERT\s+INTO|UPDATE|DELETE\s+FROM|\bFROM\b|WHERE|INNER\s+JOIN|LEFT\s+JOIN|\bJOIN\b|ORDER\s+BY|GROUP\s+BY|GEN_ID|GENERATOR|EXECUTE\s+PROCEDURE|COALESCE|VALUES)\b", re.I)
tr_chars = set("çğıöşüÇĞİÖŞÜ")

# tablo/generator cikarma desenleri
pat_from = re.compile(r"\b(?:FROM|JOIN|INTO|UPDATE)\s+([A-Z][A-Z0-9_]{2,})", re.I)
pat_gen  = re.compile(r"GEN_ID\s*\(\s*([A-Z][A-Z0-9_]{2,})", re.I)
pat_gen2 = re.compile(r"\bGENERATOR\s+([A-Z][A-Z0-9_]{2,})", re.I)

sql_rows = []
tbl_cnt = collections.Counter()
gen_cnt = collections.Counter()
msg_rows = []

with open(FULL, encoding="utf-8") as f:
    next(f, None)
    for ln in f:
        parts = ln.rstrip("\n").split("\t", 2)
        if len(parts) < 3:
            continue
        va, enc, t = parts
        if sql_kw.search(t):
            sql_rows.append((va, enc, t))
            for m in pat_from.finditer(t):
                tbl_cnt[m.group(1).upper()] += 1
            for m in pat_gen.finditer(t):
                gen_cnt[m.group(1).upper()] += 1
            for m in pat_gen2.finditer(t):
                gen_cnt[m.group(1).upper()] += 1
        if any(ch in tr_chars for ch in t) and " " in t and len(t) >= 6:
            msg_rows.append((va, enc, t))

with open(os.path.join(D, "werp_sql.tsv"), "w", encoding="utf-8") as f:
    f.write("va\tenc\tsql\n")
    for va, enc, t in sql_rows:
        f.write(f"{va}\t{enc}\t{t}\n")

with open(os.path.join(D, "werp_tablo_generator.tsv"), "w", encoding="utf-8") as f:
    f.write("tip\tad\tgecis\n")
    for ad, c in sorted(tbl_cnt.items(), key=lambda x: (-x[1], x[0])):
        f.write(f"TABLO\t{ad}\t{c}\n")
    for ad, c in sorted(gen_cnt.items(), key=lambda x: (-x[1], x[0])):
        f.write(f"GENERATOR\t{ad}\t{c}\n")

with open(os.path.join(D, "werp_mesaj.tsv"), "w", encoding="utf-8") as f:
    f.write("va\tenc\tmesaj\n")
    for va, enc, t in msg_rows:
        f.write(f"{va}\t{enc}\t{t}\n")

# ham dosyayi gz'le, buyuk tsv'yi kaldir
with open(FULL, "rb") as fi, gzip.open(FULL + ".gz", "wb", compresslevel=9) as fo:
    shutil.copyfileobj(fi, fo)
os.remove(FULL)

def kb(p):
    p = os.path.join(D, p)
    return os.path.getsize(p)//1024 if os.path.exists(p) else 0
print(f"SQL fragment: {len(sql_rows)}  ({kb('werp_sql.tsv')} KB)")
print(f"Tablo adi: {len(tbl_cnt)}  Generator: {len(gen_cnt)}  ({kb('werp_tablo_generator.tsv')} KB)")
print(f"Turkce mesaj: {len(msg_rows)}  ({kb('werp_mesaj.tsv')} KB)")
print(f"Ham gz: {kb('werp_stringler.tsv.gz')} KB")
