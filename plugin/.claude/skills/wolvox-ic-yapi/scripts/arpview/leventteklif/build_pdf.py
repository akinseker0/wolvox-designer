# -*- coding: utf-8 -*-
"""leventteklif(.arp sade) + leventteklif_renkli.arp : PDF (195.pdf) duzenine kurar.
Taban = calisan leventteklif.arp. Band yapisi KORUNUR (yalniz icerik+konum+renk)."""
import sys, copy
sys.stdout.reconfigure(encoding="utf-8")
sys.path.insert(0, r"C:\Users\Akın\Documents\WolvoxDesigner\plugin\.claude\skills\wolvox-ic-yapi\scripts\arpview")
from arp_rw import parse_arp, serialize
from arp_dfm import DfmObj, Ident, DStr, DSet, VT_STRING, VT_LSTRING, VT_WSTRING

# DEGISMEYEN taban = kullanicinin calisan HSD sablonu (idempotent; ciktiyi okumayiz)
BASE = r"C:\Users\Akın\Desktop\teklif dahil.arp"

# --- Levent marka metinleri (HSD -> Levent), VT korunarak ---
BRAND = {
 'HSD Elektrik Mühendislik Otomasyon Güç Sistemleri Proje Taahhüt İthalat İhracat San.Ve Tic.Ltd.Şti.':
    'LEVENT AYD.ELEKTRİK TİC. LTD ŞTİ',
 'FİYAT TEKLİFİ': 'TEKLİF FORMU',
 'Talebiniz doğrultusunda hazırladığımız teklifimiz aşağıda bilginize sunulmaktadır. Teklifimizin firmanız açısından uygun olduğunu ümit eder sizlere çalışmalarınızda başarılar dileriz.':
    'Firmamıza gösterdiğiniz ilgi için teşekkür ederiz. Talebiniz doğrultusunda hazırladığımız fiyat teklifimizi bilgilerinize sunar, iyi çalışmalar dileriz.',
}
def brand(r):
    for o in r.walk():
        v = o.props.get("Caption")
        if isinstance(v, str) and str(v) in BRAND:
            nv = BRAND[str(v)]; vt = getattr(v, "vt", None)
            if vt in (VT_STRING, VT_LSTRING) and not nv.isascii(): vt = VT_WSTRING
            o.props["Caption"] = DStr(nv, vt)
F = 25.4/96*10
ORANGE=24831; CREAM=14152444; GRAY=Ident("clGray")

def load():
    reps = parse_arp(BASE); r = reps[0]
    idx = {}
    def mp(o, par):
        idx[o.name] = (o, par)
        for c in o.children: mp(c, o)
    mp(r, None)
    return reps, r, idx

def setgeo(o, L=None,T=None,W=None,H=None):
    if L is not None: o.props["Left"]=L
    if T is not None: o.props["Top"]=T
    if W is not None: o.props["Width"]=W
    if H is not None: o.props["Height"]=H
    L=o.props.get("Left",0); T=o.props.get("Top",0); W=o.props.get("Width",0); H=o.props.get("Height",0)
    o.props["Size.Values"]=[H*F, L*F, T*F, W*F]

def band_h(o,H):
    o.props["Height"]=H
    o.props["Size.Values"]=[H*F, o.props.get("Width",0)*F]

def cap(o,s): o.props["Caption"]=DStr(s, 20 if not s.isascii() else 6)
def fld(o,df): o.props["DataField"]=DStr(df,6);
def expr(o,e): o.props["Expression"]=DStr(e,6)
def fcol(o,c): o.props["Font.Color"]=c
def fh(o,v): o.props["Font.Height"]=v
def bold(o,b=True): o.props["Font.Style"]=({"fsBold"} if b else set())
def align(o,a): o.props["Alignment"]=Ident(a)

def clone(src, name):
    o = DfmObj(src.cls, name)
    for k,v in src.props.items():
        o.props[k] = list(v) if isinstance(v,list) else v
    return o

