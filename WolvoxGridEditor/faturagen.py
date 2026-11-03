"""Servis Fişi → Satış Faturası ÜRETECİ — DOĞRULANMIŞ PAKET FORMATI.

TK_ServisF (servis fişi) formuna, fişteki ürünleri bir SATIŞ FATURASINA (FATURA + FATURAHR)
aktaran "Faturaya Aktar" butonu ekler. Fatura **tek satır** olur: satır kimliği ilk stok
ürünü (BLSTKODU/STOKKODU/STOK_ADI), ancak tutarı **tüm stok satırlarının genel toplamı**
(miktar=1, fiyat=Σ ara, KDV=Σ kdv → genel=Σ kdvli). Böylece faturanın genel toplamı fişteki
tüm ürünleri kapsar. Hizmet/işçilik (STOKKODU boş) satırları toplama katılmaz.

MODEL (yerel WOLVOX.FDB'deki 17 gerçek fatura + werp.exe liste/kart SQL'leriyle doğrulandı):
  - FATURA (durumu=1 = satış) + FATURAHR. Kart: `SELECT * FROM FATURA WHERE BLKODU=:P1`.
    Satış listesi filtresi: FATURA_DURUMU=1 AND SILINDI=0 AND IPTAL=0 AND (≥1 FATURAHR satırı).
  - GÜVENLİ varsayılan: **CARIHRK_ISLE=0, STOKHRK_ISLE=0, GM_ENTEGRASYON=0, EFATURA_DURUM=0,
    DOVIZ_KULLAN=0** → fatura listede görünür/açılır ama cari/stok/muhasebe bakiyesini İŞLEMEZ
    (kullanıcı Wolvox'ta açıp işleyebilir), geri silinebilir. (Ham INSERT ile CARIHR/STOKHR
    oluşmaz; bu yüzden entegrasyon bayrakları KAPALI tutulur — yoksa bakiye tutarsız olurdu.)
  - Cari: SERVIS başlığından tam snapshot (BLCRKODU + CARIKODU + TICARI_UNVANI + ADI_SOYADI +
    VERGI_NO + VERGI_DAIRESI + ILI + ILCESI + TEL1 + SUBE_KODU). Asıl bağ BLCRKODU.
  - Ürün kimliği: ilk SERVISHR stok satırından (BLSTKODU, STOKKODU, STOK_ADI, BIRIMI, DEPO_ADI).
    Tutarlar TÜM stok satırları gezilerek toplanır: topAra=Σ(miktar*fiyat), topKdv=Σ(ara*oran/100),
    topGenel=topAra+topKdv; efektif KDV=topKdv/topAra*100. Tek FATURAHR: miktar=1, fiyat=topAra,
    KDV_TUTARI=topKdv, KDVLI=topGenel; header TOPLAM_*_KPB = bu toplamlar.
  - BLKODU: NewKodu 'FATURA_GEN' / 'FATURAHR_GEN'.
  - FATURA_NO = SAYAÇTAN üretilir (e-fatura kesilebilmesi için ŞART, servis no yazılmaz):
    FATURAFISSAYAC'ta SAYACTIPI='SF' (satış faturası) sayacı bulunur → generator
    'SAYAC_'+SAYACTIPI+'_'+BLKODU+'_GEN' (ör. SAYAC_SF_22_GEN) → NewKodu ile sıra →
    no = BASINA_EKLE + sıfır-dolgu(sıra, BASAMAK_SAYISI) + SONUNA_EKLE (ör. 'SF00008').
    FATURA.BLSAYACKODU = sayaç BLKODU, FATURA_SERI = sayaç serisi, ACIKLAMA = 'Servis Fisi: <no>'.
    (FIRST/TOP yok → dialekt-nötr; generator adı dinamik → her kurulumda çalışır.)
  - Ürün ekrandaki ServisHr_Ds grid'inden okunur (fiş kaydedilmemiş olsa da çalışır);
    hizmet/işçilik (STOKKODU boş) satırları atlanır. GENELSCRIPT dönüşü Result:=.
    TR locale: AsString virgülü → DotF; sayı için NumF=DotF(FormatFloat); tek tırnak → EscQF.

Ayrıntı: plugin/.claude/skills/wolvox-ic-yapi/references/servis-fatura-modeli.md
"""
from __future__ import annotations

