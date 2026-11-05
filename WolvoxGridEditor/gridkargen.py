# -*- coding: utf-8 -*-
"""
gridkargen.py — Servis grid'inde DÜZENLENEBİLİR "Kar %" kolonu: elle % gir → fiyatı maliyete göre hesapla.

İSTEK (kullanıcı): grid'deki Kar oranı kolonuna elle sayı yaz → maliyete (son alış) bakıp
`fiyat = maliyet*(1+%/100)` ile KPB_FIYATI'yı değiştir. Böylece satır-yüzde-fiyat butonları (satirfiyatgen)
gereksiz kalır.

ÇÖZÜLEN KÖK NEDENLER:
  A) TAMPON ALAN — "bazı sayılar çalışıyor, bazısı 0 oluyor" idi: tampon BLPAKETKODU (BIGINT paket-kodu)
     bir FK; girilen sayı geçerli bir paket koduna denk gelmezse Wolvox 0'a düşürüyordu (yalnız tesadüfen
     geçerli kodlar kalıyordu). → Tampon alanı **EKBILGI_1** (VARCHAR(30)) yaptım: tamamen serbest kullanıcı
     alanı, FK/doğrulama/native-hesap YOK, gerçek veri taşımaz → string olduğu için HER değer sağ kalır.
     Okurken StrToIntDef ile sayıya çevirir, sayı değilse (gerçek metin) DOKUNMAZ (veri kaybı yok).
  B) TETİK ZAMANI — OnColEnter yanlış satırda okuyordu. → **OnColExit**: hücreden çıkarken HÂLÂ AYNI
     SATIRDAYIZ ve değer alana commit edilmiş olur. Sadece EKBILGI_1 sayıya çevrilebiliyorsa işlem yapar.
  C) KOLON KAYBI — stok seçince grid yeniden kurulup kolonlar gidiyordu. → EnsureKarCols: kolonlar yoksa
     (ANA_STOKKODU kolonu kontrolü — bu alanın native kolonu YOK) yeniden ekler; OnActivate + her OnColExit.

NOT: ANA_STOKKODU'nun native grid kolonu yoktur → varlık kontrolü ve Maliyet çizimi için güvenli ayraç.
Kar % tam sayı olarak girilir (StrToIntDef). Maliyet bulunamazsa fiyatı DEĞİŞTİRMEZ, uyarı verir.
"""

_SQL = (
    "SELECT CAST(ROUND(COALESCE(KPB_FIYATI,0)*100,0) AS INTEGER) MLY FROM STOKHR WHERE BLSTKODU=' + blst + ' "
    "AND COALESCE(SILINDI,0)=0 AND COALESCE(KPB_GMIK,0)>0 AND BLKODU=(SELECT MAX(BLKODU) FROM STOKHR "
    "WHERE BLSTKODU=' + blst + ' AND COALESCE(SILINDI,0)=0 AND COALESCE(KPB_GMIK,0)>0)"
)

# Kalan (mevcut) stok = net STOKHR giris - cikis. DOUBLE doner -> int bolme sorunu YOK. MSSQL uyumlu.
_SQLKALAN = (
    "SELECT COALESCE(SUM(KPB_GMIK),0) - COALESCE(SUM(KPB_CMIK),0) MK FROM STOKHR "
    "WHERE BLSTKODU=' + blst + ' AND COALESCE(SILINDI,0)=0"
)

