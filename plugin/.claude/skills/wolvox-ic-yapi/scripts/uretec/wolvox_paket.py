"""Wolvox script paketi (.asspack) OKUYUCU/YAZICI — decompile ile birebir çözülen formattan.

Format (werp.exe decompile + Frida ile doğrulandı):
  .asspack dosyası = base64( base64( Blowfish_ECB( PAYLOAD , key=GUID ) ) )
  PAYLOAD = "TABLO=" + base64(XML) + "\\nLISANS=" + base64(lisans) + "\\nPCUSER=" + base64(winuser)
  XML     = FireDAC dataset XML; Table "Paket_M", satır <Original ...><PAKET_DATA><![CDATA[HEX]]>
  PAKET_DATA = hex( base64( Blowfish_ECB( zlib( "{GUID}|" + zlib( TPF0_TScrDataStorage ) ) ) ) )
  TScrDataStorage (TPF0/DFM): ScriptStores(CompBaseName=form, ScriptType, Description) +
                              ScriptEventStores(EventName, AfterScript=Pascal kod)

Blowfish = standart (pi sabitleri), ECB, big-endian blok; key = ANSI GUID aşağıda.
madCrypt padding: veriyi 8'in katına tamamlar, pad byte değeri = eklenen bayt sayısı (hizalıysa 8 ekler).

Bu modül DB'YE DOKUNMAZ: var olan bir .asspack'i şablon alıp script yükünü değiştirip yeni .asspack üretir.
Kullanıcı Wolvox "İçeri Aktar" ile alır (DB'ye Wolvox yazar).
"""
from __future__ import annotations
import base64, struct, zlib, re, os

GUID = b"{AE4BA909-DF2C-43AC-B01A-A24D77C362BE}"   # Blowfish key (Frida ile doğrulandı)
M = 0xffffffff
_here = os.path.dirname(os.path.abspath(__file__))

def _load_boxes():
    """Standart Blowfish P(18)+S(4x256) pi sabitleri. mc_P.bin/mc_S.bin varsa oradan, yoksa gömülüden."""
    p = os.path.join(_here, "mc_P.bin"); s = os.path.join(_here, "mc_S.bin")
    if os.path.exists(p) and os.path.exists(s):
        P = list(struct.unpack('<18I', open(p, 'rb').read()))
        Sr = open(s, 'rb').read()
        S = [list(struct.unpack('<256I', Sr[i*1024:(i+1)*1024])) for i in range(4)]
        return P, S
    raise FileNotFoundError("mc_P.bin/mc_S.bin bulunamadı (Blowfish pi sabitleri). Designer klasörüne koyun.")

_P0, _S0 = _load_boxes()

def _ctx(key):
    Pb = _P0[:]; Sx = [s[:] for s in _S0]; j = 0; kl = len(key)
    def F(x): return (((Sx[0][(x>>24)&255] + Sx[1][(x>>16)&255]) & M ^ Sx[2][(x>>8)&255]) + Sx[3][x&255]) & M
    for i in range(18):
        d = 0
        for _ in range(4): d = ((d<<8) | key[j%kl]) & M; j += 1
        Pb[i] ^= d
    def e(L, R):
        for i in range(16): L ^= Pb[i]; R ^= F(L); L, R = R, L
        L, R = R, L; R ^= Pb[16]; L ^= Pb[17]; return L & M, R & M
    L = R = 0
    for i in range(0, 18, 2): L, R = e(L, R); Pb[i], Pb[i+1] = L, R
    for b in range(4):
        for i in range(0, 256, 2): L, R = e(L, R); Sx[b][i], Sx[b][i+1] = L, R
    return Pb, F

def bf_encrypt(data: bytes, key: bytes = GUID) -> bytes:
    Pb, F = _ctx(list(key)); out = bytearray()
    for o in range(0, len(data), 8):
        L, R = struct.unpack('>II', data[o:o+8])
        for i in range(16): L ^= Pb[i]; R ^= F(L); L, R = R, L
        L, R = R, L; R ^= Pb[16]; L ^= Pb[17]
        out += struct.pack('>II', L & M, R & M)
    return bytes(out)