_GENEL = (
"function EscQF(s: string): string;\r\n"
"var i: Integer; r, c: string;\r\n"
"begin\r\n"
"  r := '';\r\n"
"  for i := 1 to Length(s) do\r\n"
"  begin\r\n"
"    c := Copy(s, i, 1);\r\n"
"    if c = '''' then r := r + '''''' else r := r + c;\r\n"
"  end;\r\n"
"  Result := r;\r\n"
"end;\r\n\r\n"
"function DotF(s: string): string;\r\n"
"var i: Integer; r, c: string;\r\n"
"begin\r\n"
"  r := '';\r\n"
"  for i := 1 to Length(s) do\r\n"
"  begin\r\n"
"    c := Copy(s, i, 1);\r\n"
"    if c = ',' then r := r + '.' else r := r + c;\r\n"
"  end;\r\n"
"  Result := r;\r\n"
"end;\r\n\r\n"
"function NumF(x: Extended): string;\r\n"
"begin\r\n"
"  Result := DotF(FormatFloat('0.####', x));\r\n"
"end;\r\n\r\n"
"function Zp(s: string; n: Integer): string;\r\n"
"begin\r\n"
"  Result := s;\r\n"
"  while Length(Result) < n do Result := '0' + Result;\r\n"
"end;\r\n\r\n"
"procedure Btn_Fatura_Click(Sender: TObject);\r\n"
"var frm: TObject; det: TDataSet; srv: TDataSet; sq: TDataSet;\r\n"
"    servisNo, faturaNo, ftBL, hrBL, sayacBL, onek, sonek, seri, tip: string;\r\n"
"    crKodu, cariKodu, unvan, adsoy, sube: string;\r\n"
"    vno, vdai, ili, ilce, tel: string;\r\n"
"    blst, stkod, stad, birim, depo, araS, kdvtS, kdvliS, miktarS, fiyatS, kdvS: string;\r\n"
"    miktar, fiyat, kdv, ara, kdvt, kdvli, topAra, topKdv, topGenel: Extended; adet: Integer;\r\n"
"begin\r\n"
"  frm := GetParentForm(TControl(Sender), True);\r\n"
"  if frm = nil then Exit;\r\n"
"  det := TDataSet(TComponent(frm).FindComponent('ServisHr_Ds'));\r\n"
"  if det = nil then begin MesajBilgi('Servis urun listesi (ServisHr_Ds) bulunamadi.', nil); Exit; end;\r\n"
"  srv := TDataSet(TComponent(frm).FindComponent('Servis_Ds'));\r\n"
"  if (srv = nil) or srv.IsEmpty then begin MesajBilgi('Servis fisi/cari bulunamadi.', nil); Exit; end;\r\n"
"  crKodu   := srv.FieldByName('BLCRKODU').AsString;\r\n"
"  cariKodu := srv.FieldByName('CARIKODU').AsString;\r\n"
"  unvan    := srv.FieldByName('TICARI_UNVANI').AsString;\r\n"
"  adsoy    := srv.FieldByName('ADI_SOYADI').AsString;\r\n"
"  sube     := srv.FieldByName('SUBE_KODU').AsString;\r\n"
"  servisNo := srv.FieldByName('SERVIS_NO').AsString;\r\n"
"  vno  := srv.FieldByName('VERGI_NO').AsString;\r\n"
"  vdai := srv.FieldByName('VERGI_DAIRESI').AsString;\r\n"
"  ili  := srv.FieldByName('ILI').AsString;\r\n"
"  ilce := srv.FieldByName('ILCESI').AsString;\r\n"
"  tel  := srv.FieldByName('TEL1').AsString;\r\n"
"  if crKodu = '' then begin MesajBilgi('Servis fisinde cari secili degil.', nil); Exit; end;\r\n"
"  det.First;\r\n"
"  while (not det.Eof) and (det.FieldByName('STOKKODU').AsString = '') do det.Next;\r\n"
"  if det.Eof then begin MesajBilgi('Fiste stok urunu yok.', nil); Exit; end;\r\n"
"  blst  := det.FieldByName('BLSTKODU').AsString;\r\n"
"  stkod := det.FieldByName('STOKKODU').AsString;\r\n"
"  stad  := det.FieldByName('STOK_ADI').AsString;\r\n"
"  birim := det.FieldByName('BIRIMI').AsString;\r\n"
"  depo  := det.FieldByName('DEPO_ADI').AsString;\r\n"
"  topAra := 0; topKdv := 0; adet := 0;\r\n"
"  det.First;\r\n"
"  while not det.Eof do\r\n"
"  begin\r\n"
"    if det.FieldByName('STOKKODU').AsString <> '' then\r\n"
"    begin\r\n"
"      miktar := det.FieldByName('MIKTARI').AsFloat;\r\n"
"      fiyat  := det.FieldByName('KPB_FIYATI').AsFloat;\r\n"
"      kdv    := det.FieldByName('KDV_ORANI').AsFloat;\r\n"
"      if miktar = 0 then miktar := 1;\r\n"
"      ara := miktar * fiyat;\r\n"
"      topAra := topAra + ara;\r\n"
"      topKdv := topKdv + ara * kdv / 100;\r\n"
"      adet := adet + 1;\r\n"
"    end;\r\n"
"    det.Next;\r\n"
"  end;\r\n"
"  topGenel := topAra + topKdv;\r\n"
"  if topAra > 0 then kdv := topKdv / topAra * 100 else kdv := 0;\r\n"
"  miktar := 1; fiyat := topAra; ara := topAra; kdvt := topKdv; kdvli := topGenel;\r\n"
"  if MesajYESNO('Servis fisindeki ' + IntToStr(adet) + ' urun TEK faturaya aktarilsin mi? (satir: ' + stad + ' | genel toplam: ' + NumF(topGenel) + ' | cari: ' + unvan + adsoy + ')', 0, 0) <> 6 then Exit;\r\n"
"  miktarS := '1'; fiyatS := NumF(fiyat); kdvS := NumF(kdv);\r\n"
"  araS := NumF(ara); kdvtS := NumF(kdvt); kdvliS := NumF(kdvli);\r\n"
"  ftBL := IntToStr(NewKodu(Wolvox_DB, 'FATURA_GEN', 1));\r\n"
"  sq := QueryCreate(Wolvox_DB, 'SELECT BLKODU, COALESCE(BASINA_EKLE,'''') ONEK, BASAMAK_SAYISI BSM, COALESCE(SONUNA_EKLE,'''') SONEK, COALESCE(FATURA_SERI,'''') SERI, SAYACTIPI TIP FROM FATURAFISSAYAC WHERE SAYACTIPI=''SF''');\r\n"
"  if (sq = nil) or sq.IsEmpty then begin MesajBilgi('Satis fatura sayaci (SAYACTIPI=SF) bulunamadi; fatura no uretilemiyor.', nil); Exit; end;\r\n"
"  sayacBL := sq.FieldByName('BLKODU').AsString;\r\n"
"  onek := sq.FieldByName('ONEK').AsString;\r\n"
"  sonek := sq.FieldByName('SONEK').AsString;\r\n"
"  seri := sq.FieldByName('SERI').AsString;\r\n"
"  tip := sq.FieldByName('TIP').AsString;\r\n"
"  faturaNo := onek + Zp(IntToStr(NewKodu(Wolvox_DB, 'SAYAC_' + tip + '_' + sayacBL + '_GEN', 1)), sq.FieldByName('BSM').AsInteger) + sonek;\r\n"
"  ExecSQL(Wolvox_DB,\r\n"
"    'INSERT INTO FATURA (BLKODU,FATURA_DURUMU,BLCRKODU,CARIKODU,TICARI_UNVANI,ADI_SOYADI,FATURA_NO,TARIHI,VADESI,KAYIT_TARIHI,'\r\n"
"    + 'BLSAYACKODU,FATURA_SERI,ACIKLAMA,'\r\n"
"    + 'VERGI_NO,VERGI_DAIRESI,ILI,ILCESI,TEL1,'\r\n"
"    + 'KDV_ORANI,CARIHRK_ISLE,STOKHRK_ISLE,GM_ENTEGRASYON,DOVIZ_KULLAN,EFATURA_DURUM,SILINDI,IPTAL,FATURA_TIPI,KAYDEDEN,SUBE_KODU,'\r\n"
"    + 'TOPLAM_ALT_KPB,TOPLAM_ARA_KPB,TOPLAM_KDV_KPB,TOPLAM_GENEL_KPB,HESAPLANAN_KDV_KPB,MIKTAR1_TOPLAM,MIKTAR2_TOPLAM) VALUES ('\r\n"
"    + ftBL + ',1,' + crKodu + ','\r\n"
"    + '''' + EscQF(cariKodu) + ''','\r\n"
"    + '''' + EscQF(unvan) + ''','\r\n"
"    + '''' + EscQF(adsoy) + ''','\r\n"
"    + '''' + EscQF(faturaNo) + ''','\r\n"
"    + 'CURRENT_TIMESTAMP,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP,'\r\n"
"    + sayacBL + ','\r\n"
"    + '''' + EscQF(seri) + ''','\r\n"
"    + '''Servis Fisi: ' + EscQF(servisNo) + ''','\r\n"
"    + '''' + EscQF(vno) + ''','\r\n"
"    + '''' + EscQF(vdai) + ''','\r\n"
"    + '''' + EscQF(ili) + ''','\r\n"
"    + '''' + EscQF(ilce) + ''','\r\n"
"    + '''' + EscQF(tel) + ''','\r\n"
"    + kdvS + ',0,0,0,0,0,0,0,1,''SERVIS'','\r\n"
"    + '''' + EscQF(sube) + ''','\r\n"
"    + araS + ',' + araS + ',' + kdvtS + ',' + kdvliS + ',' + kdvtS + ',' + miktarS + ',' + miktarS + ')');\r\n"
"  hrBL := IntToStr(NewKodu(Wolvox_DB, 'FATURAHR_GEN', 1));\r\n"
"  ExecSQL(Wolvox_DB,\r\n"
"    'INSERT INTO FATURAHR (BLKODU,BLFTKODU,BLSTKODU,STOKKODU,STOK_ADI,BIRIMI,BIRIMI_2,MIKTARI,MIKTARI_2,BIRIM_CARPANI,'\r\n"
"    + 'KPB_FIYATI,KPB_KDV_HARICFY,KPB_IND_FIYAT,KPB_ARA_TUTAR,KPB_IND_TUTAR,KDV_ORANI,KDV_TUTARI,'\r\n"
"    + 'KPB_TOPLAM_TUTAR,KPB_KDVLI_TUTAR,DEPO_ADI,SIRA_NO,KDV_DURUMU) VALUES ('\r\n"
"    + hrBL + ',' + ftBL + ',' + blst + ','\r\n"
"    + '''' + EscQF(stkod) + ''','\r\n"
"    + '''' + EscQF(stad) + ''','\r\n"
"    + '''' + EscQF(birim) + ''','\r\n"
"    + '''' + EscQF(birim) + ''','\r\n"
"    + miktarS + ',' + miktarS + ',1,'\r\n"
"    + fiyatS + ',' + fiyatS + ',' + fiyatS + ',' + araS + ',' + araS + ',' + kdvS + ',' + kdvtS + ','\r\n"
"    + araS + ',' + kdvliS + ','\r\n"
"    + '''' + EscQF(depo) + ''',1,0)');\r\n"
"  MesajBilgi('Satis faturasi olusturuldu. No: ' + faturaNo + Chr(13) + Chr(10)\r\n"
"    + IntToStr(adet) + ' urun -> tek satir | Genel toplam: ' + kdvliS + Chr(13) + Chr(10)\r\n"
"    + '(Satis Faturalari ekraninda; cari/stok hareketi ISLENMEDI - gerekirse Wolvox''ta isleyin.)', nil);\r\n"
"end;"
)

