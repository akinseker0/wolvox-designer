# -*- coding: utf-8 -*-
data=open("sysas.ask","rb").read(); n=len(data); L=18
LETT=set(b"ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789")
STRICT=set(b"ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789=\r\n*.;:|/_- +,")
db=lambda c,k:(c-k)&0xff
key=bytearray(L)
for col in range(L):
    cb=data[col::L]; best=(-1,-1)
    for k in range(256):
        sc=sum(1 for c in cb if db(c,k) in STRICT); an=sum(1 for c in cb if db(c,k) in LETT)
        if (sc,an)>best: best=(sc,an); key[col]=k
decode=lambda key: bytes((data[i]-key[i%L])&0xff for i in range(n))
cribs=[b"MODULLERCODED=",b"KARSILIKSIFRE=",b"LISANSNO=201672937",b"MODULLER=",b"YETKILI=",
       b"TICARIUNVAN=",b"BOLGE=",b"LKEY=",b"LS_GUID=",b"LS_SONTARIH=",b"VKN=",b"\r\n",b"=1\r\n",b"=2\r\n"]
for it in range(6):
    dec=decode(key)
    for crib in cribs:
        m=len(crib); bo=-1; bs=-1
        for off in range(0,n-m+1):
            sc=sum(1 for j in range(m) if dec[off+j]==crib[j])
            if sc>bs: bs=sc; bo=off
        if bs>=max(3,int(m*0.55)) and bs<m:
            for j in range(m): key[(bo+j)%L]=(data[bo+j]-crib[j])&0xff
dec=decode(key)
t=''.join(chr(x) if 32<=x<127 else ('\n' if x==10 else('' if x==13 else '.')) for x in dec)
print(t)
print("\n--- key hex:",key.hex(),"ratio:",round(sum(1 for x in dec if x in STRICT)/n,3))
# alanlari ayristir
print("\n=== ALANLAR ===")
for line in t.split("\n"):
    if "=" in line: print(" ", line.strip())
