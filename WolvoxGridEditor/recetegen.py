"""Servis Fişi → Üretim Reçetesi / Parçalama ÜRETECİ — DOĞRULANMIŞ PAKET FORMATI.

TK_ServisF (servis fişi) formuna, fişteki ürünlerden üretim reçetesi oluşturan bir buton ekler.
İlk stok ürünü = MAMUL, kalanlar = MALZEME. İki mod:

  mode="uretim"    → BASIT_URETIM + BASIT_URETIMHR, DURUMU=1 (=reçete), BLSTKODU=mamul.
                     Normal **"Üretim Reçetesi"** ekranında (F_BasitUretimRctU) görünür.  [CANLI DOĞRULANDI]
  mode="parcalama" → BASIT_URETIM_PRC + _HEDEF(mamul) + _KAYNAK(malzeme), RECETE_TIPI=2.
                     **"Üretim (Parçalama)"** ekranında (F_BasitUretimPrcU) görünür.

DOĞRULANMIŞ KURALLAR (canlı Wolvox iterasyonu + yerel WOLVOX.FDB testi):
  - "Üretim Reçetesi" ekranı BASIT_URETIM/HR okur; BASIT_URETIM_PRC ise AYRI "Parçalama" ekranıdır.
    _PRC'ye yazılan kayıt normal Üretim Reçetesi'nde ASLA görünmez (bkz. referans dokümanı).
  - Kart açma: BASIT_URETIM WHERE BLKODU AND DURUMU IN(1,..) → DURUMU boşsa "kayıt bulunamadı".
  - Liste: BASIT_URETIMHR.DEPO_ADI = listenin seçili deposu olmalı → DEPO_ADI'yı servis satırından taşı.
  - Ürünler ekrandaki ServisHr_Ds grid'inden okunur (fiş KAYDEDİLMEMİŞ olsa da çalışır); taze
    SERVISHR SQL'i kaydedilmemiş fişte 0 satır döner. Hizmet/işçilik (STOKKODU boş) satırları atlanır.
  - GENELSCRIPT fonksiyon dönüşü `Result :=` (fonksiyon adına atama "Invalid number of parameters" verir).
  - TR locale: TField.AsString ondalığı virgüllü → SQL'e `,`→`.` (Dot); metin tek tırnak → EscQ ('→'').
  - BLKODU: NewKodu generator'larıyla (uretim: BASIT_URETIM(HR)_GEN; parcalama: BASIT_URETIM_PRC(_HEDEF/_KAYNAK)_GEN).

Ayrıntı: plugin/.claude/skills/wolvox-ic-yapi/references/basit-uretim-recete-modeli.md
"""
from __future__ import annotations

# --- GENELSCRIPT yardımcıları (her pakette benzersiz son-ek ile; aynı anda ice aktarilsa cakismaz) ---
def _helpers(sfx: str) -> str:
    return (
        f"function EscQ{sfx}(s: string): string;\r\n"
        f"var i: Integer; r, c: string;\r\n"
        f"begin\r\n"
        f"  r := '';\r\n"
        f"  for i := 1 to Length(s) do\r\n"
        f"  begin\r\n"
        f"    c := Copy(s, i, 1);\r\n"
        f"    if c = '''' then r := r + '''''' else r := r + c;\r\n"
        f"  end;\r\n"
        f"  Result := r;\r\n"
        f"end;\r\n\r\n"
        f"function Dot{sfx}(s: string): string;\r\n"
        f"var i: Integer; r, c: string;\r\n"
        f"begin\r\n"
        f"  r := '';\r\n"
        f"  for i := 1 to Length(s) do\r\n"
        f"  begin\r\n"
        f"    c := Copy(s, i, 1);\r\n"
        f"    if c = ',' then r := r + '.' else r := r + c;\r\n"
        f"  end;\r\n"
        f"  Result := r;\r\n"
        f"end;\r\n"
    )


def _after(handler: str, btn_name: str, caption: str, toolbar: str = "ToolBar1", img: int = 211) -> str:
    # img: ToolBar1 ImageList genel indeksi (211 = Islemler/disli ikonu; estetik, uretim/surec cagrisimi)
    return (
        f"var tb: TObject; b: TObject;\r\n"
        f"begin\r\n"
        f"  tb := TComponent(Sender).FindComponent('{toolbar}');\r\n"
        f"  if tb = nil then Exit;\r\n"
        f"  b := TComponent(tb).FindComponent('{btn_name}');\r\n"
        f"  if b = nil then b := TComponent(Sender).FindComponent('{btn_name}');\r\n"
        f"  if b = nil then\r\n"
        f"  begin\r\n"
        f"    b := ToolButtonAdd(tb, '{handler}', '{caption}');\r\n"
        f"    if b <> nil then TComponent(b).Name := '{btn_name}';\r\n"
        f"  end;\r\n"
        f"  if b <> nil then TToolButton(b).ImageIndex := {img};\r\n"
    )


