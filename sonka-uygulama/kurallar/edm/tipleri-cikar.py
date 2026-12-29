#!/usr/bin/env python3
"""EDM servis tanımı dökümünden (WSDL'in tarayıcıda görünen metni) istek tiplerini istek-tipleri.json'a çıkarır.
Kullanım: python3 -I kurallar/edm/tipleri-cikar.py <EFaturaEDM-wsdl-tipler.txt> <EIrsaliyeEDM-wsdl-tipler.txt>
Döküm kesikse yalnız içindeki tipler alınır; eksik tipler denetimde atlanır (denetle-edm testinde yazılır)."""
import sys, json
from lxml import etree
XS = '{http://www.w3.org/2001/XMLSchema}'

def ctype(c):
    seq, attrs, ext, simple = [], [], None, False
    body = c
    cc = c.find(f'{XS}complexContent/{XS}extension')
    if cc is not None: ext = cc.get('base').split(':')[-1]; body = cc
    sc = c.find(f'{XS}simpleContent/{XS}extension')
    if sc is not None: simple = True; body = sc
    sq = body.find(XS + 'sequence')
    if sq is not None:
        for e in sq.findall(XS + 'element'):
            it = e.find(XS + 'complexType')
            seq.append({'name': e.get('name'), 'type': (e.get('type') or '').split(':')[-1] or None,
                        'min': int(e.get('minOccurs', '1')), 'max': e.get('maxOccurs', '1'),
                        **({'inline': ctype(it)} if it is not None else {})})
    for a in body.findall(XS + 'attribute'):
        attrs.append({'name': a.get('name'), 'use': a.get('use', 'optional')})
    return {'extends': ext, 'seq': seq, 'attrs': attrs, 'simple': simple}

out = {}
for kind, f in zip(('efatura', 'eirsaliye'), sys.argv[1:3]):
    s = open(f, encoding='utf-8').read(); s = s[s.find('<wsdl:definitions'):]
    d = etree.fromstring(s.encode(), etree.XMLParser(recover=True))
    out[kind] = {c.get('name'): ctype(c) for c in d.iter(XS + 'complexType') if c.get('name')}
json.dump({'kaynak': 'EDM servis tanımı (singleWsdl) test.edmbilisim.com.tr, 29.12.2026 alınan sayfa dökümü. Döküm kesik: yalnız içindeki tipler.',
           'tipler': out}, open(sys.argv[3] if len(sys.argv) > 3 else 'istek-tipleri.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print({k: len(v) for k, v in out.items()})