def bf_decrypt(data: bytes, key: bytes = GUID) -> bytes:
    Pb, F = _ctx(list(key)); out = bytearray()
    for o in range(0, len(data)-7, 8):
        L, R = struct.unpack('>II', data[o:o+8])
        for i in range(17, 1, -1): L ^= Pb[i]; R ^= F(L); L, R = R, L
        L, R = R, L; R ^= Pb[1]; L ^= Pb[0]
        out += struct.pack('>II', L & M, R & M)
    return bytes(out)

def _pad(data: bytes) -> bytes:
    n = 8 - (len(data) & 7)   # hizalıysa 8 ekler (madCrypt davranışı)
    return data + bytes([n]) * n

def _unpad(data: bytes) -> bytes:
    if not data: return data
    n = data[-1]
    return data[:-n] if 1 <= n <= 8 else data

# --- madCrypt sarmalayıcı: MadSifrele = Blowfish(pad(data)) + base64 ; MadSifreCoz tersi ---
def madsifrele(data: bytes, key: bytes = GUID) -> str:
    return base64.b64encode(bf_encrypt(_pad(data), key)).decode('ascii')

def madsifrecoz(b64text: str, key: bytes = GUID) -> bytes:
    return _unpad(bf_decrypt(base64.b64decode(b64text), key))

# --- PAKET_DATA (script bölümü) codec ---
# KORUMA (Wolvox dışa aktarma koruması): 0=yok, 1=şifre+lisans, 2=sadece şifre.
# Koruma açıkken (KORUMA_KODU dolu) gövde Blowfish anahtarı GUID YERİNE şifrenin
# KENDİSİ (KORUMA_KODU, cp1254) olur ve iç önek "{GUID}|" yerine "<şifre>|" gelir.
# Şifre XML'de KORUMA_KODU kolonunda DÜZ METİN durur → her korumalı paket çözülebilir.
def paket_data_encode(tpf0: bytes, koruma_kodu: str = None) -> str:
    """TPF0 TScrDataStorage -> PAKET_DATA CDATA değeri (HEX).
    koruma_kodu verilirse (şifre) gövde o şifreyle kodlanır; yoksa sabit GUID."""
    key = koruma_kodu.encode('cp1254') if koruma_kodu else GUID
    inner = key + b"|" + zlib.compress(tpf0, 9)
    plain = zlib.compress(inner, 9)
    b64 = madsifrele(plain, key)            # base64(Blowfish(pad(plain)))
    return b64.encode('ascii').hex().upper()

def paket_data_decode(hexval: str, koruma_kodu: str = None) -> bytes:
    """PAKET_DATA HEX -> TPF0 bytes.
    koruma_kodu (KORUMA_KODU/şifre) verilirse o anahtarla, yoksa GUID ile çözer."""
    b64 = bytes.fromhex(hexval).decode('ascii')
    key = koruma_kodu.encode('cp1254') if koruma_kodu else GUID
    plain = madsifrecoz(b64, key)
    inner = zlib.decompress(plain)
    gi = inner.index(b'|')
    return zlib.decompress(inner[gi+1:])

# --- TPF0 string alan yaması (CompBaseName / EventName / AfterScript / Description) ---
def _patch_shortstr(tpf0: bytes, field: bytes, newval: bytes) -> bytes:
    # ...<field>\x06<len><val>...  (type 6 = kısa ansi string)
    m = re.search(re.escape(field) + rb'\x06(.)', tpf0, re.DOTALL)  # DOTALL: len bayti 0x0A (10, 'OnActivate') de eslessin
    if not m: return tpf0
    ln = tpf0[m.end()-1]
    start = m.end(); old = tpf0[start:start+ln]
    repl = bytes([len(newval)]) + newval
    return tpf0[:m.start()+len(field)+1] + repl + tpf0[start+ln:]

def _patch_longstr_after(tpf0: bytes, anchor: bytes, newval: bytes) -> bytes:
    # anchor'dan sonra gelen ilk \x0c<int32 len><bytes> (type 12 uzun ansi) alanını değiştir
    i = tpf0.find(anchor)
    if i < 0: return tpf0
    j = tpf0.find(b'\x0c', i)
    if j < 0: return tpf0
    ln = struct.unpack_from('<i', tpf0, j+1)[0]
    newf = b'\x0c' + struct.pack('<i', len(newval)) + newval
    return tpf0[:j] + newf + tpf0[j+5+ln:]

