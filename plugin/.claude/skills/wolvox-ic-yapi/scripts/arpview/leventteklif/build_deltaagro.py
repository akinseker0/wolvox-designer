# -*- coding: utf-8 -*-
"""deltaagro.arp : DELTA AGRO 'URUN TEKLIFI' duzeni (17.jpg). Doviz/USD alanlar.
Taban = calisan HSD teklif; band yapisi KORUNUR. Susleme = vektor (label cerceve),
diyagonal yok -> raster gerekmez. Logolar (DELTA AGRO ust, CHCNAV alt) BOS.
rbPageHeader (her sayfa) + rbDetail + rbSummary (toplam+not+sart+banka+footer) + rbPageFooter.
Tek cikti: Masaustu\\deltaagro.arp"""
import os, json
import sys
sys.stdout.reconfigure(encoding="utf-8")
AP = r"C:\Users\Akın\Documents\WolvoxDesigner\plugin\.claude\skills\wolvox-ic-yapi\scripts\arpview"
sys.path.insert(0, AP)
from arp_rw import parse_arp, serialize, parse_bytes
from arp_dfm import DfmObj, Ident, DStr, VT_STRING, VT_WSTRING

BASE = r"C:\Users\Akın\Desktop\teklif dahil.arp"
OUT  = r"C:\Users\Akın\Desktop\deltaagro.arp"
F = 25.4/96*10
BLACK=Ident("clBlack"); SILVER=Ident("clSilver"); WHITE=Ident("clWhite")

def load():
    reps = parse_arp(BASE); r = reps[0]
    idx={}
    def mp(o):
        idx[o.name]=o
        for c in o.children: mp(c)
    mp(r); return reps, r, idx

def setgeo(o,L,T,W,H):
    o.props["Left"]=L; o.props["Top"]=T; o.props["Width"]=W; o.props["Height"]=H
    o.props["Size.Values"]=[H*F, L*F, T*F, W*F]
def band_h(o,H):
    o.props["Height"]=H; o.props["Size.Values"]=[H*F, o.props.get("Width",775)*F]
def dstr(s): return DStr(s, 20 if not s.isascii() else 6)

def clone(src,name):
    o=DfmObj(src.cls,name)
    for k,v in src.props.items(): o.props[k]=list(v) if isinstance(v,list) else v
    return o

