"""Pozisyon-duyarlı TPF0 (DFM) okuyucu: her property degerinin byte araligini kaydeder,
boylece belirli bir property degerini ( or. DataStores'u bosalt, AfterScript'i degistir)
cerrahi olarak degistirebiliriz. dfm.py value() mantiginin pozisyon izleyen kopyasi."""
import struct

class R:
    def __init__(s,d): s.d=d; s.p=0
    def u8(s): v=s.d[s.p]; s.p+=1; return v
    def take(s,n): v=s.d[s.p:s.p+n]; s.p+=n; return v
    def i(s,f,n): v=struct.unpack_from(f,s.d,s.p)[0]; s.p+=n; return v
    def sstr(s): n=s.u8(); return s.take(n)

def skip_value(r):
    t=r.u8()
    if t==0: return
    if t==1:
        while r.d[r.p]!=0: skip_value(r)
        r.p+=1; return
    if t==2: r.take(1); return
    if t==3: r.take(2); return
    if t==4: r.take(4); return
    if t==5: r.take(10); return
    if t in (6,7): n=r.u8(); r.take(n); return
    if t in (8,9): return
    if t==10: n=r.i('<i',4); r.take(n); return
    if t==11:
        while True:
            n=r.u8()
            if n==0: break
            r.take(n)
        return
    if t==12: n=r.i('<i',4); r.take(n); return
    if t==13: return
    if t==14:
        while r.d[r.p]!=0:
            if r.d[r.p] in (2,3,4): skip_value(r)
            assert r.u8()==1
            while r.d[r.p]!=0:
                r.sstr(); skip_value(r)
            r.p+=1
        r.p+=1; return
    if t==15: r.take(4); return
    if t in (16,17,21): r.take(8); return
    if t==18: n=r.i('<i',4); r.take(2*n); return
    if t==19: r.take(8); return
    if t==20: n=r.i('<i',4); r.take(n); return
    raise ValueError(f"bilinmeyen tip {t} @ {r.p}")

def walk_obj(r, path, found):
    """path: su ana kadarki (class,name) yolu. found: kayit listesi."""
    flag=r.d[r.p]
    if flag&0xF0==0xF0:
        r.p+=1
        if flag&2: skip_value(r)
    cls=r.sstr().decode('cp1254','replace'); name=r.sstr().decode('cp1254','replace')
    here=path+[(cls,name)]
    # props
    while r.d[r.p]!=0:
        pname=r.sstr().decode('cp1254','replace')
        vstart=r.p
        skip_value(r)
        vend=r.p
        found.append((here, pname, vstart, vend))
    r.p+=1
    # children
    while r.d[r.p]!=0:
        walk_obj(r, here, found)
    r.p+=1

def parse_spans(data):
    """TPF0 -> [ (path, propname, value_start, value_end) ]. Ayrica collection item prop'lari icin
    item-ici prop'lari da yakalamak gerekirse ayrica taranir; burada ust-seviye obj props yeterli
    degilse collection icine inmek icin ozel tarayici kullanilir."""
    assert data[:4]==b'TPF0'
    r=R(data[4:])
    found=[]
    walk_obj(r, [], found)
    # pozisyonlar data[4:]'e gore; +4 ekle
    return [(p,n,s+4,e+4) for (p,n,s,e) in found]
