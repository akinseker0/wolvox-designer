# -*- coding: utf-8 -*-
"""
doviz_fiyat_ozelraporgen.py — DOVIZ FIYAT RAPORU, gercek Wolvox OZEL RAPORU olarak (.asspack).

Paket ice aktarilinca rapor "Ozel Raporlar" listesinde cikar ve Wolvox'un KENDI rapor penceresinde acilir
(TF_SqlRaporFormPSF: solda Filtreleme sekmesi + Filtrele/Temizle, sagda Sonuc Listesi, ustte Yazdir/Kapat).

=== DAYANAK (werp.exe statik inceleme, 2026-12-15) ===
- "Rapor Turu" penceresi: SQL Query -> klasik rapor; Script Filtre -> TF_SqlRaporFormPSF; Saf Script -> TSafScript
  (TAsSqlFiltreForm.RaporEkle / PSTypeToClass).
- Script Filtre raporu SCRIPT tablosunda bir PAKET kaydidir (YeniPaketScriptEkle): ScriptType=stCustomReport,
  CompBaseName='TF_SqlRaporFormPSF', Description=<rapor adi>, State=True. Menuye AddSqlRaporScript ekler.
  Bu yuzden ayni kayit .asspack ile de tasinabilir; musteride elle yapistirma gerekmez.
- Formun adli bilesenleri (TabSheetFiltreleme, TabSheetSonucListesi, FiltreleA, TemizleA ...) script'e degisken
  olarak verilir (ScripLoadFormComponent). Script, form olusurken calisir (FormCreate -> ExecuteScript).
- Baslangic: CompName='Script', EventName='OnStart', BeforeScript (satisa_izin_verme_native ile ayni duzen).
  TPSPaket.Compile govdenin sonuna 'End;' ekler -> BeforeScript'te kapanis 'end' YAZILMAZ.
- CLASSLIST bos ise motor TUM siniflari kaydeder (SIClassRegisterAll) -> CLASSLIST konmadi.
- Grid: Add_ASRXDBGrid(DataSource, Parent, Alanlar, Basliklar, Genislikler) raporun kendi fonksiyonu.

=== KURALLAR (2026-12-17) ===
- Liste: son N gunde SATILAN (satis faturasi 1,3 + satis irsaliyesi 1,4) her aktif stok, stok basina tek satir. Satis dovizi yoksa KPB_FIYATI / satis gunu kuru
  (once FATURA_KUR, sonra satis gununden en fazla 7 gun onceki DOVIZ_HAREKET kuru). Yeni doviz yalniz yukselir;
  yeni TL = yeni doviz x guncel kur.
- Guncel kur (surum 8): DOVIZ_HAREKET'teki en son kur (werp'in belge kuru gibi: alis ve satis > 0, en yeni TARIHI);
  DOVIZ kartindaki kur daha yeni tarihliyse o. Musteride otomatik kur indirme DOVIZ_HAREKET'e yaziyor, DOVIZ karti
  2024'te kalmisti (v7 bu yuzden eski kurla guncelledi). Kur 3 gunden eskiyse guncelleme YAPILMAZ.
- Surum 9: ileri tarihli kur (musteride DOVIZ_HAREKET'e 11.03.3024 girilmis; werp karti ORDER BY TARIHI DESC ile
  hep o satirdan gunceller, kart bu yuzden 32,55'te kaliyor) ne kartta ne gecmiste sayilmaz.
- Surum 10: kartta doviz satiri VAR ama fiyati 0/bos ise (musteride 10 urun, $ Satis Fiyati 1 = 0) o satir da
  doldurulur: yeni doviz = en yuksek satisin o dovizdeki karsiligi. Kartta hic doviz satiri yoksa kural ayni (yalniz TL).
- Surum 11: kart DOVIZLI isaretli (STOK.DOVIZ_KULLAN=1, DOVIZ_BIRIMI DOVIZ tablosunda) ama o fiyat no'da doviz satiri
  HIC yoksa, kartin dovizinde doviz satis fiyati satiri ACILIR (deger = en yuksek satis). Musteride bu urunler siteye
  bos fiyatla gidiyordu (Web Entegrasyon dovizli stokta doviz fiyatini gonderiyor olmali; dogrulanmadi).
  Dovizli isaretli olmayan kartta kural ayni: doviz satiri acilmaz, yalniz TL.
- Doviz kodu her tabloda SIMGEDIR ('$'): werp H.DOVIZ_BIRIMI=D.DOVIZ_SIMGESI diye eslestirir.
- KDV_DURUMU 1=Dahil, 0/NULL=Haric; hesabi SATIRIN (FATURAHR) degeri belirler (DmGenelU.GenelFaturaHareketIslemleri).
- Siteye gonderim bu raporun isi degil; Web Entegrasyon STOK_FIYAT'i kendi okur.

- Kartta doviz fiyati yoksa (surum 7): taban en yuksek satisin DOLAR karsiligi (DOVIZ simgesi '$' ya da 'USD');
  yalniz TL fiyati yukselir, doviz satiri ACILMAZ. Donemde satilmamis urun degismez.

Yazma: yalniz buton + MesajYESNO onayi ile, urun basina tek UPDATE STOK_FIYAT (doviz + TL birlikte ya da biri);
kartta TL satis fiyati satiri yoksa INSERT ile eklenir (NewKodu + STOK_FIYAT_GEN). DELETE yok. KORUMA=0, lisanssiz.
DURUM: ilk surum Wolvox'ta ACILDI (2026-12-15). Bu surum (2) yapisal + Firebird kopyasinda SQL testinden gecti;
  Wolvox'ta henuz DENENMEDI.
"""
import os, sys, re
WG = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, WG)
import wolvox_paket as wp
import doviz_fiyat_rapor_gridgen as G   # TPF0 encoder yardimcilari

RAPOR_ADI = "Döviz Fiyat Raporu"
FORM = "TF_SqlRaporFormPSF"
# Wolvox ice aktarirken ayni PAKET_KODU'nu arar, SURUMU'nu karsilastirir ve onayla eskisini silip yenisini yazar
# (TF_ScriptF.PaketYukle). Kod DEGISMEMELI, yoksa musteride ikinci rapor olusur. Her teslimde SURUMU artir
# (SIRKET.FDB SCRIPT.SURUMU SMALLINT; 10 ve ustu sayi olarak saklanir).
PAKET_KODU = "{FDC8FBC9-3BDE-4BBE-B134-85E339915F36}"
SURUMU = "11"