def build():
    reps, r, idx = load()
    O=lambda n: idx[n]
    ph=O("PageHeaderBand1"); det=O("DetailBand1")
    LBL=clone(O("QRLabel4"),"_lt")      # etiket sablonu
    DBT_D=clone(O("QRDBText9"),"_dt")   # TEKLIFHR alan sablonu
    DBT_M=clone(O("QRDBText1"),"_mt")   # TEKLIF alan sablonu

    # --- her seyi temizle (band iskeleti kalsin) ---
    def clearband(b): b.children=[]
    clearband(ph); clearband(det)
    # kok cocuklari (loose) + baska band/subdetail sil, sadece 3 ana band kalsin
    keep={"PageHeaderBand1","DetailBand1","QRBand1"}
    r.children=[c for c in r.children if c.name in keep]

    # ---------- helpers (parent'a ekler; T band-rel) ----------
    def lab(parent,name,text,L,T,W,H=15,al="taLeftJustify",bld=False,fhh=-11,
            frames="",fcolor=BLACK,bg=None):
        o=clone(LBL,name); o.props["Caption"]=dstr(text); setgeo(o,L,T,W,H)
        o.props["Font.Style"]={"fsBold"} if bld else set()
        o.props["Alignment"]=Ident(al); o.props["Font.Height"]=fhh
        o.props["Font.Color"]=BLACK
        o.props["Transparent"]= (bg is None)
        if bg is not None: o.props["Color"]=bg
        for fk in ("Frame.DrawTop","Frame.DrawBottom","Frame.DrawLeft","Frame.DrawRight"): o.props[fk]=False
        if "t" in frames: o.props["Frame.DrawTop"]=True
        if "b" in frames: o.props["Frame.DrawBottom"]=True
        if "l" in frames: o.props["Frame.DrawLeft"]=True
        if "r" in frames: o.props["Frame.DrawRight"]=True
        if frames: o.props["Frame.Color"]=fcolor
        parent.children.append(o); return o
    def rule(parent,name,L,T,W,color=BLACK):
        return lab(parent,name,"",L,T,W,2,frames="t",fcolor=color)
    def box(parent,name,L,T,W,H,color=BLACK):
        return lab(parent,name,"",L,T,W,H,frames="tblr",fcolor=color)
    def fld(parent,kind,name,field,L,T,W,H=15,al="taLeftJustify",fhh=-11,bld=False):
        o=clone(DBT_D if kind=="d" else DBT_M,name)
        tbl="TEKLIFHR" if kind=="d" else "TEKLIF"
        o.props["DataField"]=DStr("%s.%s"%(tbl,field),6)
        o.props["Hint"]=DStr("DATASET=%s\r\nGRUPADI=TEKLIF\r\nDATAFIELD=%s\r\n"%(tbl,field),6)
        setgeo(o,L,T,W,H); o.props["Alignment"]=Ident(al); o.props["Font.Height"]=fhh
        o.props["Font.Style"]={"fsBold"} if bld else set(); o.props["Font.Color"]=BLACK
        o.props["Transparent"]=True
        for fk in ("Frame.DrawTop","Frame.DrawBottom","Frame.DrawLeft","Frame.DrawRight"): o.props[fk]=False
        parent.children.append(o); return o

    # ================= PAGE HEADER =================
    band_h(ph,430)
    # DELTA AGRO logo alani: BOS (sol ust ~ 0..300 x 0..95)
    # --- Merkez Ofis blogu (sag ust) ---
    rx=470; rw=299
    lab(ph,"QRMrk","Merkez Ofis:",rx,4,rw,15,"taRightJustify",True,-11)
    # [2026-12-30] firma adresi ve iletişim depoya yazılmaz: aynı klasördeki firma-bilgileri.json "merkez_satirlari" (depoya girmez)
    _f = os.path.join(os.path.dirname(os.path.abspath(__file__)), "firma-bilgileri.json")
    _satir = (json.load(open(_f, encoding="utf-8")).get("merkez_satirlari") if os.path.exists(_f) else None) or ["<ADRES SATIRI 1>", "<İLÇE / İL>", "Tel: <TELEFON>", "e-mail: <E-POSTA>", "Web Sitesi: <WEB SİTESİ>"]
    for i,t in enumerate(_satir):
        lab(ph,"QRMrk%d"%i,t,rx,22+i*16,rw,15,"taRightJustify",False,-11)
    # --- baslik ---
    lab(ph,"QRTitle","ÜRÜN TEKLİFİ",200,120,370,20,"taLeftJustify",True,-13)
    # --- musteri blogu (sol) ---
    rule(ph,"QRRL1",0,150,490)
    left=[("SAYIN :",True),("Firma Unvanı",True),("Adres:",False),("Tel:",False),
          ("Vergi Dairesi:",False),("VKN / TCKN:",False)]
    ys=[158,180,202,224,246,268]
    for i,(t,b) in enumerate(left): lab(ph,"QRLf%d"%i,t,4,ys[i],200,15,"taLeftJustify",b,-11)
    # musteri degerleri (bos satir cizgileriyle)
    fld(ph,"m","QRvUnvan","TICARI_UNVANI",120,180,360,15,"taLeftJustify",-11)
    fld(ph,"m","QRvAdres","ADRESI",120,202,360,15,"taLeftJustify",-11)
    fld(ph,"m","QRvTel","TEL1",120,224,360,15,"taLeftJustify",-11)
    fld(ph,"m","QRvVD","VERGI_DAIRESI",120,246,360,15,"taLeftJustify",-11)
    fld(ph,"m","QRvVKN","VERGI_NO",120,268,360,15,"taLeftJustify",-11)
    rule(ph,"QRRL2",0,290,490)
    # --- musteri blogu (sag) ---
    rule(ph,"QRRR1",560,150,209)
    lab(ph,"QRRf0","Teklif Tarihi",560,158,120,15,"taLeftJustify",True,-11); fld(ph,"m","QRvTar","TARIHI",682,158,87,15,"taLeftJustify",-11)
    lab(ph,"QRRf1","Teklif No",560,180,120,15,"taLeftJustify",True,-11);     fld(ph,"m","QRvNo","TEKLIF_NO",682,180,87,15,"taLeftJustify",-11)
    lab(ph,"QRRf2","Teklif Sorumlusu",560,202,150,15,"taLeftJustify",True,-11)
    rule(ph,"QRRR2",560,290,209)

    # --- GRID BASLIK (y 392..428 gri degil; ust+alt siyah kural) ---
    gy=392; gh=36
    rule(ph,"QRGtop",0,gy,769,BLACK)
    rule(ph,"QRGbot",0,gy+gh,769,BLACK)
    COLS=[ # (line1,line2,L,W,align)
     ("Sıra","No",0,32,"taCenter"),
     ("Malzeme /","Hizmet Kodu",33,92,"taLeftJustify"),
     ("Malzeme /","Hizmet Açıklaması",126,186,"taLeftJustify"),
     ("Miktar","",314,46,"taCenter"),
     ("Birim Fiyat","",362,70,"taCenter"),
     ("İskonto","Oranı",434,50,"taCenter"),
     ("İskonto","Tutarı",485,56,"taCenter"),
     ("KDV","Oranı",542,48,"taCenter"),
     ("KDV","Tutarı",591,56,"taCenter"),
     ("Diğer","Vegiler",648,42,"taCenter"),
     ("Malzeme /","Hizmet Tutarı",691,78,"taCenter"),
    ]
    for i,(l1,l2,L,W,al) in enumerate(COLS):
        yy = gy+6 if l2 else gy+13
        lab(ph,"QRH%da"%i,l1,L,yy,W,13,al,True,-10)
        if l2: lab(ph,"QRH%db"%i,l2,L,gy+20,W,13,al,True,-10)

    # ================= DETAIL =================
    band_h(det,24); det.props["Top"]=445
    det.props["Frame.DrawBottom"]=True; det.props["Frame.Color"]=SILVER
    DET=[("sys","",0,32,"taCenter"),
         ("d","STOKKODU",33,92,"taLeftJustify",-9),
         ("d","STOK_ADI",126,186,"taLeftJustify",-9),
         ("d","MIKTARI_2",314,46,"taCenter",-10),
         ("d","DVZ_FIYATI",362,70,"taRightJustify",-10),
         ("d","ISK_ORAN_CARI",434,50,"taCenter",-10),
         ("d","ISK_TUTAR_CARI_DVZ",485,56,"taRightJustify",-10),
         ("d","KDV_ORANI",542,48,"taCenter",-10),
         ("d","KDV_TUTARI",591,56,"taRightJustify",-10),
         # Diger Vegiler: alan yok -> bos
         ("d","DVZ_KDVLI_TUTAR",691,78,"taRightJustify",-10),]
    sy=O("QRSysData1"); sy=clone(sy,"QRSira"); setgeo(sy,0,4,32,15); sy.props["Alignment"]=Ident("taCenter"); sy.props["Transparent"]=True; det.children.append(sy)
    for i,row in enumerate(DET):
        if row[0]=="sys": continue
        _,fieldn,L,W,al,fhh=row
        fld(det,"d","QRD%d"%i,fieldn,L,4,W,15,al,fhh)

    # ================= SUMMARY =================
    summ=clone(O("DetailBand1"),"SummDA"); summ.children=[]
    summ.props["BandType"]=Ident("rbSummary")
    summ.props["Left"]=15; summ.props["Top"]=475; summ.props["Width"]=775
    band_h(summ,480); summ.props["AlignToBottom"]=False; summ.props["KeepOnOnePage"]=True
    summ.props["Color"]=WHITE; summ.props["TransparentBand"]=False
    summ.props["Frame.DrawTop"]=False; summ.props["Frame.DrawBottom"]=False
    summ.props["Frame.DrawLeft"]=False; summ.props["Frame.DrawRight"]=False

    # --- toplam kutusu (sag) ---
    tot=[("Mal / Hizmet Toplam Tutarı","TOPLAM_ALT_DVZ",False),
         ("Toplam İskonto","TOPLAM_ISK_DVZ",False),
         ("KDV Matrahı (%20,00)","TOPLAM_ARA_DVZ",False),
         ("Hesaplanan KDV (%20,00)","TOPLAM_KDV_DVZ",False),
         ("Vergiler Dahil Toplam Tutar","TOPLAM_GENEL_DVZ",True),
         ("Ödenecek Tutar","TOPLAM_GENEL_DVZ",True)]
    for i,(t,f,b) in enumerate(tot):
        yy=8+i*18
        lab(summ,"QRTL%d"%i,t,360,yy,260,15,"taRightJustify",b,-11)
        fld(summ,"m","QRTV%d"%i,f,625,yy,144,15,"taRightJustify",-11,b)

    # --- not kutusu ---
    box(summ,"QRNoteBox",0,130,769,78,BLACK)
    lab(summ,"QRNote","NOT KISMIDIR. BU BÖLÜM TEKLİFE ÖZEL OLARAK DOLDURULACAKTIR",8,136,600,15,"taLeftJustify",False,-11)

    # --- sartlar (sol kutu) + imza (sag) ---
    box(summ,"QRTermBox",0,224,560,140,BLACK)
    terms=["*Bu teklif firmanıza/şahsınıza özeldir","*Kargo bedeli alıcıya aittir.",
           "*Sipariş tutarı fatura kesim tarihindeki TCMB efektif satış kuru üzerinden faturalandırılacaktır.",
           "*TL yapılacak ödemelerde ödeme yapılan günün TCMB USD efektif satış kuru üzerinden",
           "  ödeme kabul edilecektir.","*Teklif geçerliliği 7 iş günüdür.",
           "*Cihaz, üretim hatalarına karşı 2 (iki) yıl garanti kapsamındadır."]
    for i,t in enumerate(terms): lab(summ,"QRTrm%d"%i,t,8,230+i*17,544,14,"taLeftJustify",False,-10)
    lab(summ,"QRSip1","Siparişi Veren Firma / Kurum - Tarih",575,230,194,14,"taCenter",True,-10)
    lab(summ,"QRSip2","Sözleşme maddelerini okudum, anladım, onaylıyorum",575,246,194,22,"taCenter",True,-10)
    box(summ,"QRSignBox",575,272,194,92,BLACK)

    # --- banka tablosu ---
    by=378; bh=16
    bcol=[("BANKA",0,110),("ŞUBE ADI - KODU",110,150),("USD IBAN",260,250),("TL IBAN",510,259)]
    banks=[("HALKBANK","PORSUK ŞUBESİ","TR67 0001 2001 2790 0053 1002 89","TR70 0001 2001 2790 0010 1010 08"),
           ("DENİZBANK","BAĞLAR ŞUBESİ","TR29 0013 4000 0210 1049 5000 13","TR62 0013 4000 0210 1049 5000 01"),
           ("AKBANK","ESKİŞEHİR ŞUBESİ","TR41 0004 6000 2600 1000 6236 46","TR34 0004 6000 2688 8000 5395 85"),
           ("ZİRAAT","","","TR 6600 0100 2122 9767 4958 5022")]
    for ci,(h,L,W) in enumerate(bcol):
        lab(summ,"QRBh%d"%ci,h,L,by,W,bh,"taLeftJustify",True,-10,frames="tblr")
    for ri,row in enumerate(banks):
        for ci,(h,L,W) in enumerate(bcol):
            lab(summ,"QRBc%d_%d"%(ri,ci)," "+row[ci],L,by+bh*(ri+1),W,bh,"taLeftJustify",False,-9,frames="tblr")

    # --- footer: CHCNAV logo alani BOS + yazi ---
    lab(summ,"QRDist","TÜRKİYE RESMİ DİSTRİBÜTÖRÜ",0,468,769,12,"taCenter",True,-9)

    r.children.append(summ)

    data=serialize(reps); open(OUT,"wb").write(data)
    n=sum(1 for _ in parse_bytes(data)[0].walk())
    print("OK",OUT,len(data),"bayt kuyruk00=",data[-1]==0,"parseOK nesne=",n)

build()
