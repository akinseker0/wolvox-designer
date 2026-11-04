# -*- coding: utf-8 -*-
"""
uretimyapgen.py — Servis fişinden FİİLİ ÜRETİM (stok hareketi) yapan AYRI buton üreteci.

AYRI paket: çalışan `recetegen.py` (Üretim Reçetesi) paketine DOKUNMAZ (kullanıcı: "aynı isimde
oluşturma, çalışan hali kalsın"). Buton: "Uretimi Yap" (btnUretimYap / Btn_UretimYap_Click).

NE YAPAR (MİNİMAL, TEST — Wolvox'un native basit-üretim transaction'ının birebiri DEĞİL):
  - Servis fişinin İLK stok ürünü = MAMUL, kalan stok satırları = MALZEME (hizmet satırı atlanır).
  - Onay popup'ı: "URETIM gerceklesecek, stok hareketi olusacak. Emin misiniz?" (hayır → çıkış).
  - Her MALZEME için STOKHR ÇIKIŞ (KPB_CMIK) — fiyat = son alış (STOKHR son giriş); toplam maliyet biriktirilir.
  - MAMUL için STOKHR GİRİŞ (KPB_GMIK), birim fiyat = toplam malzeme maliyeti / mamul miktarı.
  - Tüm hareketler ENTEGRASYON='SRVURT_<id>' ile işaretlenir → GERİ ALMA: o kayıtları sil
    (DELETE FROM STOKHR WHERE ENTEGRASYON='SRVURT_<id>'); Wolvox bu özel koda dokunmaz (güvenli).
  ⚠ Native üretim değildir: maliyet yöntemi, seri/lot, stok bloke, BASIT_URETIM üretim-özet alanları
    İŞLENMEZ. Sadece stok giriş/çıkış hareketi yaratır. Gerçek maliyet muhasebesi için Wolvox'un
    kendi üretim ekranı kullanılmalı. (CANLI test sonrası ayarlanacak.)

STOKHR yön: KPB_CMIK = çıkış (stok azalır, fatura/satışla doğrulanmış şablon), KPB_GMIK = giriş (artar).
DEPO: serviste satır deposu boş olabilir → mamul stok kartı → ilk aktif depo (recetegen ile aynı mantık).
TR locale: AsString virgülü → Dot; sayı NumF=Dot(FormatFloat); tek tırnak → EscQ.
"""
from __future__ import annotations

_SONALIS = ("(SELECT COALESCE(MAX(KPB_FIYATI),0) FROM STOKHR WHERE BLSTKODU=' + bbb + ' "
            "AND COALESCE(SILINDI,0)=0 AND COALESCE(KPB_GMIK,0)>0 AND BLKODU=(SELECT MAX(BLKODU) "
            "FROM STOKHR WHERE BLSTKODU=' + bbb + ' AND COALESCE(SILINDI,0)=0 AND COALESCE(KPB_GMIK,0)>0))")