GENEL = r"""
var
  gEGun: TsEdit;
  gCbDoviz: TsComboBox;
  gCbFiyat: TsComboBox;
  gCbGoster: TsComboBox;
  gLblDurum: TsLabel;
  gLblKur: TsLabel;
  gBtnHepsi: TButton;
  gBtnHicbiri: TButton;
  gBtnGonder: TButton;
  gQ: TAsAdQuery;
  gDS: TDataSource;
  gGrid: TASRXDBGrid;
  gSecili: TStringList;
  gFNmap: TStringList;
  gSortField: string;
  gSortDesc: Boolean;
  gKdvDahil: Integer;
  gListeFN: string;
  gUsd: string;
  gKurMetin: string;

function SqlNum(v: Double): string;
var s, r: string; i: Integer; c: Char;
begin
  s := FloatToStr(v); r := '';
  { üslü yazım (1E-5) sayıya çevrilmez; satır hata sayılır, yanlış fiyat yazılmaz }
  if Pos('E', s) > 0 then begin Result := 'GECERSIZ'; Exit; end;
  for i := 1 to Length(s) do
  begin
    c := s[i];
    if (c = ',') then r := r + '.'
    else if (c = '.') or ((c >= '0') and (c <= '9')) or (c = '-') then r := r + c;
  end;
  if (r = '') or (r = '.') or (r = '-') then r := '0';
  Result := r;
end;

function MkLbl(par: TWinControl; cap: string; x, y: Integer): TsLabel;
begin
  Result := TsLabel.Create(par);
  Result.Parent := par; Result.Left := x; Result.Top := y; Result.Caption := cap;
end;

function MkCmb(par: TWinControl; x, y, w: Integer): TsComboBox;
begin
  Result := TsComboBox.Create(par);
  Result.Parent := par; Result.Left := x; Result.Top := y; Result.Width := w;
  Result.Style := csDropDownList;
end;

function MkBtn(par: TWinControl; cap: string; x, y, w, h: Integer): TButton;
begin
  Result := TButton.Create(par);
  Result.Parent := par; Result.Left := x; Result.Top := y; Result.Width := w; Result.Height := h;
  Result.Caption := cap;
end;

procedure DoldurDoviz;
var g: TDataSet;
begin
  gCbDoviz.Items.Clear;
  gCbDoviz.Items.Add('(Tümü)');
  g := QueryCreate(Wolvox_DB, 'SELECT DISTINCT HESAP FROM STOK_FIYAT WHERE ALIS_SATIS=2 AND KPB_MI<>1 AND HESAP IS NOT NULL AND HESAP<>'''' ORDER BY HESAP');
  if g <> nil then
  begin
    g.First;
    while not g.Eof do
    begin
      gCbDoviz.Items.Add(g.FieldByName('HESAP').AsString);
      g.Next;
    end;
  end;
  gCbDoviz.ItemIndex := 0;
end;

procedure DoldurFiyatNo;
var g: TDataSet; no, ad, metin, uad: string; secIdx, i: Integer; bulundu: Boolean;
begin
  gCbFiyat.Items.Clear; gFNmap.Clear; bulundu := False; secIdx := 0;
  g := QueryCreate(Wolvox_DB, 'SELECT FIYAT_NO, TANIMI FROM STOK_FIYAT_TANIM WHERE ALIS_SATIS=2 ORDER BY FIYAT_NO');
  if g <> nil then
  begin
    g.First;
    while not g.Eof do
    begin
      no := g.FieldByName('FIYAT_NO').AsString;
      ad := Trim(g.FieldByName('TANIMI').AsString);
      if ad = '' then ad := 'Satış Fiyatı';
      metin := no + ' - ' + ad;
      gCbFiyat.Items.Add(metin);
      gFNmap.Values[metin] := no;
      uad := UpperCase(ad);
      if (not bulundu) and ((Pos('ETIC', uad) > 0) or (Pos('WEB', uad) > 0) or (Pos('INTERNET', uad) > 0) or (Pos('ONLINE', uad) > 0)) then
      begin
        secIdx := gCbFiyat.Items.Count - 1; bulundu := True;
      end;
      g.Next;
    end;
  end;
  if gCbFiyat.Items.Count = 0 then
    for i := 1 to 4 do
    begin
      metin := IntToStr(i) + ' - Satış Fiyatı';
      gCbFiyat.Items.Add(metin);
      gFNmap.Values[metin] := IntToStr(i);
    end;
  gCbFiyat.ItemIndex := secIdx;
end;

{ Döviz fiyatı olmayan ürünler dolar kuruyla hesaplanır. Dolar, döviz tanımlarında '$' ya da 'USD' simgeli kayıttır. }
procedure UsdBul;
var g: TDataSet;
begin
  gUsd := '$';
  g := QueryCreate(Wolvox_DB, 'SELECT DOVIZ_SIMGESI FROM DOVIZ WHERE DOVIZ_SIMGESI IN (''$'', ''USD'') ORDER BY DOVIZ_SIMGESI');
  if g <> nil then
  begin
    if not g.Eof then gUsd := g.FieldByName('DOVIZ_SIMGESI').AsString;
  end;
end;

{ Satış gününe kadarki en son kur. geri: kaç gün geriye bakılır (0 = sınırsız). Dar aralık yalnız hız içindir. }
function KurSql(geri: Integer): string;
var alt: string;
begin
  alt := '';
  if geri > 0 then alt := ' AND H2.TARIHI >= DATEADD(DAY, -' + IntToStr(geri) + ', A.GUN)';
  Result := '(SELECT MAX(H1.SATIS_FIYATI) FROM DOVIZ_HAREKET H1 WHERE H1.DOVIZ_BIRIMI = A.DC AND H1.SATIS_FIYATI > 0 ' +
    'AND H1.TARIHI = (SELECT MAX(H2.TARIHI) FROM DOVIZ_HAREKET H2 WHERE H2.DOVIZ_BIRIMI = A.DC AND H2.SATIS_FIYATI > 0 ' +
    'AND H2.TARIHI < DATEADD(DAY, 1, A.GUN)' + alt + '))';
end;

{ Son N günün satış satırları: satış faturaları (1,3) ve satış irsaliyeleri (1,4).
  İrsaliye satırlarında HRK ve FTK eksi işaretlidir; kaynak böyle ayrılır, BLKODU'lar çakışmaz.
  Faturalanan irsaliye iki kez gelir ama en yüksek fiyat alındığı için sonuç değişmez.
  DC = ürünün ana dövizi (simge; kartta döviz fiyatı yoksa dolar), DBLK = karttaki döviz fiyatı satırı. }
function SatirTekSql(fn: Integer; esik, yarin, bas, hr, bag, durum, isaret: string): string;
var kart, dc: string;
begin
  { ürünün dövizi: karttaki döviz fiyatı satırı; yoksa kart dövizli işaretliyse kartın dövizi; yoksa dolar }
  dc := 'COALESCE(D.HESAP, CASE WHEN S.DOVIZ_KULLAN = 1 AND EXISTS (SELECT ZZ.DOVIZ_SIMGESI FROM DOVIZ ZZ WHERE ZZ.DOVIZ_SIMGESI = S.DOVIZ_BIRIMI) ' +
    'THEN S.DOVIZ_BIRIMI END, ' + QuotedStr(gUsd) + ')';
  kart := 'WHERE X.BLSTKODU = S.BLKODU AND X.ALIS_SATIS = 2 AND X.KPB_MI <> 1 AND X.FIYAT_NO = ' + IntToStr(fn) + ' AND X.HESAP <> ''''';
  Result := 'SELECT ' + isaret + 'FH.BLKODU HRK, S.BLKODU BLS, ' + isaret + 'F.BLKODU FTK, CAST(F.TARIHI AS DATE) GUN, D.BLKODU DBLK, ' +
    dc + ' DC, COALESCE(Z.DOVIZ_SIMGESI, ''-'') KDC, FH.DOVIZ_BIRIMI HD, COALESCE(FH.KPB_FIYATI, 0) KPB, COALESCE(FH.DVZ_FIYATI, 0) DVZ, ' +
    'COALESCE(FH.KDV_DURUMU, F.KDV_DURUMU, 0) KDVD, COALESCE(FH.KDV_ORANI, 0) KDVO ' +
    'FROM ' + bas + ' F JOIN ' + hr + ' FH ON FH.' + bag + ' = F.BLKODU JOIN STOK S ON S.BLKODU = FH.BLSTKODU ' +
    'LEFT JOIN STOK_FIYAT D ON D.BLSTKODU = S.BLKODU AND D.ALIS_SATIS = 2 AND D.KPB_MI <> 1 AND D.FIYAT_NO = ' + IntToStr(fn) + ' AND D.HESAP <> '''' ' +
    'LEFT JOIN DOVIZ Z ON Z.DOVIZ_SIMGESI = ' + dc + ' ' +
    'WHERE ' + durum + ' AND COALESCE(F.SILINDI,0) = 0 AND COALESCE(F.IPTAL,0) = 0 ' +
    'AND F.TARIHI >= ' + esik + ' AND F.TARIHI < ' + yarin + ' AND S.AKTIF = 1 ' +
    'AND (D.BLKODU IS NULL OR D.BLKODU = COALESCE((SELECT MIN(X.BLKODU + 0) FROM STOK_FIYAT X ' + kart + ' AND X.HESAP = S.DOVIZ_BIRIMI), ' +
    '(SELECT MIN(X.BLKODU + 0) FROM STOK_FIYAT X ' + kart + ')))';
end;

function SatirSql(fn: Integer; esik, yarin: string): string;
begin
  Result := SatirTekSql(fn, esik, yarin, 'FATURA', 'FATURAHR', 'BLFTKODU', 'F.FATURA_DURUMU IN (1,3)', '') +
    ' UNION ALL ' +
    SatirTekSql(fn, esik, yarin, 'IRSALIYE', 'IRSALIYEHR', 'BLIRKODU', 'F.IRSALIYE_DURUMU IN (1,4)', '-');
end;

{ Satış günü + döviz başına en son kur. Satır satır aramak, kur girişi seyrekse dakikalar sürüyordu.
  Günler fatura ve irsaliye tarihlerinden gelir; yalnız irsaliye kesilen gün de kur alır. }
function GunKurSql(esik, yarin: string): string;
begin
  Result := 'SELECT V.GUN, V.DC, MAX(V.HKUR) HKUR FROM (SELECT A.GUN, A.DC, CASE WHEN A.DC <> ''-'' THEN ' + KurSql(7) + ' END HKUR ' +
    'FROM (SELECT G.GUN, H.DC FROM (SELECT CAST(F.TARIHI AS DATE) GUN FROM FATURA F WHERE F.TARIHI >= ' + esik + ' AND F.TARIHI < ' + yarin +
    ' UNION SELECT CAST(I.TARIHI AS DATE) GUN FROM IRSALIYE I WHERE I.TARIHI >= ' + esik + ' AND I.TARIHI < ' + yarin + ') G ' +
    'CROSS JOIN (SELECT DV.DOVIZ_SIMGESI DC FROM DOVIZ DV UNION SELECT COALESCE(MIN(''-''), ''-'') DC FROM DOVIZ DV) H) A) V GROUP BY V.GUN, V.DC';
end;

{ Satır başına satış günü kuru: önce faturanın kendi kuru, yoksa o güne kadarki son kur.
  GROUP BY satırı bir kez hesaplatır; kur üst katlarda tekrar aranmaz. }
function KurluSql(satir, gunkur: string): string;
begin
  Result := 'SELECT B.HRK, MAX(B.BLS) BLS, MAX(B.DBLK) DBLK, MAX(B.DC) DC, MAX(B.GUN) GUN, MAX(B.KPB) KPB, MAX(B.DVZ) DVZ, ' +
    'MAX(B.KDVD) KDVD, MAX(B.KDVO) KDVO, MAX(B.YOL) YOL, MAX(B.KUR) KUR FROM (' +
    'SELECT A.HRK, A.BLS, A.DBLK, A.DC, A.GUN, A.KPB, A.DVZ, A.KDVD, A.KDVO, ' +
    'CASE WHEN A.KPB <= 0 THEN 0 WHEN A.DVZ > 0 AND A.HD = A.DC THEN 1 WHEN A.DVZ > 0 AND A.HD <> A.DC THEN 3 ELSE 2 END YOL, ' +
    'COALESCE(CASE WHEN A.FTK > 0 THEN (SELECT MAX(K.DOVIZ_SATIS) FROM FATURA_KUR K WHERE K.BLFTKODU = A.FTK AND K.DOVIZ_BIRIMI = A.DC AND K.DOVIZ_SATIS > 0) ' +
    'ELSE (SELECT MAX(K.DOVIZ_SATIS) FROM IRSALIYE_KUR K WHERE K.BLIRKODU = 0 - A.FTK AND K.DOVIZ_BIRIMI = A.DC AND K.DOVIZ_SATIS > 0) END, DK.HKUR) KUR ' +
    'FROM (' + satir + ') A JOIN (' + gunkur + ') DK ON DK.GUN = A.GUN AND DK.DC = A.KDC) B GROUP BY B.HRK';
end;

{ Ürün başına en yüksek satış. Fiyat, gün ve cins tek sayıda taşınır ki en yüksek fiyatın günü de gelsin:
  fiyat x 10000 (4 hane) | esik'ten beri gün (4 hane) | cins (1 hane: 1 döviz, 2 TL, 3 başka döviz). }
function EnYuksekSql(kurlu, esik: string): string;
var kdv: string;
begin
  if gKdvDahil = 1 then kdv := 'CASE WHEN C.KDVD = 1 THEN 1.0 ELSE 1.0 + C.KDVO / 100.0 END'
  else kdv := 'CASE WHEN C.KDVD = 1 THEN 1.0 / (1.0 + C.KDVO / 100.0) ELSE 1.0 END';
  Result := 'SELECT E.BLS, E.DBLK, E.DC, ' +
    'MAX(CASE WHEN E.FIY < 100000000 THEN CAST(ROUND(E.FIY * 10000, 0) AS BIGINT) * 100000 + DATEDIFF(DAY, ' + esik + ', E.GUN) * 10 + E.YOL ELSE NULL END) EK, ' +
    'SUM(CASE WHEN E.FIY < 100000000 THEN 0 WHEN E.YOL = 0 AND E.DVZ <= 0 THEN 0 ELSE 1 END) KURYOK FROM (' +
    'SELECT C.BLS, C.DBLK, C.DC, C.GUN, C.DVZ, C.YOL, ' +
    'CASE WHEN C.YOL = 1 THEN C.DVZ WHEN C.YOL > 0 AND C.KUR > 0 THEN C.KPB / C.KUR ELSE NULL END * ' + kdv + ' FIY FROM (' + kurlu + ') C' +
    ') E GROUP BY E.BLS, E.DBLK, E.DC';
end;

function SqlMetin(s: string): string;
begin
  Result := 'CAST(' + QuotedStr(s) + ' AS VARCHAR(80))';
end;

function AcikSql(ek: string): string;
begin
  Result := 'CASE WHEN Q.KUR IS NULL OR Q.KUR <= 0 THEN ' + SqlMetin('Güncel kur yok, önce kur girin' + ek) +
    ' WHEN Q.DSFBLK IS NULL AND Q.YENIDOVIZ > 0 AND Q.TLBLK IS NULL THEN ' + SqlMetin('Döviz fiyatı açılacak; TL fiyatı eklenecek' + ek) +
    ' WHEN Q.DSFBLK IS NULL AND Q.YENIDOVIZ > 0 THEN ' + SqlMetin('Döviz fiyatı açılacak' + ek) +
    ' WHEN (Q.GUNCELDOVIZ IS NULL OR Q.GUNCELDOVIZ <= 0) AND Q.YENIDOVIZ > 0 AND Q.TLBLK IS NULL THEN ' + SqlMetin('Döviz fiyatı 0, doldurulacak; TL fiyatı eklenecek' + ek) +
    ' WHEN (Q.GUNCELDOVIZ IS NULL OR Q.GUNCELDOVIZ <= 0) AND Q.YENIDOVIZ > 0 THEN ' + SqlMetin('Döviz fiyatı 0, doldurulacak' + ek) +
    ' WHEN (Q.GUNCELDOVIZ IS NULL OR Q.GUNCELDOVIZ <= 0) AND Q.TLBLK IS NULL AND Q.YENITL > 0 THEN ' + SqlMetin('Döviz fiyatı yok, TL fiyatı eklenecek' + ek) +
    ' WHEN (Q.GUNCELDOVIZ IS NULL OR Q.GUNCELDOVIZ <= 0) AND Q.YENITL > Q.GUNCELTL THEN ' + SqlMetin('Döviz fiyatı yok, TL kura göre yükselecek' + ek) +
    ' WHEN Q.GUNCELDOVIZ IS NULL OR Q.GUNCELDOVIZ <= 0 THEN ' + SqlMetin('Döviz fiyatı yok, TL değişmeyecek' + ek) +
    ' WHEN Q.TLBLK IS NULL AND Q.YENIDOVIZ > Q.GUNCELDOVIZ THEN ' + SqlMetin('Döviz yükselecek, TL fiyatı eklenecek' + ek) +
    ' WHEN Q.TLBLK IS NULL THEN ' + SqlMetin('TL fiyatı eklenecek' + ek) +
    ' WHEN Q.YENIDOVIZ > Q.GUNCELDOVIZ AND Q.YENITL > Q.GUNCELTL THEN ' + SqlMetin('Döviz ve TL yükselecek' + ek) +
    ' WHEN Q.YENIDOVIZ > Q.GUNCELDOVIZ THEN ' + SqlMetin('Döviz yükselecek, TL zaten yüksek' + ek) +
    ' WHEN Q.YENITL > Q.GUNCELTL THEN ' + SqlMetin('TL bugünkü kura göre yükselecek' + ek) +
    ' ELSE ' + SqlMetin('Değişmeyecek' + ek) + ' END';
end;

{ Dövizlerin güncel satış kuru: kur geçmişindeki (DOVIZ_HAREKET) en son kur, Wolvox'un belgeye koyduğu kur gibi.
  Döviz kartındaki kur daha yeni tarihliyse o. İleri tarihli kayıt (ör. yanlışlıkla 3024 yılı) hiç sayılmaz.
  Her döviz bir satır: DC, KUR, KURTARIH. }
function GuncelKurSql(yarin: string): string;
var kosul, kart: string;
begin
  kosul := 'COALESCE(H.ALIS_FIYATI, 0) > 0 AND COALESCE(H.SATIS_FIYATI, 0) > 0';
  kart := 'X.DKUR > 0 AND X.DTAR < ' + yarin + ' AND (X.HKUR IS NULL OR X.DTAR > X.HTAR)';
  Result := 'SELECT X.DC, CASE WHEN ' + kart + ' THEN X.DKUR ELSE X.HKUR END KUR, ' +
    'CASE WHEN ' + kart + ' THEN X.DTAR ELSE X.HTAR END KURTARIH FROM (' +
    'SELECT Y.DC, Y.DKUR, Y.DTAR, Y.HTAR, (SELECT MAX(H.SATIS_FIYATI) FROM DOVIZ_HAREKET H WHERE H.DOVIZ_BIRIMI = Y.DC AND H.TARIHI = Y.HTAR AND ' + kosul + ') HKUR FROM (' +
    'SELECT D.DOVIZ_SIMGESI DC, D.SATIS_FIYATI DKUR, D.TARIHI DTAR, (SELECT MAX(H.TARIHI) FROM DOVIZ_HAREKET H WHERE H.DOVIZ_BIRIMI = D.DOVIZ_SIMGESI AND ' + kosul +
    ' AND H.TARIHI < ' + yarin + ') HTAR FROM DOVIZ D) Y) X';
end;

function RaporSql(gun, fn, goster: Integer; bugun: TDateTime; doviz, sira: string): string;
var esik, yarin, sql: string;
begin
  esik := 'CAST(' + QuotedStr(FormatDateTime('yyyy-mm-dd', bugun - gun)) + ' AS DATE)';
  yarin := 'CAST(' + QuotedStr(FormatDateTime('yyyy-mm-dd', bugun + 1)) + ' AS DATE)';
  { 1: kart fiyatları, güncel kur ve çözülmüş en yüksek satış }
  sql := 'SELECT S.BLKODU STOKBLK, S.STOKKODU, S.STOK_ADI, M.DC DOVIZ, M.DBLK DSFBLK, D.FIYATI GUNCELDOVIZ, ' +
    'CAST(M.EK / 100000 AS DOUBLE PRECISION) / 10000 SATISMAX, ' +
    'DATEADD(DAY, CAST((M.EK - (M.EK / 100000) * 100000) / 10 AS INTEGER), ' + esik + ') SATISTARIH, ' +
    'M.EK - (M.EK / 10) * 10 CINS, T.BLKODU TLBLK, COALESCE(T.FIYATI, 0) GUNCELTL, ' +
    'K.KUR KUR, K.KURTARIH KURTARIH, M.KURYOK, ' +
    'CASE WHEN M.DBLK IS NULL AND S.DOVIZ_KULLAN = 1 AND M.DC = S.DOVIZ_BIRIMI THEN 1 ELSE 0 END DVZAC ' +
    'FROM (' + EnYuksekSql(KurluSql(SatirSql(fn, esik, yarin), GunKurSql(esik, yarin)), esik) + ') M ' +
    'JOIN STOK S ON S.BLKODU = M.BLS LEFT JOIN STOK_FIYAT D ON D.BLKODU = M.DBLK ' +
    'LEFT JOIN (' + GuncelKurSql(yarin) + ') K ON K.DC = M.DC ' +
    'LEFT JOIN STOK_FIYAT T ON T.BLKODU = (SELECT MIN(T2.BLKODU + 0) FROM STOK_FIYAT T2 WHERE T2.BLSTKODU = S.BLKODU ' +
    'AND T2.ALIS_SATIS = 2 AND T2.KPB_MI = 1 AND T2.FIYAT_NO = ' + IntToStr(fn) + ')';
  { 2: yeni döviz. 1 kuruştan küçük fark, TL fiyatın yuvarlanmasından gelir; yükselme sayılmaz. }
  { Kartta döviz satırı olup fiyatı 0 ya da boşsa satıştan doldurulur. Kart dövizli işaretli ama döviz satırı yoksa açılır (DVZAC). }
  sql := 'SELECT N.*, CASE WHEN N.GUNCELDOVIZ > 0 AND N.KUR > 0 THEN ' +
    'CASE WHEN (N.SATISMAX - N.GUNCELDOVIZ) * N.KUR > 0.01 THEN N.SATISMAX ELSE N.GUNCELDOVIZ END ' +
    'WHEN (N.DSFBLK IS NOT NULL OR N.DVZAC = 1) AND N.KUR > 0 AND N.SATISMAX > 0 THEN N.SATISMAX ELSE NULL END YENIDOVIZ FROM (' + sql + ') N';
  { 3: yeni TL. Hiç düşürülmez. Kartta TL satırı yoksa güncel TL 0 sayılır; güncellemede TL satırı eklenir.
    Döviz fiyatı olmayan üründe taban en yüksek satışın dolar karşılığıdır; yalnız TL yazılır, döviz satırı açılmaz. }
  sql := 'SELECT P.*, CASE WHEN P.KUR IS NULL OR P.KUR <= 0 THEN NULL ' +
    'WHEN P.YENIDOVIZ IS NOT NULL THEN CASE WHEN ROUND(P.YENIDOVIZ * P.KUR, 2) > P.GUNCELTL + 0.004 THEN ROUND(P.YENIDOVIZ * P.KUR, 2) ELSE P.GUNCELTL END ' +
    'WHEN (P.GUNCELDOVIZ IS NULL OR P.GUNCELDOVIZ <= 0) AND P.SATISMAX > 0 THEN ' +
    'CASE WHEN ROUND(P.SATISMAX * P.KUR, 2) > P.GUNCELTL + 0.004 THEN ROUND(P.SATISMAX * P.KUR, 2) ELSE P.GUNCELTL END ' +
    'ELSE NULL END YENITL FROM (' + sql + ') P';
  { 4: gösterilen sütunlar }
  sql := 'SELECT Q.STOKBLK, Q.STOKKODU, Q.STOK_ADI, Q.DOVIZ, Q.GUNCELDOVIZ, Q.SATISMAX, Q.SATISTARIH, ' +
    'CASE Q.CINS WHEN 1 THEN ' + SqlMetin('Döviz') + ' WHEN 2 THEN ' + SqlMetin('TL') + ' WHEN 3 THEN ' + SqlMetin('Başka döviz') + ' ELSE NULL END SATISCINS, ' +
    'Q.YENIDOVIZ, Q.GUNCELTL, Q.YENITL, ' +
    'CASE WHEN Q.YENITL > Q.GUNCELTL AND Q.GUNCELTL > 0 THEN (Q.YENITL - Q.GUNCELTL) / Q.GUNCELTL * 100 ELSE NULL END TLFARK, ' +
    'CASE WHEN Q.KURYOK > 0 THEN ' + AcikSql(' (bazı satışlarda kur yok)') + ' ELSE ' + AcikSql('') + ' END ACIKLAMA, ' +
    'CASE WHEN Q.YENIDOVIZ > COALESCE(Q.GUNCELDOVIZ, 0) THEN 1 WHEN Q.YENITL > Q.GUNCELTL THEN 1 ELSE 0 END DEGISIR, ' +
    'Q.DSFBLK, Q.TLBLK, Q.KUR, Q.KURTARIH FROM (' + sql + ') Q';
  sql := 'SELECT CAST(0 AS SMALLINT) SECILI, R.* FROM (' + sql + ') R WHERE 1 = 1';
  if doviz <> '' then sql := sql + ' AND R.DOVIZ = ' + QuotedStr(doviz);
  if goster = 1 then sql := sql + ' AND R.DEGISIR = 1';
  if goster = 2 then sql := sql + ' AND (R.GUNCELDOVIZ IS NULL OR R.GUNCELDOVIZ <= 0)';
  Result := sql + ' ORDER BY R.' + sira + ', R.STOKBLK';
end;

{ Tek fiyat satırını yükseltir; düşürmez. }
function TekSatirSql(blk, fiyat: string): string;
begin
  Result := 'UPDATE STOK_FIYAT SET FIYATI = CASE WHEN COALESCE(FIYATI, 0) < ' + fiyat + ' THEN ' + fiyat +
    ' ELSE FIYATI END WHERE BLKODU = ' + blk;
end;

{ Ürünün döviz ve TL satırı tek ifadede yazılır. Fiyat hiçbir durumda düşürülmez.
  Boş blk = o satır yazılmaz: döviz fiyatı olmayan üründe dblk, kartta TL satırı olmayan üründe tblk boştur.
  İkisi de boşsa güncelleme yok; eksik satırı FiyatEkleSql ekler. }
function GuncelleSql(dblk, dfiyat, tblk, tfiyat: string): string;
begin
  Result := '';
  if (dblk = '') and (tblk = '') then Exit;
  if tblk = '' then begin Result := TekSatirSql(dblk, dfiyat); Exit; end;
  if dblk = '' then begin Result := TekSatirSql(tblk, tfiyat); Exit; end;
  Result := 'UPDATE STOK_FIYAT SET FIYATI = CASE BLKODU' +
    ' WHEN ' + dblk + ' THEN CASE WHEN COALESCE(FIYATI, 0) < ' + dfiyat + ' THEN ' + dfiyat + ' ELSE FIYATI END' +
    ' WHEN ' + tblk + ' THEN CASE WHEN COALESCE(FIYATI, 0) < ' + tfiyat + ' THEN ' + tfiyat + ' ELSE FIYATI END' +
    ' ELSE FIYATI END WHERE BLKODU IN (' + dblk + ', ' + tblk + ')';
end;

{ Kartta olmayan satış fiyatı satırı (TL: kpb='1', döviz: kartın döviz satırlarındaki değer).
  Alanlar Wolvox'un kendi eklediği satırla aynı. Bu arada biri aynı türde satır açtıysa eklemez. }
function FiyatEkleSql(blk, stok, fn, fiyat, tanim, hesap, kpb: string): string;
var tur: string;
begin
  if kpb = '1' then tur := 'X.KPB_MI = 1' else tur := 'X.KPB_MI <> 1';
  Result := 'INSERT INTO STOK_FIYAT (BLKODU, BLSTKODU, TANIMI, HESAP, ALIS_SATIS, KPB_MI, FIYAT_NO, FIYATI) ' +
    'SELECT ' + blk + ', S.BLKODU, ' + QuotedStr(tanim) + ', ' + QuotedStr(hesap) + ', 2, ' + kpb + ', ' + fn + ', ' + fiyat +
    ' FROM STOK S WHERE S.BLKODU = ' + stok + ' AND NOT EXISTS (SELECT X.BLKODU FROM STOK_FIYAT X' +
    ' WHERE X.BLSTKODU = S.BLKODU AND X.ALIS_SATIS = 2 AND ' + tur + ' AND X.FIYAT_NO = ' + fn + ')';
end;

{ Açılacak döviz satırının adı ve KPB_MI değeri: diğer kartlarda aynı döviz ve numaradaki döviz satırlarına en çok verilen.
  Hiç yoksa Wolvox'un kart ekranında verdiği ad biçimi ('Satış Fiyatı 1 $') ve 2. Sonuç 'KPB|ad'. }
function DvzTanim(fn, hesap: string): string;
var g: TDataSet; kpb, ad: string;
begin
  kpb := '2'; ad := 'Satış Fiyatı ' + fn + ' ' + hesap;
  g := QueryCreate(Wolvox_DB, 'SELECT KPB_MI, COUNT(*) ADET FROM STOK_FIYAT WHERE ALIS_SATIS = 2 AND KPB_MI <> 1 AND KPB_MI IS NOT NULL ' +
    'GROUP BY KPB_MI ORDER BY COUNT(*) DESC');
  if g <> nil then
  begin
    if not g.Eof then kpb := IntToStr(g.FieldByName('KPB_MI').AsInteger);
  end;
  g := QueryCreate(Wolvox_DB, 'SELECT TANIMI, COUNT(*) ADET FROM STOK_FIYAT WHERE ALIS_SATIS = 2 AND KPB_MI <> 1 AND FIYAT_NO = ' + fn +
    ' AND HESAP = ' + QuotedStr(hesap) + ' AND TANIMI IS NOT NULL GROUP BY TANIMI ORDER BY COUNT(*) DESC');
  if g <> nil then
  begin
    if not g.Eof then if Trim(g.FieldByName('TANIMI').AsString) <> '' then ad := Trim(g.FieldByName('TANIMI').AsString);
  end;
  Result := kpb + '|' + ad;
end;

{ Eklenecek TL satırının adı: diğer kartlarda aynı numaralı TL satış fiyatına en çok verilen ad. }
function TlTanim(fn: string): string;
var g: TDataSet;
begin
  Result := 'Satış Fiyatı ' + fn;
  g := QueryCreate(Wolvox_DB, 'SELECT TANIMI, COUNT(*) ADET FROM STOK_FIYAT WHERE ALIS_SATIS = 2 AND KPB_MI = 1 AND FIYAT_NO = ' + fn +
    ' AND TANIMI IS NOT NULL GROUP BY TANIMI ORDER BY COUNT(*) DESC');
  if g <> nil then
  begin
    if not g.Eof then if Trim(g.FieldByName('TANIMI').AsString) <> '' then Result := Trim(g.FieldByName('TANIMI').AsString);
  end;
end;

function BuildSql: string;
var gun, fn: Integer; doviz, sira: string;
begin
  gun := StrToIntDef(Trim(gEGun.Text), 180);
  if (gun <= 0) or (gun > 3650) then gun := 180;
  gEGun.Text := IntToStr(gun);
  fn := StrToIntDef(gFNmap.Values[gCbFiyat.Text], 1);
  gListeFN := IntToStr(fn);
  doviz := '';
  if gCbDoviz.ItemIndex > 0 then doviz := gCbDoviz.Text;
  if gSortDesc then sira := gSortField + ' DESC' else sira := gSortField + ' ASC';
  Result := RaporSql(gun, fn, gCbGoster.ItemIndex, Date, doviz, sira);
end;

{ Kart fiyatının KDV esası firmanın satış faturası varsayılanıdır (1 = dahil, 0 = hariç). }
procedure KdvOku;
var g: TDataSet;
begin
  gKdvDahil := 0;
  g := QueryCreate(Wolvox_DB, 'SELECT SF_KDV_DURUMU FROM AYAR');
  if g <> nil then
  begin
    if not g.Eof then gKdvDahil := g.FieldByName('SF_KDV_DURUMU').AsInteger;
  end;
end;

function BugunMu(d: TDateTime): Boolean;
begin
  Result := FormatDateTime('yyyymmdd', d) = FormatDateTime('yyyymmdd', Date);
end;

{ Kartlarda kullanılan dövizlerin güncel satış kuru (GuncelKurSql); her döviz bir satır. }
function KurOku: string;
var g: TDataSet; s, satir: string;
begin
  s := '';
  g := QueryCreate(Wolvox_DB, 'SELECT K.DC DOVIZ_SIMGESI, K.KUR SATIS_FIYATI, K.KURTARIH TARIHI FROM (' +
    GuncelKurSql('CAST(' + QuotedStr(FormatDateTime('yyyy-mm-dd', Date + 1)) + ' AS DATE)') + ') K WHERE K.DC IN ' +
    '(SELECT HESAP FROM STOK_FIYAT WHERE ALIS_SATIS = 2 AND KPB_MI <> 1) OR K.DC IN (SELECT DOVIZ_BIRIMI FROM STOK WHERE DOVIZ_KULLAN = 1) ' +
    'OR K.DC = ' + QuotedStr(gUsd) + ' ORDER BY K.DC');
  if g <> nil then
  begin
    g.First;
    while not g.Eof do
    begin
      satir := g.FieldByName('DOVIZ_SIMGESI').AsString + ' kuru: ';
      if g.FieldByName('SATIS_FIYATI').AsFloat <= 0 then satir := satir + 'YOK, önce kur girin'
      else
      begin
        satir := satir + FloatToStr(g.FieldByName('SATIS_FIYATI').AsFloat);
        if g.FieldByName('TARIHI').IsNull then satir := satir + ' (tarihi yok)'
        else
        begin
          satir := satir + ' (' + FormatDateTime('dd.mm.yyyy', g.FieldByName('TARIHI').AsDateTime) + ')';
          if not BugunMu(g.FieldByName('TARIHI').AsDateTime) then satir := satir + ' ESKİ';
        end;
      end;
      s := s + satir + Chr(13) + Chr(10);
      g.Next;
    end;
  end;
  if s = '' then s := 'Dolar kuru tanımlı değil.' + Chr(13) + Chr(10);
  Result := s;
end;

procedure KurGoster;
var kdv: string;
begin
  gKurMetin := KurOku;
  if gKdvDahil = 1 then kdv := 'Fiyatlar KDV dahil karşılaştırılır.' else kdv := 'Fiyatlar KDV hariç karşılaştırılır.';
  gLblKur.Caption := gKurMetin + kdv;
end;

procedure GridTazele;
begin
  try gGrid.Repaint; except end;
end;

procedure DurumYaz(toplam, aday: Integer);
begin
  gLblDurum.Caption := IntToStr(toplam) + ' ürün, ' + IntToStr(aday) + ' değişecek, ' + IntToStr(gSecili.Count) + ' seçili';
end;

{ hepsi=True: fiyatı değişecek ürünlerin tümünü seç. False: yalnız say. }
procedure TaraVeSay(hepsi: Boolean);
var toplam, aday: Integer;
begin
  toplam := 0; aday := 0;
  if hepsi then gSecili.Clear;
  gQ.DisableControls;
  try
    gQ.First;
    while not gQ.Eof do
    begin
      toplam := toplam + 1;
      if gQ.FieldByName('DEGISIR').AsInteger = 1 then
      begin
        aday := aday + 1;
        if hepsi then gSecili.Add(gQ.FieldByName('STOKBLK').AsString);
      end;
      gQ.Next;
    end;
    gQ.First;
  finally
    gQ.EnableControls;
  end;
  DurumYaz(toplam, aday);
end;

procedure GridCiz(Sender: TObject; const Rect: TRect; DataCol: Integer; Column: TColumn; State: TGridDrawState);
var s: string;
begin
  if Column.FieldName <> 'SECILI' then Exit;
  TDBGrid(Sender).Canvas.FillRect(Rect);
  if gQ.IsEmpty then Exit;
  if gQ.FieldByName('DEGISIR').AsInteger <> 1 then Exit;
  if gSecili.IndexOf(gQ.FieldByName('STOKBLK').AsString) >= 0 then s := '[X]' else s := '[  ]';
  TDBGrid(Sender).Canvas.TextOut(Rect.Left + 6, Rect.Top + 2, s);
end;

procedure GridSecClick(Column: TColumn);
var blk: string; idx: Integer;
begin
  if Column.FieldName <> 'SECILI' then Exit;
  if gQ.IsEmpty then Exit;
  if gQ.FieldByName('DEGISIR').AsInteger <> 1 then Exit;
  blk := gQ.FieldByName('STOKBLK').AsString;
  idx := gSecili.IndexOf(blk);
  if idx >= 0 then gSecili.Delete(idx) else gSecili.Add(blk);
  gLblDurum.Caption := IntToStr(gSecili.Count) + ' ürün seçili';
  GridTazele;
end;

procedure Bicim(alan, fmt: string);
begin
  try SetPropValue(gQ.FieldByName(alan), 'DisplayFormat', fmt); except end;
end;

procedure Listele(secimiYenile: Boolean);
var sql: string;
begin
  KdvOku;
  KurGoster;
  sql := BuildSql;
  if gQ = nil then
  begin
    gQ := TAsAdQuery(QueryCreate(Wolvox_DB, sql));
    gDS := TDataSource.Create(Self);
    gDS.DataSet := gQ;
    gGrid := Add_ASRXDBGrid(gDS, TabSheetSonucListesi,
      ['SECILI', 'STOKKODU', 'STOK_ADI', 'DOVIZ', 'GUNCELDOVIZ', 'SATISMAX', 'SATISTARIH', 'SATISCINS', 'YENIDOVIZ', 'GUNCELTL', 'YENITL', 'TLFARK', 'ACIKLAMA'],
      ['Seç', 'Stok Kodu', 'Stok Adı', 'Döviz', 'Güncel Döviz', 'En Yüksek Satış', 'Satış Tarihi', 'Satış Cinsi', 'Yeni Döviz', 'Güncel TL', 'Yeni TL', 'TL Fark %', 'Açıklama'],
      [40, 100, 200, 50, 85, 100, 80, 80, 85, 85, 85, 65, 260]);
    try SetPropValue(gGrid, 'ReadOnly', True); except end;
    SetEventMethod(gGrid, 'OnDrawColumnCell', 'GridCiz');
    SetEventMethod(gGrid, 'OnCellClick', 'GridSecClick');
    SetEventMethod(gGrid, 'OnTitleClick', 'GridBaslikTik');
    try AsRaporQueryLoad('DOVIZFIYAT', gQ, gGrid); except end;
  end
  else
  begin
    gQ.Active := False;
    gQ.Sql.Text := sql;
    gQ.Active := True;
  end;
  Bicim('GUNCELDOVIZ', '#,##0.00##');
  Bicim('SATISMAX', '#,##0.00##');
  Bicim('YENIDOVIZ', '#,##0.00##');
  Bicim('GUNCELTL', '#,##0.00');
  Bicim('YENITL', '#,##0.00');
  Bicim('TLFARK', '#,##0.0');
  Bicim('SATISTARIH', 'dd.mm.yyyy');
  TaraVeSay(secimiYenile);
end;

procedure GridBaslikTik(Column: TColumn);
var fn: string;
begin
  fn := Column.FieldName;
  if (fn = '') or (fn = 'SECILI') then Exit;
  if fn = gSortField then gSortDesc := not gSortDesc
  else begin gSortField := fn; gSortDesc := False; end;
  Listele(False);
end;

procedure FiltreleClick(Sender: TObject);
begin
  Listele(True);
end;

procedure TemizleClick(Sender: TObject);
begin
  gEGun.Text := '180';
  gCbDoviz.ItemIndex := 0;
  gCbGoster.ItemIndex := 0;
end;

procedure HepsiClick(Sender: TObject);
begin
  if gQ = nil then Exit;
  TaraVeSay(True);
  GridTazele;
end;

procedure HicbiriClick(Sender: TObject);
begin
  if gQ = nil then Exit;
  gSecili.Clear;
  TaraVeSay(False);
  GridTazele;
end;

procedure GonderClick(Sender: TObject);
var sqlList, kurList, tlStok, tlFiyat, dvStok, dvFiyat, dvHesap: TStringList; i, k, tamam, hata, tlyok, dvzyok, dvzsifir, dvzac, yeni: Integer;
  msg, satir, sn, tanim, dblk, dt: string; eski, cokEski: Boolean;
begin
  if gQ = nil then begin MesajBilgi('Önce Filtrele ile listeyi oluşturun.', nil); Exit; end;
  { Liste açıkken kur değiştiyse ekrandaki TL fiyatlar eskidir. }
  if KurOku <> gKurMetin then
  begin
    MesajBilgi('Döviz kuru değişmiş. Liste yeni kurla yenilenecek, kontrol edip tekrar deneyin.', nil);
    Listele(True);
    Exit;
  end;
  sn := Chr(13) + Chr(10); eski := False; cokEski := False; tlyok := 0; dvzyok := 0; dvzsifir := 0; dvzac := 0;
  sqlList := TStringList.Create; kurList := TStringList.Create; tlStok := TStringList.Create; tlFiyat := TStringList.Create;
  dvStok := TStringList.Create; dvFiyat := TStringList.Create; dvHesap := TStringList.Create;
  gQ.DisableControls;
  try
    gQ.First;
    while not gQ.Eof do
    begin
      if (gQ.FieldByName('DEGISIR').AsInteger = 1) and (gSecili.IndexOf(gQ.FieldByName('STOKBLK').AsString) >= 0) then
      begin
        { döviz fiyatı olmayan üründe yeni döviz boştur; döviz satırına dokunulmaz }
        dblk := '';
        if not gQ.FieldByName('YENIDOVIZ').IsNull then
        begin
          dblk := gQ.FieldByName('DSFBLK').AsString;
          if dblk = '' then dvzac := dvzac + 1
          else if gQ.FieldByName('GUNCELDOVIZ').AsFloat <= 0 then dvzsifir := dvzsifir + 1;
        end
        else dvzyok := dvzyok + 1;
        { kart dövizli ama döviz satırı yok: satır açılır }
        if (dblk = '') and (not gQ.FieldByName('YENIDOVIZ').IsNull) then
        begin
          dvStok.Add(gQ.FieldByName('STOKBLK').AsString);
          dvFiyat.Add(SqlNum(gQ.FieldByName('YENIDOVIZ').AsFloat));
          dvHesap.Add(gQ.FieldByName('DOVIZ').AsString);
        end
        else
        begin
          dvStok.Add(''); dvFiyat.Add(''); dvHesap.Add('');
        end;
        sqlList.Add(GuncelleSql(dblk, SqlNum(gQ.FieldByName('YENIDOVIZ').AsFloat),
          gQ.FieldByName('TLBLK').AsString, SqlNum(gQ.FieldByName('YENITL').AsFloat)));
        if gQ.FieldByName('TLBLK').IsNull then
        begin
          tlyok := tlyok + 1;
          tlStok.Add(gQ.FieldByName('STOKBLK').AsString);
          tlFiyat.Add(SqlNum(gQ.FieldByName('YENITL').AsFloat));
        end
        else
        begin
          tlStok.Add(''); tlFiyat.Add('');
        end;
        satir := gQ.FieldByName('DOVIZ').AsString + ' ' + FloatToStr(gQ.FieldByName('KUR').AsFloat);
        if gQ.FieldByName('KURTARIH').IsNull then begin satir := satir + ' (tarihi yok)'; eski := True; cokEski := True; end
        else
        begin
          satir := satir + ' (' + FormatDateTime('dd.mm.yyyy', gQ.FieldByName('KURTARIH').AsDateTime) + ')';
          if not BugunMu(gQ.FieldByName('KURTARIH').AsDateTime) then eski := True;
          if (Date - gQ.FieldByName('KURTARIH').AsDateTime > 3) or (gQ.FieldByName('KURTARIH').AsDateTime >= Date + 1) then cokEski := True;
        end;
        if kurList.IndexOf(satir) < 0 then kurList.Add(satir);
      end;
      gQ.Next;
    end;
    gQ.First;
  finally
    gQ.EnableControls;
  end;
  if sqlList.Count = 0 then
  begin
    MesajBilgi('Fiyatı değişecek seçili ürün yok. Açıklamada "Güncel kur yok" yazıyorsa önce döviz kurunu girin.', nil);
    sqlList.Free; kurList.Free; tlStok.Free; tlFiyat.Free; dvStok.Free; dvFiyat.Free; dvHesap.Free; Exit;
  end;
  { Eski kurla TL fiyat yazılmasın: kur 3 günden eskiyse (ya da tarihsizse) güncelleme yapılmaz. }
  if cokEski then
  begin
    msg := 'Güncelleme yapılmadı: döviz kuru güncel değil.' + sn + 'Kullanılan kur:';
    for i := 0 to kurList.Count - 1 do msg := msg + ' ' + kurList[i];
    MesajBilgi(msg + sn + 'Önce Wolvox''ta bugünün kurunu girin ya da indirin, sonra Filtrele ile listeyi yenileyin.', nil);
    sqlList.Free; kurList.Free; tlStok.Free; tlFiyat.Free; dvStok.Free; dvFiyat.Free; dvHesap.Free; Exit;
  end;
  msg := IntToStr(sqlList.Count) + ' ürünün satış fiyatı güncellenecek.';
  if dvzyok > 0 then msg := msg + sn + IntToStr(dvzyok) + ' üründe döviz fiyatı yok; yalnız TL fiyatı değişecek (en yüksek satışın ' + gUsd + ' karşılığı × bugünkü kur).';
  if dvzsifir > 0 then msg := msg + sn + IntToStr(dvzsifir) + ' üründe karttaki döviz fiyatı 0; en yüksek satışa göre doldurulacak.';
  if dvzac > 0 then msg := msg + sn + IntToStr(dvzac) + ' üründe kart dövizli ama döviz satış fiyatı yok; döviz fiyatı açılacak (en yüksek satış).';
  if tlyok > 0 then msg := msg + sn + IntToStr(tlyok) + ' üründe kartta TL satış fiyatı yok; TL fiyatı eklenecek.';
  msg := msg + sn + 'Kullanılan kur:';
  for i := 0 to kurList.Count - 1 do msg := msg + ' ' + kurList[i];
  if eski then msg := msg + sn + 'DİKKAT: Kur bugüne ait değil. TL fiyatlar eski kurla hesaplandı.';
  msg := msg + sn + 'Siteye TL fiyatı Web Entegrasyon''un sıradaki gönderiminde geçer.' + sn + 'Onaylıyor musunuz?';
  if MesajYESNO(msg, 0, 0) <> 6 then begin sqlList.Free; kurList.Free; tlStok.Free; tlFiyat.Free; dvStok.Free; dvFiyat.Free; dvHesap.Free; Exit; end;
  tamam := 0; hata := 0; tanim := '';
  if tlyok > 0 then tanim := TlTanim(gListeFN);
  for i := 0 to sqlList.Count - 1 do
  begin
    try
      if sqlList[i] <> '' then ExecSQL(Wolvox_DB, sqlList[i]);
      if tlStok[i] <> '' then
      begin
        yeni := NewKodu(Wolvox_DB, 'STOK_FIYAT_GEN', 1);
        ExecSQL(Wolvox_DB, FiyatEkleSql(IntToStr(yeni), tlStok[i], gListeFN, tlFiyat[i], tanim, 'TL', '1'));
      end;
      if dvStok[i] <> '' then
      begin
        dt := DvzTanim(gListeFN, dvHesap[i]);
        k := Pos('|', dt);
        yeni := NewKodu(Wolvox_DB, 'STOK_FIYAT_GEN', 1);
        ExecSQL(Wolvox_DB, FiyatEkleSql(IntToStr(yeni), dvStok[i], gListeFN, dvFiyat[i], Copy(dt, k + 1, 200), dvHesap[i], Copy(dt, 1, k - 1)));
      end;
      tamam := tamam + 1;
    except
      hata := hata + 1;
    end;
  end;
  sqlList.Free; kurList.Free; tlStok.Free; tlFiyat.Free; dvStok.Free; dvFiyat.Free; dvHesap.Free;
  msg := IntToStr(tamam) + ' ürün güncellendi.';
  if hata > 0 then msg := msg + ' ' + IntToStr(hata) + ' ürün güncellenemedi.';
  MesajBilgi(msg, nil);
  Listele(True);
end;

procedure EkranKur;
var p: TWinControl;
begin
  gSecili := TStringList.Create;
  gFNmap := TStringList.Create;
  gSortField := 'STOKKODU'; gSortDesc := False;
  p := TabSheetFiltreleme;
  MkLbl(p, 'Son kaç gündeki satışlar:', 8, 10);
  gEGun := TsEdit.Create(p);
  gEGun.Parent := p; gEGun.Left := 8; gEGun.Top := 26; gEGun.Width := 60; gEGun.Text := '180';
  MkLbl(p, 'Döviz cinsi:', 8, 56);
  gCbDoviz := MkCmb(p, 8, 72, 225);
  MkLbl(p, 'Satış fiyatı (e-ticaretin kullandığı):', 8, 102);
  gCbFiyat := MkCmb(p, 8, 118, 225);
  MkLbl(p, 'Göster:', 8, 148);
  gCbGoster := MkCmb(p, 8, 164, 225);
  gCbGoster.Items.Add('Satılan tüm ürünler');
  gCbGoster.Items.Add('Yalnız fiyatı değişecekler');
  gCbGoster.Items.Add('Döviz fiyatı olmayanlar');
  gCbGoster.ItemIndex := 0;
  gBtnHepsi := MkBtn(p, 'Tümünü Seç', 8, 204, 108, 26);
  gBtnHicbiri := MkBtn(p, 'Seçimi Kaldır', 125, 204, 108, 26);
  gBtnGonder := MkBtn(p, 'Seçilenleri Güncelle', 8, 238, 225, 32);
  gLblDurum := MkLbl(p, '', 8, 280);
  gLblKur := MkLbl(p, '', 8, 302);
  SetEventMethod(gBtnHepsi, 'OnClick', 'HepsiClick');
  SetEventMethod(gBtnHicbiri, 'OnClick', 'HicbiriClick');
  SetEventMethod(gBtnGonder, 'OnClick', 'GonderClick');
  SetEventMethod(FiltreleA, 'OnExecute', 'FiltreleClick');
  SetEventMethod(TemizleA, 'OnExecute', 'TemizleClick');
  UsdBul;
  DoldurDoviz;
  DoldurFiyatNo;
  KdvOku;
  KurGoster;
end;
""".strip().replace("\r\n", "\n").replace("\n", "\r\n") + "\r\n"