_AFTER = (
"var tb: TObject; b: TObject;\r\n"
"begin\r\n"
"  tb := TComponent(Sender).FindComponent('ToolBar1');\r\n"
"  if tb = nil then Exit;\r\n"
"  b := TComponent(tb).FindComponent('btnFatura');\r\n"
"  if b = nil then b := TComponent(Sender).FindComponent('btnFatura');\r\n"
"  if b = nil then\r\n"
"  begin\r\n"
"    b := ToolButtonAdd(tb, 'Btn_Fatura_Click', 'Faturaya Aktar');\r\n"
"    if b <> nil then TComponent(b).Name := 'btnFatura';\r\n"
"  end;\r\n"
"  if b <> nil then TToolButton(b).ImageIndex := 249;\r\n"  # 249 = Eski fisler/belge ikonu; buton varsa da uygulanir (idempotent)
)


# ENTEGRE mod: cari/stok hareketini de ISLE (taslak değil). Gerçek fatura (CARIHRK_ISLE=1)
# birebir reple: CARIHR (ENTEGRASYON='FTO_<blkodu>', ISLEM_TURU=9, KPB_BTUT=fatura toplamı → cari
# borçlanır) + STOKHR (ENTEGRASYON='FT_<blkodu>', BLFHKODU→FATURAHR, stok çıkışı). Bakiyeler CARI/
# STOK'ta saklanmaz (CARIHR/STOKHR'den hesaplanır) → bu kayıtları eklemek entegrasyonu sağlar; fatura
# silinince CARIHR/STOKHR de silinir (geri alınabilir). Yön (satış=çıkış) Wolvox'un hesabına kalır
# (FATURA_DURUMU=1). GM/muhasebe entegrasyonu DAHİL DEĞİL (GM_ENTEGRASYON=0). Yerel DB'de doğrulandı.
_CARI_STOK_INS = (
"  ExecSQL(Wolvox_DB,\r\n"
"    'INSERT INTO CARIHR (BLKODU,BLCRKODU,EVRAK_NO,TARIHI,VADESI,ACIKLAMA,ENTEGRASYON,KPB_BTUT,ISLEM_TURU,FATURA_DURUMU,SILINDI,KAYDEDEN,KAYIT_TARIHI) VALUES ('\r\n"
"    + IntToStr(NewKodu(Wolvox_DB, 'CARIHR_GEN', 1)) + ',' + crKodu + ','\r\n"
"    + '''' + EscQF(faturaNo) + ''',CURRENT_TIMESTAMP,CURRENT_TIMESTAMP,'\r\n"
"    + '''Servis->Fatura: ' + EscQF(stad) + ''','\r\n"
"    + '''FTO_' + ftBL + ''',' + kdvliS + ',9,1,0,''SERVIS'',CURRENT_TIMESTAMP)');\r\n"
"  ExecSQL(Wolvox_DB,\r\n"
"    'INSERT INTO STOKHR (BLKODU,BLSTKODU,TARIHI,EVRAK_NO,ACIKLAMA,MIKTARI,MIKTAR_2,KPB_FIYATI,KPB_TUTARI,'\r\n"
"    + 'KPB_CMIK,KPB_CTUT,KPB_CMIK_M,KPB_CFYT_M,CARIKODU,DEPO_ADI,BIRIM_2,ENTEGRASYON,BLFHKODU,MALIYETE_EKLE,SILINDI,KAYDEDEN,KAYIT_TARIHI) VALUES ('\r\n"
"    + IntToStr(NewKodu(Wolvox_DB, 'STOKHR_GEN', 1)) + ',' + blst + ',CURRENT_TIMESTAMP,'\r\n"
"    + '''' + EscQF(faturaNo) + ''','\r\n"
"    + '''Servis->Fatura: ' + EscQF(stad) + ''','\r\n"
"    + miktarS + ',' + miktarS + ',' + fiyatS + ',' + araS + ','\r\n"
"    + miktarS + ',' + araS + ',' + miktarS + ',' + fiyatS + ','\r\n"
"    + '''' + EscQF(cariKodu) + ''','\r\n"
"    + '''' + EscQF(depo) + ''','\r\n"
"    + '''' + EscQF(birim) + ''','\r\n"
"    + '''FT_' + ftBL + ''',' + hrBL + ',1,0,''SERVIS'',CURRENT_TIMESTAMP)');\r\n"
)
_GENEL_ENTEGRE = (
    _GENEL.replace(",0,0,0,0,0,0,0,1,''SERVIS''", ",1,1,0,0,0,0,0,1,''SERVIS''")
          .replace("  MesajBilgi('Satis faturasi olusturuldu.", _CARI_STOK_INS + "  MesajBilgi('Satis faturasi olusturuldu.")
          .replace("(Satis Faturalari ekraninda; cari/stok hareketi ISLENMEDI - gerekirse Wolvox''ta isleyin.)",
                   "ENTEGRE: cari borc + stok cikisi islendi (geri almak icin faturayi sil).")
)
assert _GENEL_ENTEGRE != _GENEL and "INSERT INTO CARIHR" in _GENEL_ENTEGRE, "entegre munge basarisiz"


