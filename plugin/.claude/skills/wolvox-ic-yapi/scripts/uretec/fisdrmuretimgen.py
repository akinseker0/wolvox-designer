# -*- coding: utf-8 -*-
"""
fisdrmuretimgen.py — Servis fişi "Teslim Edildi" durumu -> OTOMATİK ÜRETİM.

Servis fiş ekranında (TK_ServisF) fiş durumu listesinden (DBComboFISDRM ->
Servis_S.SERVIS_DURUMU) "Teslim Edildi" seçilince, uretimtumgen'in AYNI üretim
akışını otomatik tetikler: ilk stok = üretilen MAMUL, diğer stoklar = tüketilen
malzeme; reçete + native üretim-olay (Üretim Takip'e düşer) + STOKHR (mamul girişi
+ malzeme çıkışı, BUR_ entegrasyon). Yani "Reçeteyle Üret" butonunun otomatik hali.

Kanca (hook): DBComboFISDRM bileşeninin OnChange olayı NATIVE'de BOŞTA (werp.map'te
DBComboFISDRMChange yok). Paket OnActivate'te
SetEventMethod(DBComboFISDRM,'OnChange','OnFisDrmChange') ile kancayı takar — native
hiçbir şeyi ezmez. Faturalandırma Hr_Q.AfterOpen fix'iyle aynı güvenli desen.

SEÇİLENİ DOĞRU OKUMA (CANLI TESPİT İLE): combo OnChange anında veri-bağlı alan
(SERVIS_DURUMU) HENÜZ GÜNCELLENMEMİŞ olur (bir ÖNCEKİ değeri verir -> stale), GetPropValue
combo'da hiç çalışmıyor (Text/Value/ItemIndex = err) ve OnCloseUp ateşlenmiyor. Tek
güvenilir an: ONEXIT (combodan odak çıkışı) -> veri-bağlı kontrol alanı tam o anda yazar,
field GÜNCEL olur. Bu yüzden kanca OnChange değil **OnExit**: operatör durumu 'Teslim
Edildi' yapıp başka yere geçince (ör. Kaydet) field=teslim kodu olur ve üretim tetiklenir.

Teslim kodu KURULUMA GÖRE değişir (SERVIS_FISDURUMU, kullanıcı-tanımlı; MERT'te 4) ->
çalışma anında çözülür: TESLIM_KODU param -> CONTAINING (FB) -> LIKE (MSSQL fallback). FB+MSSQL uyumlu.

Güvenlik: (1) sadece SERVIS_DURUMU == teslim kodu ise devam; (2) fiş kaydedilmemişse
(SERVIS_NO boş) "önce kaydedin" uyarısı; (3) <2 stok satırı varsa (üretim değil) SESSİZ
geçer; (4) uretimtumgen'in kendi "emin misiniz?" onayı + mükerrer-üretim kontrolü zaten
devrede -> yanlış/çift üretim engellenir (combodan her çıkışta değil, yalnızca durum
teslim kodundayken ve daha önce üretilmemişse çalışır).

Bkz [[wolvox-servis-grid-pipeline]], [[wolvox-script-engine-gotchas]].
"""
from __future__ import annotations
import uretimtumgen