# Kapanis 'end' YOK: motor 'End;' ekler.
ONSTART = "begin\r\n  EkranKur;"


def build_tpf0():
    evt = (G.prop("CompName", G.vstr("Script")) + G.prop("EventName", G.vstr("OnStart"))
           + G.prop("BeforeScript", G.vlstr(ONSTART)))
    genel = (G.prop("DataName", G.vstr("GENELSCRIPT")) + G.prop("DataPrefix", G.vstr("SYSTEM"))
             + G.prop("Data", G.vutf8(GENEL)))
    store = (G.prop("BLKODU", G.vint8(1)) + G.prop("CompBaseName", G.vstr(FORM))
             + G.prop("Description", G.vutf8(RAPOR_ADI)) + G.prop("ScriptType", G.vident("stCustomReport"))
             + G.prop("State", G.VTRUE) + G.prop("ScriptEventStores", G.coll([evt]))
             + G.prop("DataStores", G.coll([genel])) + G.prop("AutoStart", G.VFALSE)
             + G.prop("FormEventStores", G.coll([])))
    top = (G.prop("DataStores", G.coll([])) + G.prop("ScriptStores", G.coll([store]))
           + G.prop("Generator", G.vint8(2)) + G.prop("Params", G.coll([])))
    return b"TPF0" + G.ss("TScrDataStorage") + G.ss("") + top + b"\x00\x00"