_GENEL = (
"function EscQ(s: string): string;\r\n"
"var i: Integer; r, c: string;\r\n"
"begin\r\n"
"  r := '';\r\n"
"  for i := 1 to Length(s) do begin c := Copy(s, i, 1); if c = '''' then r := r + '''''' else r := r + c; end;\r\n"
"  Result := r;\r\n"
"end;\r\n\r\n"
"function Dot(s: string): string;\r\n"
"var i: Integer; r, c: string;\r\n"
"begin\r\n"
"  r := '';\r\n"
"  for i := 1 to Length(s) do begin c := Copy(s, i, 1); if c = ',' then r := r + '.' else r := r + c; end;\r\n"
"  Result := r;\r\n"
"end;\r\n\r\n"
"function NumF(x: Extended): string;\r\n"
"begin\r\n"
"  Result := Dot(FormatFloat('0.######', x));\r\n"
"end;\r\n\r\n"
"function SonAlis(bbb: string): Extended;\r\n"
"var q: TDataSet;\r\n"
"begin\r\n"
"  Result := 0;\r\n"
"  if bbb = '' then Exit;\r\n"
"  q := QueryCreate(Wolvox_DB, 'SELECT COALESCE(MAX(KPB_FIYATI),0) FY FROM STOKHR WHERE BLSTKODU=' + bbb + ' AND COALESCE(SILINDI,0)=0 AND COALESCE(KPB_GMIK,0)>0 AND BLKODU=(SELECT MAX(BLKODU) FROM STOKHR WHERE BLSTKODU=' + bbb + ' AND COALESCE(SILINDI,0)=0 AND COALESCE(KPB_GMIK,0)>0)');\r\n"
"  if (q <> nil) and (not q.IsEmpty) then Result := q.FieldByName('FY').AsFloat;\r\n"
"end;\r\n\r\n"
"procedure StokHrCikis(blst, stad, mikS, fyS, tutS, depo, evrak, ent, sube: string);\r\n"
"begin\r\n"
"  ExecSQL(Wolvox_DB,\r\n"
"    'INSERT INTO STOKHR (BLKODU,BLSTKODU,TARIHI,EVRAK_NO,ACIKLAMA,MIKTARI,MIKTAR_2,KPB_FIYATI,KPB_TUTARI,'\r\n"
"    + 'KPB_CMIK,KPB_CTUT,KPB_CMIK_M,KPB_CFYT_M,DEPO_ADI,ENTEGRASYON,SUBE_KODU,MALIYETE_EKLE,SILINDI,KAYDEDEN,KAYIT_TARIHI) VALUES ('\r\n"
"    + IntToStr(NewKodu(Wolvox_DB, 'STOKHR_GEN', 1)) + ',' + blst + ',CURRENT_TIMESTAMP,'\r\n"
"    + '''' + EscQ(evrak) + ''','\r\n"
"    + '''Uretim-malzeme: ' + EscQ(stad) + ''','\r\n"
"    + mikS + ',' + mikS + ',' + fyS + ',' + tutS + ','\r\n"
"    + mikS + ',' + tutS + ',' + mikS + ',' + fyS + ','\r\n"
"    + '''' + EscQ(depo) + ''','\r\n"
"    + '''' + EscQ(ent) + ''','\r\n"
"    + '''' + EscQ(sube) + ''',0,0,''SERVIS'',CURRENT_TIMESTAMP)');\r\n"
"end;\r\n\r\n"
"procedure StokHrGiris(blst, stad, mikS, fyS, tutS, depo, evrak, ent, sube: string);\r\n"
"begin\r\n"
"  ExecSQL(Wolvox_DB,\r\n"
"    'INSERT INTO STOKHR (BLKODU,BLSTKODU,TARIHI,EVRAK_NO,ACIKLAMA,MIKTARI,MIKTAR_2,KPB_FIYATI,KPB_TUTARI,'\r\n"
"    + 'KPB_GMIK,KPB_GTUT,KPB_GMIK_M,KPB_GFYT_M,DEPO_ADI,ENTEGRASYON,SUBE_KODU,MALIYETE_EKLE,SILINDI,KAYDEDEN,KAYIT_TARIHI) VALUES ('\r\n"
"    + IntToStr(NewKodu(Wolvox_DB, 'STOKHR_GEN', 1)) + ',' + blst + ',CURRENT_TIMESTAMP,'\r\n"
"    + '''' + EscQ(evrak) + ''','\r\n"
"    + '''Uretim-mamul: ' + EscQ(stad) + ''','\r\n"
"    + mikS + ',' + mikS + ',' + fyS + ',' + tutS + ','\r\n"
"    + mikS + ',' + tutS + ',' + mikS + ',' + fyS + ','\r\n"
"    + '''' + EscQ(depo) + ''','\r\n"
"    + '''' + EscQ(ent) + ''','\r\n"
"    + '''' + EscQ(sube) + ''',1,0,''SERVIS'',CURRENT_TIMESTAMP)');\r\n"
"end;\r\n\r\n"
"procedure Btn_UretimYap_Click(Sender: TObject);\r\n"
"var frm: TObject; det: TDataSet; srv: TDataSet; q: TDataSet;\r\n"
"    servisNo, sube, depo, ent: string;\r\n"
"    mBlst, mAdi, mMikS: string; mMik, fy, tut, toplamMly, birimMly: Extended;\r\n"
"    blstM, stadM, mikMS: string; mik: Extended; n: Integer;\r\n"
"begin\r\n"
"  frm := GetParentForm(TControl(Sender), True);\r\n"
"  if frm = nil then Exit;\r\n"
"  det := TDataSet(TComponent(frm).FindComponent('ServisHr_Ds'));\r\n"
"  if det = nil then begin MesajBilgi('Servis urun listesi (ServisHr_Ds) bulunamadi.', nil); Exit; end;\r\n"
"  srv := TDataSet(TComponent(frm).FindComponent('Servis_Ds'));\r\n"
"  servisNo := ''; sube := '';\r\n"
"  if (srv <> nil) and (not srv.IsEmpty) then begin servisNo := srv.FieldByName('SERVIS_NO').AsString; sube := srv.FieldByName('SUBE_KODU').AsString; end;\r\n"
"  det.First;\r\n"
"  while (not det.Eof) and (det.FieldByName('STOKKODU').AsString = '') do det.Next;\r\n"
"  if det.Eof then begin MesajBilgi('Fiste stok urunu yok.', nil); Exit; end;\r\n"
"  mBlst := det.FieldByName('BLSTKODU').AsString;\r\n"
"  mAdi  := det.FieldByName('STOK_ADI').AsString;\r\n"
"  mMik  := det.FieldByName('MIKTARI').AsFloat; if mMik = 0 then mMik := 1;\r\n"
"  mMikS := NumF(mMik);\r\n"
"  depo := det.FieldByName('DEPO_ADI').AsString;\r\n"
"  if depo = '' then begin q := QueryCreate(Wolvox_DB, 'SELECT DEPO_ADI FROM STOK WHERE BLKODU=' + mBlst); if (q <> nil) and (not q.IsEmpty) then depo := q.FieldByName('DEPO_ADI').AsString; end;\r\n"
"  if depo = '' then begin q := QueryCreate(Wolvox_DB, 'SELECT DEPO_ADI FROM DEPO WHERE AKTIF=1 ORDER BY DEPO_ADI'); if (q <> nil) and (not q.IsEmpty) then depo := q.FieldByName('DEPO_ADI').AsString; end;\r\n"
"  if MesajYESNO('URETIM GERCEKLESECEK! Mamul (' + mAdi + ') stok GIRISI + malzemeler stok CIKISI olusacak. Depo: ' + depo + '. Emin misiniz?', 0, 0) <> 6 then Exit;\r\n"
"  ent := 'SRVURT_' + IntToStr(NewKodu(Wolvox_DB, 'STOKHR_GEN', 1));\r\n"
"  toplamMly := 0; n := 0;\r\n"
"  det.Next;\r\n"
"  while not det.Eof do\r\n"
"  begin\r\n"
"    if det.FieldByName('STOKKODU').AsString <> '' then\r\n"
"    begin\r\n"
"      blstM := det.FieldByName('BLSTKODU').AsString;\r\n"
"      stadM := det.FieldByName('STOK_ADI').AsString;\r\n"
"      mik   := det.FieldByName('MIKTARI').AsFloat; if mik = 0 then mik := 1;\r\n"
"      mikMS := NumF(mik);\r\n"
"      fy  := SonAlis(blstM);\r\n"
"      tut := mik * fy;\r\n"
"      toplamMly := toplamMly + tut;\r\n"
"      StokHrCikis(blstM, stadM, mikMS, NumF(fy), NumF(tut), depo, servisNo, ent, sube);\r\n"
"      n := n + 1;\r\n"
"    end;\r\n"
"    det.Next;\r\n"
"  end;\r\n"
"  if mMik > 0 then birimMly := toplamMly / mMik else birimMly := toplamMly;\r\n"
"  StokHrGiris(mBlst, mAdi, mMikS, NumF(birimMly), NumF(toplamMly), depo, servisNo, ent, sube);\r\n"
"  det.First;\r\n"
"  MesajBilgi('URETIM yapildi.' + Chr(13) + Chr(10) + 'Mamul girisi + ' + IntToStr(n) + ' malzeme cikisi islendi. Toplam maliyet: ' + NumF(toplamMly) + Chr(13) + Chr(10) + 'Isaret: ' + ent + ' (geri almak icin bu entegrasyonlu STOKHR kayitlarini sil).', nil);\r\n"
"end;"
)