def tpf0_set_script(tpf0: bytes, form_cls: str = None, event: str = None,
                    script: str = None, description: str = None) -> bytes:
    out = tpf0
    if form_cls is not None:
        out = _patch_shortstr(out, b'CompBaseName', form_cls.encode('cp1254'))
    if event is not None:
        out = _patch_shortstr(out, b'EventName', event.encode('cp1254'))
    if description is not None:
        out = _patch_shortstr(out, b'Description', description.encode('cp1254')) \
              if (b'Description\x06' in out) else _patch_longstr_after(out, b'Description', description.encode('cp1254'))
    if script is not None:
        out = _patch_longstr_after(out, b'AfterScript', script.encode('cp1254'))
    return out

# --- .asspack dosya codec ---
def decode_asspack(path: str) -> dict:
    raw = open(path, 'rb').read()
    payload = _unpad(bf_decrypt(base64.b64decode(base64.b64decode(raw))))
    fields = dict(p.split('=', 1) for p in payload.decode('latin-1').split('\n') if '=' in p)
    xml = base64.b64decode(fields['TABLO']).decode('utf-8', 'replace')
    return {'raw': raw, 'payload': payload, 'fields': fields, 'xml': xml}

def _encode_asspack(xml: str, lisans_b64: str, pcuser_b64: str) -> bytes:
    tablo = base64.b64encode(xml.encode('utf-8')).decode('ascii')
    payload = ("TABLO=" + tablo + "\nLISANS=" + lisans_b64 + "\nPCUSER=" + pcuser_b64).encode('latin-1')
    inner_b64 = madsifrele(payload)                       # base64(Blowfish(pad(payload)))
    return base64.b64encode(inner_b64.encode('ascii'))    # dıştan base64

def build_asspack(template_path: str, out_path: str, *, paket_adi: str, script: str,
                  form_cls: str, event: str, description: str = None) -> str:
    """Şablon .asspack'i klonlayıp script yükünü değiştirir, yeni .asspack yazar. DB'ye dokunmaz."""
    t = decode_asspack(template_path)
    xml = t['xml']
    # mevcut PAKET_DATA (HEX) -> TPF0 -> yama -> yeni PAKET_DATA
    m = re.search(r'<PAKET_DATA><!\[CDATA\[([0-9A-Fa-f]+)\]\]></PAKET_DATA>', xml)
    tpf0 = paket_data_decode(m.group(1))
    tpf0 = tpf0_set_script(tpf0, form_cls=form_cls, event=event, script=script, description=description)
    new_hex = paket_data_encode(tpf0)
    xml = xml[:m.start(1)] + new_hex + xml[m.end(1):]
    # PAKET_ADI (Original attribute)
    xml = re.sub(r'(<Original[^>]*\bPAKET_ADI=")[^"]*(")', lambda mm: mm.group(1)+paket_adi+mm.group(2), xml, count=1)
    # PAKET_KODU -> YENİ GUID (mevcut paketi ezmesin / çakışma olmasın)
    import uuid
    newkod = "{" + str(uuid.uuid4()).upper() + "}"
    xml = re.sub(r'(\bPAKET_KODU=")[^"]*(")', lambda mm: mm.group(1)+newkod+mm.group(2), xml, count=1)
    data = _encode_asspack(xml, t['fields']['LISANS'], t['fields']['PCUSER'])
    open(out_path, 'wb').write(data)
    return out_path