def build(tpl, out, paket_adi="Doviz Fiyat Raporu (Ozel Rapor)"):
    xml = wp.decode_asspack(tpl)["xml"]
    m = re.search(r"<PAKET_DATA><!\[CDATA\[([0-9A-Fa-f]+)\]\]></PAKET_DATA>", xml)
    xml = xml[:m.start(1)] + wp.paket_data_encode(build_tpf0()) + xml[m.end(1):]
    for k, v in (("PAKET_ADI", paket_adi), ("PAKET_KODU", PAKET_KODU), ("SURUMU", SURUMU),
                 ("KORUMA", "0"), ("KORUMA_KODU", "")):
        xml = re.sub(r'(\b%s=")[^"]*(")' % k, lambda mm: mm.group(1) + v + mm.group(2), xml, count=1)
    open(out, "wb").write(wp._encode_asspack(xml, "", ""))


if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(WG, "doviz_fiyat_ozelrapor.asspack")
    build(os.path.join(WG, "satisa_izin_verme_native.asspack"), out)
    full = wp.decode_asspack_full(out)
    tpf = full["tpf0"]
    assert tpf == build_tpf0(), "paket icerigi geri okununca farkli"
    assert full["koruma"] in ("0", 0) and not wp.extract_license(out)[0], "koruma/lisans"
    kod = GENEL.upper()
    assert kod.count("UPDATE ") == 2 == kod.count("UPDATE STOK_FIYAT SET FIYATI = CASE") and kod.count("INSERT") == 1 == kod.count("INSERT INTO STOK_FIYAT (") and "DELETE FROM" not in kod
    sira = {n: GENEL.find(n) for n in re.findall(r"(?:procedure|function) (\w+)", GENEL)}
    for ad in re.findall(r"SetEventMethod\(\w+, '\w+', '(\w+)'\)", GENEL):
        assert ad in sira, "olay yordami yok: " + ad
    bas = len(re.findall(r"\b(begin|try|case)\b", re.sub(r"'[^']*'|\{[^}]*\}", "", GENEL), re.I))
    son = len(re.findall(r"\bend\b", re.sub(r"'[^']*'|\{[^}]*\}", "", GENEL), re.I))
    assert bas == son, "begin/end dengesi: %d/%d" % (bas, son)
    print("OK:", out, os.path.getsize(out), "bayt")
