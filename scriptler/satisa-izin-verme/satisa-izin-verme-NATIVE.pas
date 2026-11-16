// SATIŞA İZİN VERME — NATIVE BeforePost kancası (SetEventMethod YOK).
// Üretec: WolvoxGridEditor/satisizinnativegen.py  (şablon: Aselsan FATURA paketi — kanıtlanmış native yapı)
// Paket: satisa_izin_verme_native.asspack  (KORUMA=0, lisanssız)
//
// Yapı (Aselsan ile birebir): CompBaseName=TK_FaturaF, native EventName=BeforePost + OnStart,
// GENELSCRIPT = global var bloğu. SetEventMethod KULLANILMAZ (werp'i çökerten yol oydu).
//
// KURULUM:
//  1) Cari modülünde Evet/Hayır (Var/Yok) tipinde Özel Alan tanımla, başlık: "SATISA IZIN YOK".
//     -> Wolvox bunu CARI tablosuna OZELALANTANIM_<BLKODU> kolonu olarak ekler ve
//        cari kartında ONAY KUTUSU olarak kendisi gösterir (checkbox için script gerekmez).
//  2) Paketi yükle. Parametreler'de istenirse SATIS_IZIN_ALANI = alan başlığı (varsayılan 'SATISA IZIN YOK').
//
// NOT (v1): Bu sürüm TK_FaturaF'teki kayıtta cari işaretliyse BLOKLAR (tüm fatura türleri).
//           Sadece satışa kısıtlamak için FATURA_TIPI'nin satış değeri canlıda görülünce eklenecek.

// ===== GENELSCRIPT (global var bloğu) =====
var
  gSatisIzinBaslik: string;
  gKolon: string;
  gCariId: Integer;
  gEngelle: Boolean;
  gQ: TDataSet;

// ===== OnStart (native, gövde: BeforeScript) =====
begin
  gSatisIzinBaslik := GetParamsValue('SATIS_IZIN_ALANI', 'SATISA IZIN YOK');
// (motor 'End;' ekler)

// ===== BeforePost (native, gövde: AfterScript) =====
begin
  gEngelle := False;
  if gSatisIzinBaslik = '' then gSatisIzinBaslik := 'SATISA IZIN YOK';
  try
    gCariId := Fatura_Ds.FieldByName('BLCRKODU').AsInteger;
    if gCariId > 0 then
    begin
      gQ := QueryCreate(Wolvox_DB, 'SELECT BLKODU FROM OZELALANTANIM WHERE BASLIK = ''' + gSatisIzinBaslik + '''');
      if (gQ <> nil) and (not gQ.IsEmpty) then
      begin
        gKolon := 'OZELALANTANIM_' + gQ.FieldByName('BLKODU').AsString;
        gQ := QueryCreate(Wolvox_DB, 'SELECT ' + gKolon + ' FROM CARI WHERE BLKODU = ' + IntToStr(gCariId));
        if (gQ <> nil) and (not gQ.IsEmpty) then
          if gQ.Fields[0].AsInteger = 1 then gEngelle := True;
      end;
    end;
  except
    gEngelle := False;
  end;
  if gEngelle then
  begin
    MesajBilgi('Bu cariye satis faturasi duzenlenemez! Yetkilinizle gorusun.', nil);
    Abort;
  end;
// (motor 'End;' ekler)