def tpf0_set_scripts(tpf0: bytes, *, form_cls: str = None, event: str = None,
                     after_script: str = None, genel_script: str = None,
                     description: str = None) -> bytes:
    """İki script'i birden yamalar:
       - CLASSLIST olay AfterScript (olay gövdesi: 'begin <ifadeler>', Compile End; ekler)
       - GENELSCRIPT Data (top-level handler'lar, tam program)
    Çapa: AfterScript için b'AfterScript'; GENELSCRIPT Data için b'GENELSCRIPT' DataName değerinden
    sonraki ilk tip-12 uzun string."""
    out = tpf0
    if form_cls is not None:
        out = _patch_shortstr(out, b'CompBaseName', form_cls.encode('cp1254'))
    if event is not None:
        out = _patch_shortstr(out, b'EventName', event.encode('cp1254'))
    if description is not None:
        out = (_patch_shortstr(out, b'Description', description.encode('cp1254'))
               if (b'Description\x06' in out)
               else _patch_longstr_after(out, b'Description', description.encode('cp1254')))
    if after_script is not None:
        out = _patch_longstr_after(out, b'AfterScript', after_script.encode('cp1254'))
    if genel_script is not None:
        out = _patch_longstr_after(out, b'GENELSCRIPT', genel_script.encode('cp1254'))
    return out


def extract_license(path: str):
    """Bir .asspack'ten (LISANS_b64, PCUSER_b64) çıkarır — temiz şablona kullanıcının lisansını
    eklemek için. Temiz şablonda bunlar boştur; kullanıcının çalışan bir paketinden alınır."""
    f = decode_asspack(path)['fields']
    return f.get('LISANS', ''), f.get('PCUSER', '')


def _xml_attr(xml: str, name: str):
    m = re.search(name + r'="([^"]*)"', xml)
    return m.group(1) if m else None


def tpf0_extract_scripts(tpf0: bytes):
    """TPF0 TScrDataStorage içinden tüm script alanlarını çıkarır (okuma amaçlı).
    (CompBaseName, EventName) ikilileri + BeforeScript/AfterScript/GENELSCRIPT gövdeleri."""
    out = {'CompBaseName': [], 'EventName': [], 'ScriptType': [], 'scripts': {}}
    # kısa ansi string (tip 6)
    for fld in (b'CompBaseName', b'EventName', b'ScriptType'):
        for m in re.finditer(re.escape(fld) + rb'\x06(.)', tpf0, re.DOTALL):
            ln = m.group(1)[0]; val = tpf0[m.end():m.end()+ln].decode('cp1254', 'replace')
            out.setdefault(fld.decode(), []).append(val)
    # script değeri: TPF0'da değer tipi bayti ad'ın HEMEN ardından gelir. Kısa script
    # vaString (0x06, 1-bayt uzunluk), uzun script vaLString (0x0C, 4-bayt uzunluk) olur.
    # Bitişiklik şart: uzaktaki tip bayti başka alana aittir -> yanlış eşleşme.
    for anchor in (b'BeforeScript', b'AfterScript', b'GENELSCRIPT'):
        idx = 0
        while True:
            i = tpf0.find(anchor, idx)
            if i < 0:
                break
            j = i + len(anchor)
            val = None
            if j < len(tpf0) and tpf0[j] == 0x06:           # vaString, 1-bayt len
                ln = tpf0[j+1]; val = tpf0[j+2:j+2+ln]
            elif j < len(tpf0) and tpf0[j] == 0x0c:         # vaLString, 4-bayt len
                ln = struct.unpack_from('<i', tpf0, j+1)[0]; val = tpf0[j+5:j+5+ln]
            if val is not None:
                s = val.decode('cp1254', 'replace')
                if s.strip():
                    out['scripts'].setdefault(anchor.decode(), []).append(s)
            idx = j
    return out


def decode_asspack_full(path: str) -> dict:
    """Bir .asspack'i (KORUMASIZ ya da ŞİFRELİ/LİSANSLI) uçtan uca çözer.
    KORUMA_KODU (şifre) XML'de düz metin durduğu için korumalı paketler de otomatik açılır.
    Döner: fields, xml, koruma, koruma_kodu, lisans/pcuser, paket_adi, form_cls, tpf0, scripts."""
    d = decode_asspack(path)
    xml = d['xml']
    koruma = _xml_attr(xml, 'KORUMA')
    koruma_kodu = _xml_attr(xml, 'KORUMA_KODU')  # = şifre (düz metin)
    m = re.search(r'<PAKET_DATA><!\[CDATA\[([0-9A-Fa-f]+)\]\]></PAKET_DATA>', xml)
    tpf0 = paket_data_decode(m.group(1), koruma_kodu) if m else b''
    return {
        'fields': d['fields'], 'xml': xml,
        'koruma': koruma, 'koruma_kodu': koruma_kodu,
        'lisans': d['fields'].get('LISANS', ''), 'pcuser': d['fields'].get('PCUSER', ''),
        'paket_adi': _xml_attr(xml, 'PAKET_ADI'), 'paket_kodu': _xml_attr(xml, 'PAKET_KODU'),
        'form_cls': (tpf0_extract_scripts(tpf0)['CompBaseName'][:1] or [None])[0] if tpf0 else None,
        'tpf0': tpf0, 'scripts': tpf0_extract_scripts(tpf0) if tpf0 else {},
    }