def build(colored):
    reps, r, idx = load()
    brand(r)                      # HSD -> Levent marka metinleri
    O = lambda n: idx[n][0]
    ph = O("PageHeaderBand1"); det = O("DetailBand1")
    shape_tmpl = clone(O("QRShape6"), "_t")   # renk/line icin sablon
    lbl_tmpl   = clone(O("QRLabel4"), "_t")   # yeni etiketler icin

    # ---- SILINECEKLER ----
    rm = {"QRLabel1","QRLabel2","QRLabel6","QRLabel31","QRLabel3","QRDBText3",
          "QRLabel4","QRLabel7",  # eski "Teklif No"/"Teklif Tarih" etiketleri (yenileri yapildi)
          "QRLabel29","QRDBText34","QRDBText7","QRDBText22","QRDBText14","QRDBText15",
          "QRDBText16","QRDBText20","QRLabel60","QRShapeAccent","QRShapeSerit","QRShapeKose",
          # footer clutter
          "QRLabel9","QRLabel19","QRLabel32","QRLabel30","QRLabel47","QRLabel68",
          "QRShape1","QRDBText12","QRDBText2",
          # detay '-' ve TL isareti
          "QRLabel36","QRLabel39"}
    def prune(o):
        o.children = [c for c in o.children if c.name not in rm]
        for c in o.children: prune(c)
    prune(r)

    # ---- LOGO + BASLIK ----
    lg=O("QRLabel23"); setgeo(lg,40,18,380,30); fh(lg,-24); bold(lg); fcol(lg, ORANGE if colored else Ident("clBlack"))
    tt=O("QRLabel5"); cap(tt,"TEKLİF FORMU"); setgeo(tt,495,45,275,30); fh(tt,-22); bold(tt); align(tt,"taRightJustify")

    # ust kural cizgisi (her iki surum: ince gri ayrac)
    rule1 = clone(shape_tmpl, "QRRule1"); rule1.props["Brush.Color"]=Ident("clSilver")
    setgeo(rule1,20,132,749,1); rule1.props["Shape"]=Ident("qrsRectangle"); ph.children.append(rule1)

    # ---- SOL BLOK: Gonderen / Adres / Iletisim ----
    gl=clone(lbl_tmpl,"QRLblGonderen"); cap(gl,"Gönderen :"); setgeo(gl,20,152,72,16); bold(gl); align(gl,"taLeftJustify"); fh(gl,-11); fcol(gl,Ident("clBlack")); ph.children.append(gl)
    gv=clone(lbl_tmpl,"QRLblGonderenV"); cap(gv,"LEVENT AYD.ELEKTRİK TİC. LTD ŞTİ"); setgeo(gv,96,152,300,16); bold(gv,False); align(gv,"taLeftJustify"); fh(gv,-11); fcol(gv,Ident("clBlack")); ph.children.append(gv)
    ad=O("QRLabel43"); cap(ad,"Adres : MURATPAŞA MAH. 605 SK. NO:7  MURATPAŞA / ANTALYA"); setgeo(ad,20,174,400,16); fh(ad,-11); fcol(ad,Ident("clBlack"))
    il=O("QRLabel44"); cap(il,"İletişim : +90 242 344 20 41-51     www.leventelektrik.biz"); setgeo(il,20,196,420,16); fh(il,-11); fcol(il,Ident("clBlack"))

    # ---- SAG BLOK: Alacak Olan / Tarih / Teklif No ----
    def rlabel(name,text,T):
        o=clone(lbl_tmpl,name); cap(o,text); setgeo(o,490,T,88,16); bold(o); align(o,"taLeftJustify"); fh(o,-11); fcol(o,Ident("clBlack")); ph.children.append(o); return o
    rlabel("QRLblAlacak","Alacak Olan :",152)
    un=O("QRDBText1"); setgeo(un,582,152,193,20); fh(un,-12); bold(un,False); un.props["Transparent"]=True; fcol(un,Ident("clBlack"))
    rlabel("QRLblTarih","Tarih :",176)
    t6=O("QRDBText6"); setgeo(t6,582,176,150,18); fh(t6,-11); t6.props["Transparent"]=True; fcol(t6,Ident("clBlack"))
    rlabel("QRLblTNo","Teklif No :",200)
    t5=O("QRDBText5"); setgeo(t5,582,200,150,18); fh(t5,-11); t5.props["Transparent"]=True; fcol(t5,Ident("clBlack"))

    # ---- GIRIS KUTUSU ----
    intro=O("QRLabel57"); setgeo(intro,20,232,750,24); fh(intro,-11); fcol(intro,Ident("clBlack"))
    if colored:
        intro.props["Color"]=CREAM; intro.props["Transparent"]=False
        acc=clone(shape_tmpl,"QRAccent"); acc.props["Brush.Color"]=ORANGE; acc.props["Shape"]=Ident("qrsRectangle"); setgeo(acc,14,230,4,28); ph.children.append(acc)
    else:
        intro.props["Color"]=Ident("clWhite"); intro.props["Transparent"]=True

    # ---- BASLIK SATIRI (beyaz zemin + siyah kalin + cizgiler) ----
    hs=O("QRShape6"); hs.props["Brush.Color"]=Ident("clWhite"); setgeo(hs,0,304,769,22)
    ln_t=clone(shape_tmpl,"QRHdrTop"); ln_t.props["Brush.Color"]=Ident("clBlack"); ln_t.props["Shape"]=Ident("qrsRectangle"); setgeo(ln_t,0,304,769,1); ph.children.append(ln_t)
    ln_b=clone(shape_tmpl,"QRHdrBot"); ln_b.props["Brush.Color"]=Ident("clBlack"); ln_b.props["Shape"]=Ident("qrsRectangle"); setgeo(ln_b,0,325,769,1); ph.children.append(ln_b)
    def hdr(name,text,L,W,al):
        o=O(name); cap(o,text); setgeo(o,L,309,W,15); bold(o); fh(o,-11); fcol(o,Ident("clBlack")); align(o,al)
    hdr("QRLabel63","No",10,36,"taCenter")
    hdr("QRLabel64","Ürün",60,220,"taLeftJustify")
    tesl=clone(lbl_tmpl,"QRLblTeslim"); cap(tesl,"Teslim"); setgeo(tesl,405,309,70,15); bold(tesl); fh(tesl,-11); fcol(tesl,Ident("clBlack")); align(tesl,"taCenter"); ph.children.append(tesl)
    hdr("QRLabel73","Miktar / Birim",448,112,"taCenter")
    hdr("QRLabel69","Birim Fiyat",572,92,"taRightJustify")
    hdr("QRLabel74","Brüt Tutar",672,102,"taRightJustify")

    # ---- DETAY BANDI (siki satir, 2 satir: ad + kod) ----
    band_h(det,36)
    no=O("QRSysData1"); setgeo(no,8,2,38,16); align(no,"taCenter")
    ad1=O("QRDBText9"); setgeo(ad1,60,1,345,16); fh(ad1,-11)       # STOK_ADI
    kod=O("QRDBText8"); setgeo(kod,60,18,345,14); fh(kod,-9); fcol(kod,GRAY)  # STOKKODU gri alt
    mk=O("QRDBText32"); setgeo(mk,446,3,62,16); align(mk,"taRightJustify")     # MIKTARI_2
    br=O("QRDBText33"); setgeo(br,514,3,46,16); align(br,"taLeftJustify")      # BIRIMI_2
    bf=O("QRDBText11"); fld(bf,"TEKLIFHR.KPB_FIYATI"); setgeo(bf,572,3,92,16); align(bf,"taRightJustify")  # Birim Fiyat
    bt=O("QRExpr1"); expr(bt,"MIKTARI_2*KPB_FIYATI"); setgeo(bt,672,3,102,16); align(bt,"taRightJustify")   # Brut Tutar

    # ---- Genel Toplam (sag alt, var olani birak; konum hafif) ----
    gt=idx.get("QRLabel28");
    out = r"C:\Users\Akın\Desktop\leventteklif_renkli.arp" if colored else r"C:\Users\Akın\Desktop\leventteklif.arp"
    data = serialize(reps)
    open(out,"wb").write(data)
    from arp_rw import parse_bytes
    print(("RENKLI " if colored else "SADE   ")+out, len(data), "bayt  kuyruk00=",data[-1]==0, " parseOK nesne=",sum(1 for _ in parse_bytes(data)[0].walk()))

build(False)
build(True)