_GENEL = (
# ---- EnsureKarCols: kolonlar yoksa (yeniden) ekle + etiketleri bir kez olustur ------------------
"procedure EnsureKarCols(frm: TObject);\r\n"
"var grid: TObject; col: TObject; fcol: TObject; la: TObject; gb: TObject; lbl: TObject;\r\n"
"begin\r\n"
"  if frm = nil then Exit;\r\n"
"  grid := TComponent(frm).FindComponent('DBGridHR');\r\n"
"  if grid = nil then Exit;\r\n"
# Varlik ayraci: ANA_STOKKODU'nun NATIVE kolonu YOK -> bu FieldName'li kolon varsa bizim ekledigimizdir.
# Yoksa grid reload olmus demektir, iki kolonu da yeniden ekle.
"  if GriddeAlanBulCol(TDBGrid(grid), 'ANA_STOKKODU') = nil then\r\n"
"  begin\r\n"
"    col := GridColumnAdd(grid, 'ANA_STOKKODU', 'Maliyet', 90);\r\n"
"    fcol := GriddeAlanBulCol(TDBGrid(grid), 'KPB_FIYATI');\r\n"
"    if (col <> nil) and (fcol <> nil) then TColumn(col).Index := TColumn(fcol).Index;\r\n"
# Kar giris alani: EKBILGI_4 (kullanilmayan). Ayni FieldName'li NATIVE 'Ek Bilgi 4' kolonu kar degerini
# kopyalamasin diye once onu GIZLE. KARARLI KONUM: Index verme -> kolon EN SONA eklenir.
# NOT: duzenlenebilir kolonu native giris kolonlarinin ARASINA (fiyat oncesi) koyunca Wolvox stok-giris
# akisi bozuluyor ("stok gelmiyor"). O yuzden kar kolonu en sonda kaliyor.
"    fcol := GriddeAlanBulCol(TDBGrid(grid), 'EKBILGI_4');\r\n"
"    if fcol <> nil then SetPropValue(fcol, 'Visible', False);\r\n"
"    col := GridColumnAdd(grid, 'EKBILGI_4', 'Kar % Gir', 80);\r\n"
"    if col <> nil then SetPropValue(col, 'ReadOnly', False);\r\n"
# Kalan Miktar (mevcut stok) kolonu: 'Miktari' (MIKTARI_2) kolonunun HEMEN YANINA (sona degil).
# Native-kolonsuz BLPAKETKODU alanina bagli SALT-GORUNTU (yazilmaz) -> KarCiz cizer + arka plani temizler.
"    col := GridColumnAdd(grid, 'BLPAKETKODU', 'Kalan Mik.', 75);\r\n"
"    fcol := GriddeAlanBulCol(TDBGrid(grid), 'MIKTARI_2');\r\n"
"    if (col <> nil) and (fcol <> nil) then TColumn(col).Index := TColumn(fcol).Index + 1;\r\n"
# NOT: Ek Bilgi 1/2 yeniden siralama kaldirildi -> native kolonlari script'le tasimak stok-giris akisini
# bozma riski tasiyor. Kolon sirasini kullanici grid'in kendi 'gorunumu kaydet'iyle ayarlamali.
"  end;\r\n"
# Etiketler form uzerinde yasar, grid reload'dan etkilenmez -> bir kez olustur.
"  if TComponent(frm).FindComponent('lblMlyAcc') = nil then\r\n"
"  begin\r\n"
"    la := TLabel.Create(TComponent(frm));\r\n"
"    TControl(la).Parent := TWinControl(frm);\r\n"
"    TControl(la).Left := -3000;\r\n"
"    TLabel(la).Caption := '0';\r\n"
"    TComponent(la).Name := 'lblMlyAcc';\r\n"
"    gb := TComponent(frm).FindComponent('GroupBox1');\r\n"
"    if gb <> nil then\r\n"
"    begin\r\n"
"      lbl := TLabel.Create(TComponent(frm));\r\n"
"      TControl(lbl).Parent := TWinControl(gb);\r\n"
"      TControl(lbl).Left := 8; TControl(lbl).Top := 42;\r\n"
"      TLabel(lbl).Caption := 'Maliyet: -';\r\n"
"      TLabel(lbl).Font.Color := 8388608;\r\n"
"      TComponent(lbl).Name := 'lblGridTopMly';\r\n"
"    end;\r\n"
"  end;\r\n"
"end;\r\n\r\n"
# ---- KarCiz: Maliyet (ANA_STOKKODU kolonu) + Kar% (EKBILGI_1 kolonu) GORUNTU cizimi ---------------
"procedure KarCiz(Sender: TObject; const Rect: TRect; DataCol: Integer; Column: TColumn; State: TGridDrawState);\r\n"
"var frm: TObject; ds: TDataSet; q: TDataSet; blst: String; s: String; unitc: Integer; fiyat: Extended; maliyet: Extended; mik: Extended; x: Integer;\r\n"
"    rowc: Integer; acc: Integer; la: TObject; lt: TObject;\r\n"
"begin\r\n"
"  if (Column.FieldName <> 'ANA_STOKKODU') and (Column.FieldName <> 'EKBILGI_4') and (Column.FieldName <> 'BLPAKETKODU') then Exit;\r\n"
"  frm := GetParentForm(TControl(Sender), True);\r\n"
"  if frm = nil then Exit;\r\n"
"  ds := TDataSet(TComponent(frm).FindComponent('ServisHr_Ds'));\r\n"
"  if ds = nil then Exit;\r\n"
"  blst := ds.FieldByName('BLSTKODU').AsString;\r\n"
"  if blst = '' then Exit;\r\n"
"  if Column.FieldName = 'BLPAKETKODU' then\r\n"
"  begin\r\n"
# KALAN MIKTAR: net stok (giris - cikis). BLPAKETKODU alaninin altindaki '0' goruntusunu
# arka plani temizleyerek gizle (grid, handler oncesi Brush'i dogru cell rengine ayarlar).
"    TDBGrid(Sender).Canvas.FillRect(Rect);\r\n"
"    q := QueryCreate(Wolvox_DB, '" + _SQLKALAN + "');\r\n"
"    mik := 0; if (q <> nil) and (not q.IsEmpty) then mik := q.FieldByName('MK').AsFloat;\r\n"
"    s := FormatFloat('0.##', mik);\r\n"
"  end\r\n"
"  else\r\n"
"  begin\r\n"
"    mik := ds.FieldByName('MIKTARI').AsFloat;\r\n"
"    fiyat := ds.FieldByName('KPB_FIYATI').AsFloat;\r\n"
"    q := QueryCreate(Wolvox_DB, '" + _SQL + "');\r\n"
"    unitc := 0; if (q <> nil) and (not q.IsEmpty) then unitc := q.FieldByName('MLY').AsInteger;\r\n"
"    maliyet := unitc / 100.0;\r\n"
"    if Column.FieldName = 'ANA_STOKKODU' then\r\n"
"    begin\r\n"
# Sadece SATIR-BAZLI maliyet ciz (toplam ARTIK paint'te biriktirilmiyor -> MaliyetTopla hesaplar).
"      rowc := Round(unitc * mik);\r\n"
"      s := FormatFloat('0.00', rowc / 100.0);\r\n"
"    end\r\n"
"    else\r\n"
"    begin\r\n"
"      if maliyet <= 0 then begin if fiyat > 0 then s := '%100' else s := '-'; end\r\n"
"      else s := FormatFloat('0.0', (fiyat - maliyet) / maliyet * 100) + '%';\r\n"
"    end;\r\n"
"  end;\r\n"
"  x := Rect.Right - TDBGrid(Sender).Canvas.TextWidth(s) - 4;\r\n"
"  if x < Rect.Left + 2 then x := Rect.Left + 2;\r\n"
"  TDBGrid(Sender).Canvas.TextOut(x, Rect.Top + 2, s);\r\n"
"end;\r\n\r\n"
# ---- MaliyetTopla: DOGRU toplam -> tum satirlari BIR KEZ dolas, maliyet*miktar topla (paint DISI) --------
# Paint-accumulator buglıydı (her repaint'te tekrar ekliyordu). Bu, OnColExit'te (stok gelmis satirda)
# DisableControls ile dataset'i dolasip gercek toplami hesaplar; pozisyonu RecNo ile geri yukler.
"procedure MaliyetTopla(frm: TObject);\r\n"
"var ds: TDataSet; q: TDataSet; lt: TObject; blst: String; rno: Integer; total: Extended; unitc: Integer; mik: Extended;\r\n"
"begin\r\n"
"  if frm = nil then Exit;\r\n"
"  ds := TDataSet(TComponent(frm).FindComponent('ServisHr_Ds'));\r\n"
"  if (ds = nil) or ds.IsEmpty then Exit;\r\n"
"  lt := TComponent(frm).FindComponent('lblGridTopMly');\r\n"
"  if lt = nil then Exit;\r\n"
"  rno := ds.RecNo;\r\n"
"  ds.DisableControls;\r\n"
"  total := 0;\r\n"
"  ds.First;\r\n"
"  while not ds.Eof do\r\n"
"  begin\r\n"
"    blst := ds.FieldByName('BLSTKODU').AsString;\r\n"
"    mik := ds.FieldByName('MIKTARI').AsFloat;\r\n"
"    if blst <> '' then\r\n"
"    begin\r\n"
"      q := QueryCreate(Wolvox_DB, '" + _SQL + "');\r\n"
"      unitc := 0; if (q <> nil) and (not q.IsEmpty) then unitc := q.FieldByName('MLY').AsInteger;\r\n"
"      total := total + (unitc / 100.0) * mik;\r\n"
"    end;\r\n"
"    ds.Next;\r\n"
"  end;\r\n"
"  if rno >= 1 then ds.RecNo := rno;\r\n"
"  ds.EnableControls;\r\n"
"  TLabel(lt).Caption := 'Maliyet: ' + FormatFloat('0.00', total);\r\n"
"end;\r\n\r\n"
# ---- KarGir: OnColExit -> kolonlari garantile + girilen kari (EKBILGI_4) fiyata cevir + toplam -----------
"procedure KarGir(Sender: TObject);\r\n"
"var frm: TObject; ds: TDataSet; q: TDataSet; blst: String; karS: String; kar: Extended; unitc: Integer; maliyet: Extended;\r\n"
"begin\r\n"
"  frm := GetParentForm(TControl(Sender), True);\r\n"
"  if frm = nil then Exit;\r\n"
"  ds := TDataSet(TComponent(frm).FindComponent('ServisHr_Ds'));\r\n"
"  if (ds = nil) or ds.IsEmpty then Exit;\r\n"
# BUG FIX: stok henuz gelmemis (BLSTKODU bos) yeni satirda HICBIR SEY yapma (EnsureKarCols dahil!) ->
# kolon yeniden-duzenleme stok getirme akisina karismasin. EnsureKarCols'u guard'dan SONRA cagir.
"  if ds.FieldByName('BLSTKODU').AsString = '' then Exit;\r\n"
"  EnsureKarCols(frm);\r\n"  # sadece stok gelmis satirda: grid reload sonrasi kolonlari geri getir
# OnColExit: cikista AYNI SATIRDA + commit sonrasi. EKBILGI_4 (kullanilmayan) serbest string -> deger sagda.
# kar Extended -> 'kar / 100.0' ONDALIK bolme olur (motor int/int'i TAM SAYI boler: 50/100=0 idi -> 50 calismiyordu).
"  karS := Trim(ds.FieldByName('EKBILGI_4').AsString);\r\n"
"  kar := StrToIntDef(karS, 0);\r\n"
"  if kar <> 0 then\r\n"
"  begin\r\n"
# --- KAR GIRIS YOLU: fiyat = maliyet*(1+%/100) ---
"    blst := ds.FieldByName('BLSTKODU').AsString;\r\n"
"    unitc := 0;\r\n"
"    if blst <> '' then\r\n"
"    begin\r\n"
"      q := QueryCreate(Wolvox_DB, '" + _SQL + "');\r\n"
"      if (q <> nil) and (not q.IsEmpty) then unitc := q.FieldByName('MLY').AsInteger;\r\n"
"    end;\r\n"
"    maliyet := unitc / 100.0;\r\n"
"    ds.Edit;\r\n"
"    if (blst <> '') and (maliyet > 0) then\r\n"
"      ds.FieldByName('KPB_FIYATI').AsFloat := maliyet * (1 + kar / 100.0)\r\n"
"    else\r\n"
"      MesajBilgi('Maliyet bulunamadi (son alis yok) - kar ile fiyat hesaplanamadi.', nil);\r\n"
"    ds.FieldByName('EKBILGI_4').AsString := '';\r\n"  # tampon alani temizle
"    ds.Post;\r\n"  # kar yolu: Post genel toplami gunceller (CANLI dogrulandi)
"  end\r\n"
"  else\r\n"
"  begin\r\n"
# --- MANUEL DEGISIKLIK YOLU: elle fiyat degisiminde toplam guncellensin diye Post. ANCAK sadece FIYAT
#     hucresinden cikarken (stok ekleme baska kolonlardan cikar -> araya girip stok getirmeyi bozmasin).
"    if ds.Modified and (TDBGrid(Sender).SelectedField <> nil)\r\n"
"       and (TDBGrid(Sender).SelectedField.FieldName = 'KPB_FIYATI') then ds.Post;\r\n"
"  end;\r\n"
# NOT: MaliyetTopla'yi BURADA (OnColExit) cagirmiyoruz -> dataset dolasimi stok-ekleme oncesi imleci
# oynatip akisi boziyordu. Toplam OnCellClick'te (MaliyetClick) hesaplanir; toolbar'dan stok ekleme
# grid-tiklamasi degildir -> ekleme aninda hic tetiklenmez.
"end;\r\n\r\n"
# ---- MaliyetClick: OnCellClick -> toplami guvenli anda (grid tiklamasi) hesapla -------------------------
"procedure MaliyetClick(Column: TColumn);\r\n"
"var ds: TDataSet; frm: TObject;\r\n"
"begin\r\n"
"  if Column = nil then Exit;\r\n"
"  if Column.Field = nil then Exit;\r\n"
"  ds := TField(Column.Field).DataSet;\r\n"
"  if ds = nil then Exit;\r\n"
"  frm := TComponent(ds).Owner;\r\n"
"  MaliyetTopla(frm);\r\n"
"end;"
)