def _after(toolbar: str = "ToolBar1", img: int = 211) -> str:
    return (
        f"var tb: TObject; b: TObject;\r\n"
        f"begin\r\n"
        f"  tb := TComponent(Sender).FindComponent('{toolbar}');\r\n"
        f"  if tb = nil then Exit;\r\n"
        f"  b := TComponent(tb).FindComponent('btnUretimYap');\r\n"
        f"  if b = nil then b := TComponent(Sender).FindComponent('btnUretimYap');\r\n"
        f"  if b = nil then\r\n"
        f"  begin\r\n"
        f"    b := ToolButtonAdd(tb, 'Btn_UretimYap_Click', 'Uretimi Yap');\r\n"
        f"    if b <> nil then TComponent(b).Name := 'btnUretimYap';\r\n"
        f"  end;\r\n"
        f"  if b <> nil then TToolButton(b).ImageIndex := {img};\r\n"
    )


def generate(form_cls: str = "TK_ServisF", toolbar: str = "ToolBar1") -> dict:
    """Servis fişine 'Uretimi Yap' butonu: onaylı, minimal fiili üretim (STOKHR giriş/çıkış).
    AYRI paket — recetegen (Üretim Reçetesi) paketine dokunmaz."""
    return {"genel_script": _GENEL, "after_script": _after(toolbar),
            "form_cls": form_cls, "handler": "Btn_UretimYap_Click", "button": "btnUretimYap"}


def build_package(res: dict, out_path: str, *, template_path: str, paket_adi: str,
                  lisans_b64: str = None, pcuser_b64: str = None) -> str:
    """generate() çıktısından .asspack üretir. Varsayılan LİSANSSIZ."""
    import wolvox_paket as wp
    return wp.build_asspack2(
        template_path, out_path, paket_adi=paket_adi,
        after_script=res["after_script"], genel_script=res["genel_script"],
        form_cls=res["form_cls"], event="OnActivate",
        description="Servis->Fiili Uretim (STOKHR giris/cikis, onayli, SRVURT isaretli)",
        lisans_b64=lisans_b64, pcuser_b64=pcuser_b64,
    )