# uretimtumgen._GENEL tüm yardımcıları + Btn_RecUret_Click'i içerir. Üzerine combo
# OnExit handler'ını (OnFisDrmExit) ekliyoruz; o da Btn_RecUret_Click'i çağırır.
# OnExit'te SERVIS_DURUMU alani GUNCEL (odak cikisinda yazilir) -> dogru okunur.
_ONCHANGE = (
"procedure OnFisDrmExit(Sender: TObject);\r\n"
"var frm: TObject; srv: TDataSet; det: TDataSet; q: TDataSet; teslimKodu: string; stkSay: Integer;\r\n"
"begin\r\n"
"  try\r\n"
"    frm := GetParentForm(TControl(Sender), True);\r\n"
"    if frm = nil then Exit;\r\n"
"    srv := TDataSet(TComponent(frm).FindComponent('Servis_Ds'));\r\n"
"    if (srv = nil) or srv.IsEmpty then Exit;\r\n"
# teslim kodunu etikete gore coz (kurulumdan bagimsiz)
# Teslim kodu cozumu (FB+MSSQL saglamlastirildi):
# 1) GetParamsValue('TESLIM_KODU') -> kurulumda elle ayarlanabilir (en garantili).
# 2) FB: CONTAINING (buyuk/kucuk + aksan duyarsiz; CANLI OK olan orijinal yontem).
# 3) MSSQL: CONTAINING yok -> except'e duser, LIKE dener (MSSQL varsayilan collation case-insensitive).
# 'if ... then begin try...except end; end;' sarmasi sart (motor 'if then try'yi derlemiyor).
"    teslimKodu := GetParamsValue('TESLIM_KODU', '');\r\n"
"    if teslimKodu = '' then\r\n"
"    begin\r\n"
"      try q := QueryCreate(Wolvox_DB, 'SELECT BLKODU FROM SERVIS_FISDURUMU WHERE TANIMI CONTAINING ''Teslim Edildi'''); if (q <> nil) and (not q.IsEmpty) then teslimKodu := q.FieldByName('BLKODU').AsString; except end;\r\n"
"    end;\r\n"
"    if teslimKodu = '' then\r\n"
"    begin\r\n"
"      try q := QueryCreate(Wolvox_DB, 'SELECT BLKODU FROM SERVIS_FISDURUMU WHERE TANIMI LIKE ''%Teslim Edildi%'''); if (q <> nil) and (not q.IsEmpty) then teslimKodu := q.FieldByName('BLKODU').AsString; except end;\r\n"
"    end;\r\n"
"    if teslimKodu = '' then Exit;\r\n"
# SADECE durum teslim kodundayken devam (OnExit'te field GUNCEL)
"    if srv.FieldByName('SERVIS_DURUMU').AsString <> teslimKodu then Exit;\r\n"
# fis kaydedilmis mi?
"    if srv.FieldByName('SERVIS_NO').AsString = '' then\r\n"
"    begin MesajBilgi('Once servis fisini KAYDEDIN, sonra ''Teslim Edildi'' secin (otomatik uretim icin).', nil); Exit; end;\r\n"
# en az 2 stok satiri yoksa uretim degil -> sessiz gec (normal teslim servisini rahatsiz etme)
"    det := TDataSet(TComponent(frm).FindComponent('ServisHr_Ds'));\r\n"
"    if det = nil then Exit;\r\n"
"    stkSay := 0;\r\n"
"    det.First;\r\n"
"    while not det.Eof do begin\r\n"
"      if det.FieldByName('STOKKODU').AsString <> '' then stkSay := stkSay + 1;\r\n"
"      det.Next;\r\n"
"    end;\r\n"
"    det.First;\r\n"
"    if stkSay < 2 then Exit;\r\n"
# uretim akisi (onay + mukerrer kontrolu uretimtumgen icinde)
"    Btn_RecUret_Click(Sender);\r\n"
"  except\r\n"
"  end;\r\n"
"end;"
)

_GENEL = uretimtumgen._GENEL + "\r\n\r\n" + _ONCHANGE

# OnActivate: DBComboFISDRM.OnExit'e kancayi tak (native'de bos -> ezme yok; OnChange stale okur).
_AFTER = (
"var cmb: TObject;\r\n"
"begin\r\n"
"  cmb := TComponent(Sender).FindComponent('DBComboFISDRM');\r\n"
"  if cmb <> nil then\r\n"
"  begin\r\n"
"    try SetEventMethod(cmb, 'OnExit', 'OnFisDrmExit'); except end;\r\n"
"  end;\r\n"
)


def generate(form_cls: str = "TK_ServisF", combo: str = "DBComboFISDRM") -> dict:
    """Servis 'Teslim Edildi' -> otomatik üretim için {genel_script, after_script} döndürür.
    uretimtumgen üretim akışını combo OnChange kancasına bağlar (buton EKLEMEZ)."""
    after = _AFTER if combo == "DBComboFISDRM" else _AFTER.replace("DBComboFISDRM", combo)
    return {"genel_script": _GENEL, "after_script": after,
            "form_cls": form_cls, "handler": "OnFisDrmExit", "combo": combo}


def build_package(res: dict, out_path: str, *, template_path: str, paket_adi: str,
                  lisans_b64: str = None, pcuser_b64: str = None) -> str:
    """generate() çıktısından .asspack üretir. Varsayılan LİSANSSIZ (şablon LISANS/PCUSER boş)."""
    import wolvox_paket as wp
    return wp.build_asspack2(
        template_path, out_path, paket_adi=paket_adi,
        after_script=res["after_script"], genel_script=res["genel_script"],
        form_cls=res["form_cls"], event="OnActivate",
        description="Servis 'Teslim Edildi' durumunda otomatik uretim (ilk=mamul, digerleri=malzeme; STOKHR+takip)",
        lisans_b64=lisans_b64, pcuser_b64=pcuser_b64,
    )
