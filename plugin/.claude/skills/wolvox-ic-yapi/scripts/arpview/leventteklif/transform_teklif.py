# -*- coding: utf-8 -*-
"""
Calisan 'teklif dahil.arp'yi TABAN alir, SADECE statik metinleri (Caption) Levent
Elektrik'e cevirir. Yapi/bant/alan/SubDetail AYNEN korunur -> Wolvox kesin yukler.
Cikti: Masaustu\leventteklif.arp
"""
import sys
sys.path.insert(0, r"C:\Users\Akın\Documents\WolvoxDesigner\plugin\.claude\skills\wolvox-ic-yapi\scripts\arpview")
from arp_rw import parse_arp, serialize
from arp_dfm import DStr, VT_STRING, VT_LSTRING, VT_WSTRING

SRC = r"C:\Users\Akın\Desktop\teklif dahil.arp"
OUT = r"C:\Users\Akın\Desktop\leventteklif.arp"

# tam-esitlik Caption degisimleri (dump'tan birebir)
# [2026-12-30] Firma unvanı, adres, telefon ve vergi no depoya yazılmaz (depo herkese açık): aynı klasörde depoya girmeyen
# firma-bilgileri.json dosyasından okunur. Dosya yoksa yer tutucular kullanılır. Alanlar: kaynak_unvan, kaynak_adres, kaynak_iletisim
# (taban .arp'deki metinler, birebir) ve unvan, adres, iletisim (yerine yazılacaklar).
import json, os
_F = os.path.join(os.path.dirname(os.path.abspath(__file__)), "firma-bilgileri.json")
FIRMA = json.load(open(_F, encoding="utf-8")) if os.path.exists(_F) else {}
REPL = {
 FIRMA.get("kaynak_unvan", "<TABAN FİRMA UNVANI>"): FIRMA.get("unvan", "<FİRMA UNVANI>"),
 FIRMA.get("kaynak_adres", "<TABAN FİRMA ADRESİ>"): FIRMA.get("adres", "Adres: <FİRMA ADRESİ>"),
 FIRMA.get("kaynak_iletisim", "<TABAN FİRMA İLETİŞİM>"): FIRMA.get("iletisim", "İletişim: <TELEFON>   <WEB SİTESİ>"),
 'FİYAT TEKLİFİ': 'TEKLİF FORMU',
 'Talebiniz doğrultusunda hazırladığımız teklifimiz aşağıda bilginize sunulmaktadır. Teklifimizin firmanız açısından uygun olduğunu ümit eder sizlere çalışmalarınızda başarılar dileriz.':
    'Firmamıza gösterdiğiniz ilgi için teşekkür ederiz. Talebiniz doğrultusunda hazırladığımız fiyat teklifimizi bilgilerinize sunar, iyi çalışmalar dileriz.',
 # kolon basliklari -> PDF sozcukleri
 'Fiyatı': 'Birim Fiyat',
 ' Tutar': 'Brüt Tutar',
 'Sıra': 'No',
}

reps = parse_arp(SRC)          # ReportList (.trailing = kok sonrasi kuyruk baytlari)
r = reps[0]
hits = {}
def walk(o):
    for k in ('Caption',):
        v = o.props.get(k)
        if isinstance(v, str) and str(v) in REPL:
            newval = REPL[str(v)]
            vt = getattr(v, 'vt', None)         # orijinal caption'in TValueType'i
            # non-ASCII yeni degeri ANSI vaString slotuna sigdirma -> WString'e yukselt
            if vt in (VT_STRING, VT_LSTRING) and not newval.isascii():
                vt = VT_WSTRING
            o.props[k] = DStr(newval, vt)       # orijinalin VT'siyle yaz (yapisal fark sifir)
            hits[str(v)] = hits.get(str(v),0)+1
    for c in o.children: walk(c)
walk(r)

data = serialize(reps)         # ReportList gec -> kuyruk bayti KORUNUR (kritik!)
open(OUT,'wb').write(data)
print('Yazildi:', OUT, len(data), 'bayt')
print('Degisen caption sayilari:')
for k in REPL:
    print('  %-40s -> %d kez' % (repr(k)[:40], hits.get(k,0)))
# alanlar degismedi mi? (teyit)
from arp_rw import parse_bytes
r2 = parse_bytes(data)[0]
dfs = sorted({o.gets('DataField') for o in r2.walk() if o.gets('DataField')})
print('ALANLAR (degismemeli):', dfs)
