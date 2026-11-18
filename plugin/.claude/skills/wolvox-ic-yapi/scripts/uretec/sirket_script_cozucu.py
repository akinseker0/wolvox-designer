# -*- coding: utf-8 -*-
"""
sirket_script_cozucu.py — Canli/offline Wolvox SIRKET.SCRIPT paketlerini OKUNUR Pascal kaynagina cevirir.

AMAC: Bir musterinin mevcut (ismail/baska danisman yazdigi) scriptlerini "elimdekiler neler" diye
cikarip incelemek. SALT-OKUNUR. Hicbir sey yazmaz. GIZLI BILGI ICERMEZ (lisans no/sifre disaridan verilir).

=== SCRIPT paketini NEREDEN bulursun ===
Wolvox paketleri SIRKET veritabaninin SCRIPT tablosundadir (PRGKODU='WOO9').
- Firebird: SIRKET.FDB  ->  SCRIPT tablosu
- MSSQL   : WOLVOX9_SIRKET veritabani  ->  dbo.SCRIPT   (musteri MSSQL ise)
  (Yil DB'sindeki SCRIPT tablosu FARKLI/azaltilmis semadir; asil paket govdeleri SIRKET DB'sindedir.)
Kolonlar: PAKET_ADI, PAKET_KODU, PAKET_DATA(base64 govde), KORUMA(0/1/2), KORUMA_KODU, PRGKODU, DURUMU, SURUMU.
Canli MSSQL'den okuma (ornek, kimlik bilgisi SENDEN; salt-okuma NOLOCK):
    SELECT PAKET_ADI, KORUMA, KORUMA_KODU, PAKET_DATA
    FROM WOLVOX9_SIRKET.dbo.SCRIPT WITH (NOLOCK)

=== DB-blob cozme zinciri (RE: AScrQueryU.TScrQuery.GetData) ===
PAKET_DATA(base64)
  -> base64-decode x2                               -> d0 (8'in kati, Blowfish ciphertext)
  -> Blowfish-decrypt(DIS anahtar {64CEF671...})    -> base64-decode  (tum paketlerde ayni dis katman)
  -> Blowfish-decrypt(IC anahtar: KORUMA'ya gore)
        KORUMA=0 -> {AE4BA909-...} sabit GUID
        KORUMA=2 -> KORUMA_KODU'nun {AE4BA909} ile cozulmus hali
        KORUMA=1 -> CIPLAK LISANS NO  (sysas.ask'ten; asagidaki sysas_coz ile okunur)
  -> zlib-decompress  -> TPF0 (TScrDataStorage)  [ya da "<key>|"+zlib(TPF0)]

=== TPF0 script alanlari ===
Script govdeleri su TPF0 string tiplerinde olabilir: 0x06 vaString(1-bayt len),
0x0c vaLString(4-bayt len, ANSI), 0x12 vaWString(4-bayt KARAKTER len, UTF-16LE),
0x14 vaUTF8String(4-bayt len, UTF-8).  GENELSCRIPT (global yordamlar) genelde 0x14/0x0c.

Kullanim:
    python sirket_script_cozucu.py <paketdata_dosyasi> [KORUMA] [KORUMA_KODU] [LISANSNO]
    # veya import edip coz(b64, koruma, koruma_kodu, lisans) / scriptler(tpf0)
"""
import os, sys, base64, zlib, struct

WG = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, WG)
import wolvox_paket as wp   # bf_decrypt, _unpad, GUID (mc_P/mc_S pi sabitleri)

OUTER = b"{64CEF671-A245-4CD1-87BC-F3F5E17CEEA4}"   # DIS katman anahtari (tum DB paketleri)
INNER0 = b"{AE4BA909-DF2C-43AC-B01A-A24D77C362BE}"  # KORUMA=0 ic anahtar (= wp.GUID)


def _unpad(b):
    try: return wp._unpad(b)
    except Exception: return b


def coz(b64, koruma=0, koruma_kodu=None, lisans=None):
    """SCRIPT.PAKET_DATA (base64) -> TPF0 bytes."""
    d0 = base64.b64decode(base64.b64decode(b64))
    o = _unpad(wp.bf_decrypt(d0, OUTER))
    mid = base64.b64decode(o)
    koruma = int(koruma)
    if koruma == 0:
        key = INNER0
    elif koruma == 2:
        key = _unpad(wp.bf_decrypt(base64.b64decode(koruma_kodu), INNER0))
    elif koruma == 1:
        key = (lisans or "").encode("cp1254")
    else:
        raise ValueError("bilinmeyen KORUMA: %r" % koruma)
    inner = _unpad(wp.bf_decrypt(mid, key))
    z = zlib.decompress(inner)
    if not z.startswith(b"TPF0"):
        gi = z.find(b"|")
        if 0 <= gi < 80:
            try:
                z2 = zlib.decompress(z[gi+1:])
                if z2.startswith(b"TPF0"): return z2
            except Exception: pass
    return z