def _genel_uretim(handler: str, sfx: str) -> str:
    E, D = "EscQ" + sfx, "Dot" + sfx
    return _helpers(sfx) + (
        f"\r\nprocedure {handler}(Sender: TObject);\r\n"
        f"var frm: TObject; det: TDataSet; srv: TDataSet;\r\n"
        f"    servisNo, uretimKodu, urBL, hrBL: string;\r\n"
        f"    mBLST, mADI, mMIK, mDEPO: string; sira: Integer;\r\n"
        f"begin\r\n"
        f"  frm := GetParentForm(TControl(Sender), True);\r\n"
        f"  if frm = nil then Exit;\r\n"
        f"  det := TDataSet(TComponent(frm).FindComponent('ServisHr_Ds'));\r\n"
        f"  if det = nil then begin MesajBilgi('Servis urun listesi (ServisHr_Ds) bulunamadi.', nil); Exit; end;\r\n"
        f"  srv := TDataSet(TComponent(frm).FindComponent('Servis_Ds'));\r\n"
        f"  servisNo := '';\r\n"
        f"  if (srv <> nil) and (not srv.IsEmpty) then servisNo := srv.FieldByName('SERVIS_NO').AsString;\r\n"
        f"  det.First;\r\n"
        f"  while (not det.Eof) and (det.FieldByName('STOKKODU').AsString = '') do det.Next;\r\n"
        f"  if det.Eof then begin MesajBilgi('Fiste stok urunu yok.', nil); Exit; end;\r\n"
        f"  mBLST := det.FieldByName('BLSTKODU').AsString;\r\n"
        f"  mADI  := det.FieldByName('STOK_ADI').AsString;\r\n"
        f"  mMIK  := det.FieldByName('MIKTARI').AsString;\r\n"
        f"  mDEPO := det.FieldByName('DEPO_ADI').AsString;\r\n"
        f"  det.Next;\r\n"
        f"  while (not det.Eof) and (det.FieldByName('STOKKODU').AsString = '') do det.Next;\r\n"
        f"  if det.Eof then begin det.First; MesajBilgi('Recete icin en az 2 stok urunu gerekli (1 mamul + malzeme).', nil); Exit; end;\r\n"
        f"  if MesajYESNO('ILK stok urununu MAMUL, kalanlari MALZEME yaparak URETIM RECETESI olusturulsun mu?', 0, 0) <> 6 then begin det.First; Exit; end;\r\n"
        f"  urBL := IntToStr(NewKodu(Wolvox_DB, 'BASIT_URETIM_GEN', 1));\r\n"
        f"  uretimKodu := 'SRV' + servisNo + '-' + urBL;\r\n"
        f"  ExecSQL(Wolvox_DB,\r\n"
        f"    'INSERT INTO BASIT_URETIM (BLKODU,BLSTKODU,RECETE_TIPI,DURUMU,URETIM_KODU,URETIM_TANIMI,MIKTARI,HESAP,DEPO_ADI,KAYIT_TARIHI,ENTEGRASYON_YAPILDI,STOK_BLOKE) VALUES ('\r\n"
        f"    + urBL + ',' + mBLST + ',1,1,'\r\n"
        f"    + '''' + {E}(uretimKodu) + ''','\r\n"
        f"    + '''' + {E}(mADI) + ''','\r\n"
        f"    + {D}(mMIK) + ','\r\n"
        f"    + '''KPB'','\r\n"
        f"    + '''' + {E}(mDEPO) + ''','\r\n"
        f"    + 'CURRENT_TIMESTAMP,0,0)');\r\n"
        f"  sira := 0;\r\n"
        f"  while not det.Eof do\r\n"
        f"  begin\r\n"
        f"    if det.FieldByName('STOKKODU').AsString <> '' then\r\n"
        f"    begin\r\n"
        f"      sira := sira + 1;\r\n"
        f"      hrBL := IntToStr(NewKodu(Wolvox_DB, 'BASIT_URETIMHR_GEN', 1));\r\n"
        f"      ExecSQL(Wolvox_DB,\r\n"
        f"        'INSERT INTO BASIT_URETIMHR (BLKODU,BLMASKODU,BLSTKODU,STOKKODU,STOK_ADI,MIKTARI,BIRIMI,DEPO_ADI,SIRA_NO,MALIYET_TIPI) VALUES ('\r\n"
        f"        + hrBL + ',' + urBL + ',' + det.FieldByName('BLSTKODU').AsString + ','\r\n"
        f"        + '''' + {E}(det.FieldByName('STOKKODU').AsString) + ''','\r\n"
        f"        + '''' + {E}(det.FieldByName('STOK_ADI').AsString) + ''','\r\n"
        f"        + {D}(det.FieldByName('MIKTARI').AsString) + ','\r\n"
        f"        + '''' + {E}(det.FieldByName('BIRIMI').AsString) + ''','\r\n"
        f"        + '''' + {E}(det.FieldByName('DEPO_ADI').AsString) + ''','\r\n"
        f"        + IntToStr(sira) + ',0)');\r\n"
        f"    end;\r\n"
        f"    det.Next;\r\n"
        f"  end;\r\n"
        f"  det.First;\r\n"
        f"  MesajBilgi('URETIM RECETESI olusturuldu. Kod: ' + uretimKodu + Chr(13) + Chr(10) + '>> Uretim Recetesi ekranina bakin.', nil);\r\n"
        f"end;"
    )


