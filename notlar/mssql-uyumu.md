---
name: mssql-uyumu
description: "MÜŞTERİ MSSQL kullanıyor (biz Firebird MERT'te test ediyoruz) — tüm üretilen SQL FB+MSSQL uyumlu olmalı; CONTAINING FB'ye özgüydü, LIKE'a çevrildi"
metadata:
  node_type: memory
  type: project
  originSessionId: 4caa69fa-08a8-403c-bbbb-ab61202b82cb
  modified: 2026-11-13T06:56:40.052Z
---

**KRİTİK (kullanıcı 2026-11-13): Paketlerin gideceği MÜŞTERİ MSSQL kullanıyor.**
Bizim test sunucumuz MERT **Firebird** (`...Database_FB\MERT\...WOLVOX.FDB`). Yani "CANLI OK"
testlerimiz FB'de yapıldı; MSSQL'de **canlı doğrulanmadı** (elimizde MSSQL test örneği yok).

**Why:** Üreteçler ham SQL yazıyor; Firebird'e özgü sözdizimi MSSQL'de patlar. Müşteride çalışması şart.

**How to apply:** Script'te yazılan HER SQL hem Firebird hem MSSQL'de çalışmalı. Kullan/kaçın:
- KULLAN: `CURRENT_TIMESTAMP`, `COALESCE`, `ROUND(x,0)`, `CAST(x AS INTEGER)` (MSSQL INTEGER=INT),
  `LIKE '%..%'`, `MAX(...)` alt-sorgu, tek-tırnak string, Pascal tarafında `+` ile SQL kurma,
  `NewKodu(Conn,'X_GEN',1)` (API; generator/sequence'i iki DB'de de halleder).
- KAÇIN (Firebird'e özgü): `CONTAINING`, `STARTING WITH`, SQL içinde `||` (MSSQL `+`),
  `FIRST/SKIP/ROWS` (MSSQL `TOP`), `SUBSTRING(x FROM y FOR z)` (MSSQL `SUBSTRING(x,y,z)`),
  `EXTRACT(...)` (MSSQL `DATEPART`), `GEN_ID()`/`NEXT VALUE FOR`, FB tarih literalleri ('NOW','TODAY').

**Denetim (2026-11-13):** Tüm repo (.py + .pas) tarandı. TEK FB kaçağı: `fisdrmuretimgen.py`'de
`WHERE TANIMI CONTAINING 'Teslim Edildi'` → `WHERE TANIMI LIKE '%Teslim Edildi%'` yapıldı
(commit beklemede). Başka FB-ism yok. Diğer üreteçler (gridkargen, uretimtumgen, tekkalembutongen,
teslimfaturagen vb.) zaten cross-compatible.
NOT: FB `CONTAINING` case-insensitive idi; `LIKE` FB'de case-sensitive, MSSQL varsayılan collation'da
case-insensitive. Daha sağlamı: teslim kodunu `GetParamsValue('TESLIM_KODU','')` ile kuruluma bırakmak
(metin eşleme yerine) — Turkce buyuk/kucuk harf (İ/ı) tuzagindan da kurtarir.

Bkz [[ozellestirme-pipeline]], [[wolvox-servis-grid-pipeline]], [[aselsan-efatura-cozuldu]].