def _strings(tpf):
    """TPF0'daki tum okunur string adaylarini (0x06/0x0c/0x12/0x14) tam-tarama ile topla; substring ele."""
    cand = []; i = 0; n = len(tpf)
    while i < n - 2:
        raw = None; enc = "cp1254"; t0 = tpf[i]
        if t0 == 0x0c:
            ln = struct.unpack_from("<i", tpf, i+1)[0]
            if 20 < ln < 200000 and i+5+ln <= n: raw = tpf[i+5:i+5+ln]
        elif t0 == 0x14:
            ln = struct.unpack_from("<i", tpf, i+1)[0]
            if 20 < ln < 400000 and i+5+ln <= n: raw = tpf[i+5:i+5+ln]; enc = "utf-8"
        elif t0 == 0x12:
            ln = struct.unpack_from("<i", tpf, i+1)[0]
            if 20 < ln < 200000 and i+5+ln*2 <= n: raw = tpf[i+5:i+5+ln*2]; enc = "utf-16-le"
        elif t0 == 0x06:
            ln = tpf[i+1]
            if 6 <= ln and i+2+ln <= n: raw = tpf[i+2:i+2+ln]
        if raw is not None:
            t = raw.decode(enc, "replace")
            pr = sum(1 for c in t if c in "\t\r\n" or 32 <= ord(c) < 127 or ord(c) >= 160)/max(1, len(t))
            if pr > 0.90: cand.append((i, t))
        i += 1
    cand.sort(key=lambda x: -len(x[1]))
    kept = []
    for off, t in cand:
        if not any((t in kt and t != kt) for _, kt in kept): kept.append((off, t))
    kept.sort(key=lambda x: x[0])
    return kept


def scriptler(tpf):
    """TPF0'dan (CompBaseName, EventName) + kod iceren tum govdeleri okunur sekilde dondurur."""
    KW = ("begin", "procedure", "function", "end;", ":=", "FieldByName")
    import re
    comp = [m.group(1).decode("cp1254", "replace")
            for m in re.finditer(rb"CompBaseName\x06(.)", tpf, re.DOTALL)
            for _ in [0]]
    comp = []
    for m in re.finditer(rb"CompBaseName\x06(.)", tpf, re.DOTALL):
        ln = m.group(1)[0]; comp.append(tpf[m.end():m.end()+ln].decode("cp1254", "replace"))
    evs = []
    for m in re.finditer(rb"EventName\x06(.)", tpf, re.DOTALL):
        ln = m.group(1)[0]; evs.append(tpf[m.end():m.end()+ln].decode("cp1254", "replace"))
    code = []; seen = set()
    for off, t in _strings(tpf):
        if ("ScriptEventStores" in t) or ("DataStores" in t):
            k = t.find("begin");  t = t[k:] if k >= 0 else None
            if t is None: continue
        if any(k in t for k in KW) and t not in seen:
            seen.add(t); code.append((off, t))
    return {"CompBaseName": comp, "EventName": evs, "code": code}


# --- sysas.ask (KORUMA=1 lisans no kaynagi): JVCL TJvVigenereCipher, 18-bayt sabit anahtar ---
_VKEY = bytes.fromhex("412d5a34353638323232313435353434" + "2b1a")

def sysas_coz(path_or_bytes):
    """sysas.ask (Kontrol Paneli lisans deposu) -> {ALAN: deger}. LISANSNO/LKEY/TICARIUNVAN/YETKILI icerir.
    Cozme = basit Vigenere cikar: plain[i] = (cipher[i] - key[i mod 18]) & 0xFF."""
    C = path_or_bytes if isinstance(path_or_bytes, (bytes, bytearray)) else open(path_or_bytes, "rb").read()
    out = bytes((C[i] - _VKEY[i % len(_VKEY)]) & 0xFF for i in range(len(C)))
    txt = out.decode("cp1254", "replace").lstrip("﻿")
    d = {}
    for ln in txt.splitlines():
        if "=" in ln:
            k, v = ln.split("=", 1); d[k.strip()] = v.strip()
    return d


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(__doc__); sys.exit(0)
    src = sys.argv[1]
    koruma = sys.argv[2] if len(sys.argv) > 2 else 0
    kk = sys.argv[3] if len(sys.argv) > 3 else None
    lis = sys.argv[4] if len(sys.argv) > 4 else None
    b64 = open(src, "r", encoding="ascii").read().strip()
    tpf = coz(b64, koruma, kk, lis)
    sc = scriptler(tpf)
    print("CompBaseName:", sc["CompBaseName"])
    print("EventName   :", sc["EventName"])
    for off, t in sc["code"]:
        print("\n----- offset %d -----\n%s" % (off, t))