def _genel_parcalama(handler: str, sfx: str) -> str:
    E, D = "EscQ" + sfx, "Dot" + sfx
    return _helpers(sfx) + (
        f"\r\nprocedure {handler}(Sender: TObject);\r\n"
        f"var frm: TObject; det: TDataSet; srv: TDataSet;\r\n"
        f"    servisNo, uretimKodu, prcBL, hBL, kBL: string;\r\n"
        f"    mBLST, mKOD, mADI, mBRM, mMIK: string;\r\n"
        f"begin\r\n"
        f"  frm := GetParentForm(TControl(Sender), True);\r\n"
        f"  if frm = nil then Exit;\r\n"
        f"  det := TDataSet(TComponent(frm).FindComponent('ServisHr_Ds'));\r\n"
        f"  if det = nil then begin MesajBilgi('Servis urun listesi (ServisHr_Ds) bulunamadi.', nil); Exit; end;\r\n"
        f"  srv := TDataSet(TComponent(frm).FindComponent('Servis_Ds'));\r\n"
        f"  servisNo := '';\r\n"
        f"  if (srv <> nil) and (not srv.IsEmpty) then servisNo := srv.FieldByName('SERVIS_NO').AsString;\r\n"
        f"  det.First;\r\n"
        f"  while (not det.Eof) and (det.FieldByName('STOKKODU').AsString = '') do det.Next;\r\n"
        f"  if det.Eof then begin MesajBilgi('Fiste stok urunu yok.', nil); Exit; end;\r\n"
        f"  mBLST := det.FieldByName('BLSTKODU').AsString;\r\n"
        f"  mKOD  := det.FieldByName('STOKKODU').AsString;\r\n"
        f"  mADI  := det.FieldByName('STOK_ADI').AsString;\r\n"
        f"  mBRM  := det.FieldByName('BIRIMI').AsString;\r\n"
        f"  mMIK  := det.FieldByName('MIKTARI').AsString;\r\n"
        f"  det.Next;\r\n"
        f"  while (not det.Eof) and (det.FieldByName('STOKKODU').AsString = '') do det.Next;\r\n"
        f"  if det.Eof then begin det.First; MesajBilgi('Recete icin en az 2 stok urunu gerekli (1 mamul + malzeme).', nil); Exit; end;\r\n"
        f"  if MesajYESNO('ILK stok urununu MAMUL, kalanlari MALZEME yaparak URETIM PARCALAMA recetesi olusturulsun mu?', 0, 0) <> 6 then begin det.First; Exit; end;\r\n"
        f"  prcBL := IntToStr(NewKodu(Wolvox_DB, 'BASIT_URETIM_PRC_GEN', 1));\r\n"
        f"  uretimKodu := 'SRVP' + servisNo + '-' + prcBL;\r\n"
        f"  ExecSQL(Wolvox_DB,\r\n"
        f"    'INSERT INTO BASIT_URETIM_PRC (BLKODU,RECETE_TIPI,URETIM_KODU,URETIM_ADI,HESAP,KAYIT_TARIHI,URETIM_MIKTARI,URETIM_TARIHI,KAYDEDEN) VALUES ('\r\n"
        f"    + prcBL + ',2,'\r\n"
        f"    + '''' + {E}(uretimKodu) + ''','\r\n"
        f"    + '''' + {E}(mADI) + ''','\r\n"
        f"    + '''KPB'',CURRENT_TIMESTAMP,'\r\n"
        f"    + {D}(mMIK) + ',CURRENT_TIMESTAMP,''SERVIS'')');\r\n"
        f"  hBL := IntToStr(NewKodu(Wolvox_DB, 'BASIT_URETIM_PRC_HEDEF_GEN', 1));\r\n"
        f"  ExecSQL(Wolvox_DB,\r\n"
        f"    'INSERT INTO BASIT_URETIM_PRC_HEDEF (BLKODU,BLMASKODU,BLSTKODU,STOKKODU,STOK_ADI,BIRIMI,MIKTARI,URETILEN_MIKTAR,MALIYET_YUZDESI) VALUES ('\r\n"
        f"    + hBL + ',' + prcBL + ',' + mBLST + ','\r\n"
        f"    + '''' + {E}(mKOD) + ''','\r\n"
        f"    + '''' + {E}(mADI) + ''','\r\n"
        f"    + '''' + {E}(mBRM) + ''','\r\n"
        f"    + {D}(mMIK) + ',' + {D}(mMIK) + ',100)');\r\n"
        f"  while not det.Eof do\r\n"
        f"  begin\r\n"
        f"    if det.FieldByName('STOKKODU').AsString <> '' then\r\n"
        f"    begin\r\n"
        f"      kBL := IntToStr(NewKodu(Wolvox_DB, 'BASIT_URETIM_PRC_KAYNAK_GEN', 1));\r\n"
        f"      ExecSQL(Wolvox_DB,\r\n"
        f"        'INSERT INTO BASIT_URETIM_PRC_KAYNAK (BLKODU,BLMASKODU,BLSTKODU,STOKKODU,STOK_ADI,BIRIMI,MIKTARI,GEREKLI_MIKTAR,MALIYET_TIPI) VALUES ('\r\n"
        f"        + kBL + ',' + prcBL + ',' + det.FieldByName('BLSTKODU').AsString + ','\r\n"
        f"        + '''' + {E}(det.FieldByName('STOKKODU').AsString) + ''','\r\n"
        f"        + '''' + {E}(det.FieldByName('STOK_ADI').AsString) + ''','\r\n"
        f"        + '''' + {E}(det.FieldByName('BIRIMI').AsString) + ''','\r\n"
        f"        + {D}(det.FieldByName('MIKTARI').AsString) + ','\r\n"
        f"        + {D}(det.FieldByName('MIKTARI').AsString) + ',0)');\r\n"
        f"    end;\r\n"
        f"    det.Next;\r\n"
        f"  end;\r\n"
        f"  det.First;\r\n"
        f"  MesajBilgi('URETIM PARCALAMA recetesi olusturuldu. Kod: ' + uretimKodu + Chr(13) + Chr(10) + '>> Uretim (Parcalama) ekranina bakin.', nil);\r\n"
        f"end;"
    )


