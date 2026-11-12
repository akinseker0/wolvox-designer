// SATIŞA İZİN VERME - GENELSCRIPT (handler). [DENENMEDİ]
// Önkoşul: Cari modülünde "SATISA IZIN YOK" başlıklı Evet/Hayır Özel Alan tanımlı olmalı.
// Form: TK_FaturaF, OnActivate (After) bu handler'ı Fatura_Ds.BeforePost'a bağlar.
procedure FatSatisIzinKontrol(DataSet: TDataSet);
var
  Engelle: Boolean;
  CariId: Integer;
  Cap, Kolon: string;
  Q: TDataSet;
begin
  Engelle := False;
  try
    // Not: GENELSCRIPT içinde 'Screen'/'This' tanımlı değil; formu veri kümesinin sahibinden al
    Cap := '';
    if DataSet.Owner <> nil then Cap := TForm(DataSet.Owner).Caption;
    // Sadece satış faturası ekranı (iade ve alış değil)
    if (Pos('Sat', Cap) > 0) and (Pos('ade', Cap) = 0) then
    begin
      CariId := DataSet.FieldByName('BLCRKODU').AsInteger;
      if CariId > 0 then
      begin
        Q := QueryCreate(Wolvox_DB, 'SELECT BLKODU FROM OZELALANTANIM WHERE BASLIK = ''SATISA IZIN YOK''');
        if (Q <> nil) and (not Q.IsEmpty) then
        begin
          Kolon := 'OZELALANTANIM_' + Q.FieldByName('BLKODU').AsString;
          Q := QueryCreate(Wolvox_DB, 'SELECT ' + Kolon + ' FROM CARI WHERE BLKODU = ' + IntToStr(CariId));
          if (Q <> nil) and (not Q.IsEmpty) then
            if Q.Fields[0].AsInteger = 1 then Engelle := True;
        end;
      end;
    end;
  except
    // Kontrol hatası faturalamayı kilitlemesin
    Engelle := False;
  end;
  if Engelle then
  begin
    MesajBilgi('Bu cariye satış faturası düzenlenemez! Yetkilinizle görüşün.', nil);
    Abort;
  end;
end;