def build_asspack2(template_path: str, out_path: str, *, paket_adi: str,
                   after_script: str, genel_script: str, form_cls: str,
                   event: str = "OnActivate", description: str = None,
                   lisans_b64: str = None, pcuser_b64: str = None) -> str:
    """Şablonu klonlayıp HEM CLASSLIST olay script'ini HEM GENELSCRIPT handler'ını yamalar.
    Buton/kolon gibi 'handler + olay gövdesi' gerektiren işlemler için. DB'ye dokunmaz.

    ÖNEMLİ: Şablonun GENELSCRIPT store'u DÜZ global-metot store'u olmalı (stCustomReport/
    ScriptEventStores'suz); aksi halde handler kaydolmaz (SetEventMethod bulamaz) ve buton
    görünür ama tıklanınca çalışmaz. Repodaki template_buton.asspack bu doğru yapıdadır.

    lisans_b64/pcuser_b64 verilmezse şablonunki kullanılır (temiz şablonda boş). Kullanıcının
    çalışan paketinden extract_license ile alınıp geçilir ki içe aktarma lisans kontrolünü geçsin."""
    t = decode_asspack(template_path)
    xml = t['xml']
    m = re.search(r'<PAKET_DATA><!\[CDATA\[([0-9A-Fa-f]+)\]\]></PAKET_DATA>', xml)
    tpf0 = paket_data_decode(m.group(1))
    tpf0 = tpf0_set_scripts(tpf0, form_cls=form_cls, event=event,
                            after_script=after_script, genel_script=genel_script,
                            description=description)
    new_hex = paket_data_encode(tpf0)
    xml = xml[:m.start(1)] + new_hex + xml[m.end(1):]
    xml = re.sub(r'(<Original[^>]*\bPAKET_ADI=")[^"]*(")',
                 lambda mm: mm.group(1) + paket_adi + mm.group(2), xml, count=1)
    import uuid
    newkod = "{" + str(uuid.uuid4()).upper() + "}"
    xml = re.sub(r'(\bPAKET_KODU=")[^"]*(")',
                 lambda mm: mm.group(1) + newkod + mm.group(2), xml, count=1)
    lis = lisans_b64 if lisans_b64 is not None else t['fields'].get('LISANS', '')
    puc = pcuser_b64 if pcuser_b64 is not None else t['fields'].get('PCUSER', '')
    data = _encode_asspack(xml, lis, puc)
    open(out_path, 'wb').write(data)
    return out_path


if __name__ == '__main__':
    # Kullanım: python wolvox_paket.py <paket.asspack>  → korumalı/korumasız fark etmez, her şeyi döker.
    import sys
    if len(sys.argv) < 2:
        print('Kullanım: python wolvox_paket.py <paket.asspack>'); sys.exit(1)
    d = decode_asspack_full(sys.argv[1])
    print('PAKET_ADI   :', d['paket_adi'])
    print('PAKET_KODU  :', d['paket_kodu'])
    print('KORUMA      :', d['koruma'], '(0=yok 1=sifre+lisans 2=sadece sifre)')
    print('KORUMA_KODU :', repr(d['koruma_kodu']), '  <- sifre (duz metin)')
    print('LISANS/PCUSER:', repr(d['lisans']), '/', repr(d['pcuser']))
    print('FORM        :', d['form_cls'])
    print('EventName   :', d['scripts'].get('EventName'))
    print('TPF0 len    :', len(d['tpf0']))
    for fld, lst in d['scripts'].get('scripts', {}).items():
        for s in lst:
            print(f'\n----- {fld} -----\n{s}')