# Mod tanımları: (handler, buton adı, caption, yardımcı son-eki, genel üreteci)
_MODES = {
    "uretim":    ("Btn_RecUrt_Click", "btnRecUrt", "Uretim Recetesi",   "U", _genel_uretim),
    "parcalama": ("Btn_RecPrc_Click", "btnRecPrc", "Parcalama Recetesi", "P", _genel_parcalama),
}


def generate(mode: str = "uretim", *, form_cls: str = "TK_ServisF", toolbar: str = "ToolBar1") -> dict:
    """Servis fişi → reçete butonu için {genel_script, after_script, ...} döndürür.
    mode: 'uretim' (BASIT_URETIM/HR, Üretim Reçetesi) | 'parcalama' (BASIT_URETIM_PRC, Parçalama)."""
    if mode not in _MODES:
        raise ValueError("mode 'uretim' veya 'parcalama' olmali")
    handler, btn, caption, sfx, genfn = _MODES[mode]
    return {
        "genel_script": genfn(handler, sfx),
        "after_script": _after(handler, btn, caption, toolbar),
        "mode": mode, "form_cls": form_cls, "handler": handler, "button": btn, "caption": caption,
    }


def build_package(res: dict, out_path: str, *, template_path: str, paket_adi: str,
                  lisans_b64: str = None, pcuser_b64: str = None) -> str:
    """generate() çıktısından .asspack üretir. LISANS/PCUSER kullanıcının kendi çalışan paketinden
    (extract_license) geçilir — repoya ASLA lisanslı paket commit'leme."""
    import wolvox_paket as wp
    return wp.build_asspack2(
        template_path, out_path, paket_adi=paket_adi,
        after_script=res["after_script"], genel_script=res["genel_script"],
        form_cls=res["form_cls"], event="OnActivate",
        description=f"Servis->Recete ({res['mode']})",
        lisans_b64=lisans_b64, pcuser_b64=pcuser_b64,
    )