def generate(form_cls: str = "TK_ServisF", toolbar: str = "ToolBar1", mode: str = "taslak") -> dict:
    """Servis fişi → satış faturası butonu için {genel_script, after_script} döndürür.
    mode: 'taslak' (cari/stok İŞLENMEZ, bakiyeyi bozmaz) | 'entegre' (CARIHR+STOKHR işlenir)."""
    after = _AFTER if toolbar == "ToolBar1" else _AFTER.replace("'ToolBar1'", "'%s'" % toolbar)
    genel = _GENEL_ENTEGRE if mode == "entegre" else _GENEL
    return {"genel_script": genel, "after_script": after, "mode": mode,
            "form_cls": form_cls, "handler": "Btn_Fatura_Click", "button": "btnFatura",
            "caption": "Faturaya Aktar"}


def build_package(res: dict, out_path: str, *, template_path: str, paket_adi: str,
                  lisans_b64: str = None, pcuser_b64: str = None) -> str:
    """generate() çıktısından .asspack üretir. LISANS/PCUSER kullanıcının kendi çalışan paketinden
    (extract_license) geçilir — repoya ASLA lisanslı paket commit'leme."""
    import wolvox_paket as wp
    return wp.build_asspack2(
        template_path, out_path, paket_adi=paket_adi,
        after_script=res["after_script"], genel_script=res["genel_script"],
        form_cls=res["form_cls"], event="OnActivate",
        description="Servis->Satis Faturasi (tek satir, tum urunlerin genel toplami)",
        lisans_b64=lisans_b64, pcuser_b64=pcuser_b64,
    )