def _after(grid="DBGridHR"):
    return (
        "var g: TObject;\r\n"
        "begin\r\n"
        "  EnsureKarCols(Sender);\r\n"
        "  g := TComponent(Sender).FindComponent('%s');\r\n" % grid +
        "  if g = nil then Exit;\r\n"
        "  SetEventMethod(g, 'OnDrawColumnCell', 'KarCiz');\r\n"
        "  SetEventMethod(g, 'OnColExit', 'KarGir');\r\n"  # kar icin TEK dogru an: cikista, ayni satirda, commit sonrasi
        "  SetEventMethod(g, 'OnCellClick', 'MaliyetClick');\r\n"  # toplam: guvenli anda (tiklamada), stok-eklemeyi bozmaz
    )


def generate(form_cls="TK_ServisF", grid="DBGridHR"):
    """Servis grid'ine Maliyet (display) + DÜZENLENEBİLİR Kar % kolonu; girilen %'den fiyatı hesaplar.
    Tampon alan EKBILGI_1 (serbest string, doğrulamasız), tetik OnColExit, kolonlar her reload'da geri gelir."""
    return {"genel_script": _GENEL, "after_script": _after(grid), "form_cls": form_cls, "grid": grid}


def build_package(res, out_path, *, template_path, paket_adi, lisans_b64=None, pcuser_b64=None):
    import wolvox_paket as wp
    return wp.build_asspack2(
        template_path, out_path, paket_adi=paket_adi,
        after_script=res["after_script"], genel_script=res["genel_script"],
        form_cls=res["form_cls"], event="OnActivate",
        description="Servis grid editable Kar% -> fiyat hesapla (EKBILGI_1/OnColExit)",
        lisans_b64=lisans_b64, pcuser_b64=pcuser_b64,
    )
