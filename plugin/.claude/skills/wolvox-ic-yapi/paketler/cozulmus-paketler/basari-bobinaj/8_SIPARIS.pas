{ ================================================================
  PAKET : 8_SIPARIS
  FORM  : ['TK_SiparisF', 'TK_SiparisF']
  OLAY  : ['OnActivate', 'OnActivate']
  (BASARI BOBINAJ - WOLVOX9_SIRKET.SCRIPT - salt-okunur cozuldu)
  ================================================================ }

{ ----- offset 190  OnActivate ----- }
begin
S2T_ButonOlustur;

{ ----- offset 277  GENELSCRIPT ----- }

{ ============================================= }
{ WOLVOX 9 - ALINAN SIPARIS -> VERILEN TEKLIF   }
{ BAGIMSIZ AKTARIM SCRIPT                      }
{ ============================================= }

var
  S2T_Calisiyor: Boolean;


procedure S2T_AlanKopyala(
  Kaynak: TDataSet;
  Hedef: TDataSet;
  Alan: String;
  Tip: Integer
);
var
  KF, HF: TField;
begin
  KF := Kaynak.FindField(Alan);
  HF := Hedef.FindField(Alan);

  if not Assigned(KF) then Exit;
  if not Assigned(HF) then Exit;
  if KF.IsNull then Exit;
  if HF.ReadOnly then Exit;

  case Tip of
    0: HF.AsString := KF.AsString;
    1: HF.AsInteger := KF.AsInteger;
    2: HF.AsFloat := KF.AsFloat;
    3: HF.AsDateTime := KF.AsDateTime;
  end;
end;


procedure S2T_AlanListesiKopyala(
  Kaynak: TDataSet;
  Hedef: TDataSet;
  Alanlar: String;
  Tip: Integer
);
var
  P: Integer;
  Alan: String;
begin
  while Alanlar <> '' do
  begin
    P := Pos('|', Alanlar);

    if P > 0 then
    begin
      Alan := Copy(Alanlar, 1, P - 1);
      Delete(Alanlar, 1, P);
    end
    else
    begin
      Alan := Alanlar;
      Alanlar := '';
    end;

    if Alan <> '' then
      S2T_AlanKopyala(
        Kaynak, Hedef, Alan, Tip
      );
  end;
end;


procedure S2T_BaslikKopyala(
  Kaynak: TDataSet;
  Hedef: TDataSet
);
begin
  S2T_AlanListesiKopyala(
    Kaynak, Hedef,
    'ACIKLAMA|OZEL_KODU|GRUBU|' +
    'ADRESI|CEP_TEL|TICARI_UNVANI|' +
    'ADI_SOYADI|VERGI_NO|' +
    'VERGI_DAIRESI|TEL1|FAKS|' +
    'ILI|ILCESI|SUBE_KODU|' +
    'DOVIZ_BIRIMI',
    0
  );

  S2T_AlanListesiKopyala(
    Kaynak, Hedef,
    'KUL_STOK_FIYATI|KDV_DURUMU|' +
    'DOVIZ_KULLAN|KPBDVZ|' +
    'ISK_KUL_CARI|ISK_KUL_STOK|' +
    'ISK_KUL_1|ISK_KUL_2|ISK_KUL_3',
    1
  );

  S2T_AlanListesiKopyala(
    Kaynak, Hedef,
    'KDV_ORANI|ISK_ORAN_CARI|' +
    'ISK_TUTAR_CARI|ISK_TUTAR_STOK|' +
    'ISK_ORAN_1|ISK_TUTAR_1|' +
    'ISK_ORAN_2|ISK_TUTAR_2|' +
    'ISK_ORAN_3|ISK_TUTAR_3',
    2
  );

  S2T_AlanListesiKopyala(
    Kaynak, Hedef,
    'GECERLILIK_TARIHI',
    3
  );
end;


procedure S2T_KalemKopyala(
  Kaynak: TDataSet;
  Hedef: TDataSet
);
begin
  S2T_AlanListesiKopyala(
    Kaynak, Hedef,
    'STOKKODU|STOK_ADI|BARKODU|' +
    'BIRIMI|BIRIMI_2|' +
    'DEPO_ADI|DOVIZ_BIRIMI|' +
    'OZEL_KODU|ANA_STOKKODU|' +
    'EKBILGI_1|EKBILGI_2|' +
    'EKBILGI_3|EKBILGI_4',
    0
  );

  S2T_AlanListesiKopyala(
    Kaynak, Hedef,
    'BLSTKODU|BLHZMKODU|' +
    'KDV_DURUMU|KPBDVZ|SIRA_NO',
    1
  );

  S2T_AlanListesiKopyala(
    Kaynak, Hedef,
    'MIKTARI|MIKTARI_2|' +
    'BIRIM_CARPANI|' +
    'KPB_FIYATI|KPB_KDV_HARICFY|' +
    'KPB_ARA_TUTAR|' +
    'DVZ_FIYATI|DVZ_KDV_HARICFY|' +
    'DVZ_ARA_TUTAR|' +
    'KDV_ORANI|KDV_TUTARI|' +
    'KPB_TOPLAM_TUTAR|' +
    'KPB_KDVLI_TUTAR|' +
    'DVZ_TOPLAM_TUTAR|' +
    'DVZ_KDVLI_TUTAR|' +
    'ISK_ORAN_CARI|ISK_TUTAR_CARI|' +
    'ISK_ORAN_STOK|ISK_TUTAR_STOK|' +
    'ISK_ORAN_1|ISK_TUTAR_1|' +
    'ISK_ORAN_2|ISK_TUTAR_2|' +
    'ISK_ORAN_3|ISK_TUTAR_3|' +
    'KPB_IND_FIYAT|KPB_IND_TUTAR|' +
    'DVZ_IND_FIYAT|DVZ_IND_TUTAR',
    2
  );
end;


procedure S2T_TeklifeAktarClick(Sender: TObject);
var
  KaynakBaslik: TDataSet;
  KaynakKalem: TDataSet;
  HedefForm: TForm;
  HedefBaslik: TDataSet;
  HedefKalem: TDataSet;
  CariId: Integer;
begin
  if S2T_Calisiyor then Exit;

  S2T_Calisiyor := True;

  try
    try
      KaynakBaslik := Siparis_S.DataSet;
      KaynakKalem := SipHr_S.DataSet;

      if not Assigned(KaynakBaslik) then
      begin
        ShowMessage('Siparis basligi bulunamadi.');
        Exit;
      end;

      if not Assigned(KaynakKalem) then
      begin
        ShowMessage('Siparis kalemleri bulunamadi.');
        Exit;
      end;

      if not KaynakBaslik.Active then
      begin
        ShowMessage('Siparis basligi pasif.');
        Exit;
      end;

      if not KaynakKalem.Active then
      begin
        ShowMessage('Siparis kalemleri pasif.');
        Exit;
      end;

      if KaynakKalem.IsEmpty then
      begin
        ShowMessage('Sipariste kalem bulunamadi.');
        Exit;
      end;

      if not Assigned(
        KaynakBaslik.FindField('BLCRKODU')
      ) then
      begin
        ShowMessage('Cari alani bulunamadi.');
        Exit;
      end;

      CariId :=
        KaynakBaslik.FieldByName(
          'BLCRKODU'
        ).AsInteger;

      if CariId <= 0 then
      begin
        ShowMessage('Gecerli cari secilmemis.');
        Exit;
      end;


      { VERILEN TEKLIF FORMU }

      HedefForm := FormGosterPS(
        'TK_TeklifF',
        True,
        False,
        0,
        True
      );

      if not Assigned(HedefForm) then
      begin
        ShowMessage('Teklif formu acilamadi.');
        Exit;
      end;

      HedefBaslik := TDataSet(
        HedefForm.FindComponent('Teklif_Ds')
      );

      HedefKalem := TDataSet(
        HedefForm.FindComponent('TekHr_Ds')
      );

      if not Assigned(HedefBaslik) then
      begin
        ShowMessage('Teklif_Ds bulunamadi.');
        Exit;
      end;

      if not Assigned(HedefKalem) then
      begin
        ShowMessage('TekHr_Ds bulunamadi.');
        Exit;
      end;


      { MEVCUT HAREKETLERI KORU }

      if HedefKalem.Active then
      begin
        if not HedefKalem.IsEmpty then
        begin
          ShowMessage(
            'Hedef teklifte kalem mevcut.' +
            #13#10 +
            'Aktarim durduruldu.'
          );
          Exit;
        end;
      end;


      { CARIYI OTOMATIK SEC }

      ExecEvent(
        HedefForm,
        'CariBulAktar',
        [CariId]
      );

      if not HedefBaslik.Active then
      begin
        ShowMessage('Teklif basligi pasif.');
        Exit;
      end;

      if not HedefKalem.Active then
      begin
        ShowMessage('Teklif kalemleri pasif.');
        Exit;
      end;

      if not Assigned(
        HedefBaslik.FindField('BLCRKODU')
      ) then
      begin
        ShowMessage('Hedef cari alani yok.');
        Exit;
      end;

      if HedefBaslik.FieldByName(
        'BLCRKODU'
      ).AsInteger <> CariId then
      begin
        ShowMessage(
          'Kaynak ve hedef cari farkli.'
        );
        Exit;
      end;

      if not HedefKalem.IsEmpty then
      begin
        ShowMessage(
          'Teklif kalemleri bos degil.'
        );
        Exit;
      end;


      { BASLIGI DOLDUR }

      if not (
        HedefBaslik.State in [dsEdit, dsInsert]
      ) then
        HedefBaslik.Edit;

      S2T_BaslikKopyala(
        KaynakBaslik,
        HedefBaslik
      );


      { KALEMLERI DOLDUR }

      KaynakKalem.First;

      while not KaynakKalem.Eof do
      begin
        HedefKalem.Append;

        S2T_KalemKopyala(
          KaynakKalem,
          HedefKalem
        );

        HedefKalem.Post;

        KaynakKalem.Next;
      end;

      { BASARI MESAJI GOSTERILMEZ }

    except
      ShowMessage(
        'Teklife aktarim sirasinda hata.' +
        #13#10 +
        'Hedefte kismi veri olabilir.' +
        #13#10 +
        'Kontrol etmeden kaydetmeyin.'
      );
    end;

  finally
    S2T_Calisiyor := False;
  end;
end;


procedure S2T_ButonOlustur;
var
  B: TToolButton;
begin
  if Assigned(
    ToolBar1.FindComponent('BB_SiparisTeklif')
  ) then Exit;

  B := TToolButton.Create(ToolBar1);
  B.Parent := ToolBar1;
  B.Name := 'BB_SiparisTeklif';
  B.Caption := 'Teklife Aktar';
  B.ImageIndex := 58;

  SetEventMethod(
    B,
    'OnClick',
    'S2T_TeklifeAktarClick'
  );
end;

{ ----- offset 8567  OnActivate ----- }
begin
SRV_ButonOlustur;

{ ----- offset 8656  GENELSCRIPT ----- }
{ ============================================= }
{ WOLVOX 9 - ALINAN SIPARIS -> SERVIS FISI     }
{ MANUEL CARI BUL ILE AKTARIM                  }
{ ============================================= }

var
  SRV_Calisiyor: Boolean;


{ ============================================= }
{ ALAN KOPYALAMA                               }
{ ============================================= }

procedure SRV_AlanKopyala(
  Kaynak: TDataSet;
  Hedef: TDataSet;
  Alan: String;
  Tip: Integer
);
var
  KF, HF: TField;
begin
  KF := Kaynak.FindField(Alan);
  HF := Hedef.FindField(Alan);

  if not Assigned(KF) then Exit;
  if not Assigned(HF) then Exit;
  if KF.IsNull then Exit;
  if HF.ReadOnly then Exit;

  case Tip of
    0: HF.AsString := KF.AsString;
    1: HF.AsInteger := KF.AsInteger;
    2: HF.AsFloat := KF.AsFloat;
  end;
end;


procedure SRV_AlanListesiKopyala(
  Kaynak: TDataSet;
  Hedef: TDataSet;
  Alanlar: String;
  Tip: Integer
);
var
  P: Integer;
  Alan: String;
begin
  while Alanlar <> '' do
  begin
    P := Pos('|', Alanlar);

    if P > 0 then
    begin
      Alan := Copy(Alanlar, 1, P - 1);
      Delete(Alanlar, 1, P);
    end
    else
    begin
      Alan := Alanlar;
      Alanlar := '';
    end;

    if Alan <> '' then
      SRV_AlanKopyala(
        Kaynak, Hedef, Alan, Tip
      );
  end;
end;


{ ============================================= }
{ BASLIK ALANLARI                              }
{ ============================================= }

procedure SRV_BaslikKopyala(
  Kaynak: TDataSet;
  Hedef: TDataSet
);
begin
  SRV_AlanListesiKopyala(
    Kaynak, Hedef,
    'ACIKLAMA|OZEL_KODU|GRUBU|' +
    'ADRESI|CEP_TEL|TICARI_UNVANI|' +
    'ADI_SOYADI|VERGI_NO|' +
    'VERGI_DAIRESI|TEL1|FAKS|' +
    'ILI|ILCESI|SUBE_KODU|' +
    'DOVIZ_BIRIMI',
    0
  );

  SRV_AlanListesiKopyala(
    Kaynak, Hedef,
    'KUL_STOK_FIYATI|KDV_DURUMU|' +
    'DOVIZ_KULLAN|KPBDVZ|' +
    'ISK_KUL_CARI|ISK_KUL_STOK|' +
    'ISK_KUL_1|ISK_KUL_2|ISK_KUL_3',
    1
  );

  SRV_AlanListesiKopyala(
    Kaynak, Hedef,
    'KDV_ORANI|ISK_ORAN_CARI|' +
    'ISK_TUTAR_CARI|ISK_TUTAR_STOK|' +
    'ISK_ORAN_1|ISK_TUTAR_1|' +
    'ISK_ORAN_2|ISK_TUTAR_2|' +
    'ISK_ORAN_3|ISK_TUTAR_3',
    2
  );
end;


{ ============================================= }
{ SIPARIS KALEMLERI                            }
{ ============================================= }

procedure SRV_KalemKopyala(
  Kaynak: TDataSet;
  Hedef: TDataSet
);
begin
  SRV_AlanListesiKopyala(
    Kaynak, Hedef,
    'STOKKODU|STOK_ADI|BARKODU|' +
    'BIRIMI|BIRIMI_2|' +
    'DEPO_ADI|DOVIZ_BIRIMI|' +
    'OZEL_KODU|ANA_STOKKODU|' +
    'EKBILGI_1|EKBILGI_2|' +
    'EKBILGI_3|EKBILGI_4',
    0
  );

  SRV_AlanListesiKopyala(
    Kaynak, Hedef,
    'BLSTKODU|BLHZMKODU|' +
    'KDV_DURUMU|KPBDVZ|SIRA_NO',
    1
  );

  SRV_AlanListesiKopyala(
    Kaynak, Hedef,
    'MIKTARI|MIKTARI_2|' +
    'BIRIM_CARPANI|' +
    'KPB_FIYATI|KPB_KDV_HARICFY|' +
    'KPB_ARA_TUTAR|' +
    'DVZ_FIYATI|DVZ_KDV_HARICFY|' +
    'DVZ_ARA_TUTAR|' +
    'KDV_ORANI|KDV_TUTARI|' +
    'KPB_TOPLAM_TUTAR|' +
    'KPB_KDVLI_TUTAR|' +
    'DVZ_TOPLAM_TUTAR|' +
    'DVZ_KDVLI_TUTAR|' +
    'ISK_ORAN_CARI|ISK_TUTAR_CARI|' +
    'ISK_ORAN_STOK|ISK_TUTAR_STOK|' +
    'ISK_ORAN_1|ISK_TUTAR_1|' +
    'ISK_ORAN_2|ISK_TUTAR_2|' +
    'ISK_ORAN_3|ISK_TUTAR_3|' +
    'KPB_IND_FIYAT|KPB_IND_TUTAR|' +
    'DVZ_IND_FIYAT|DVZ_IND_TUTAR',
    2
  );
end;


{ ============================================= }
{ SERVIS FORMU DATASET BUL                     }
{ ============================================= }

function SRV_DatasetBul(
  F: TForm;
  Ad: String
): TDataSet;
var
  C: TComponent;
begin
  Result := nil;

  if not Assigned(F) then Exit;

  C := F.FindComponent(Ad);

  if Assigned(C) then
  begin
    if C is TDataSet then
      Result := TDataSet(C);
  end;
end;


{ ============================================= }
{ WOLVOX CARI BUL                              }
{ ============================================= }

function SRV_CariBulCalistir(
  F: TForm
): Boolean;
var
  C: TComponent;
begin
  Result := False;

  if not Assigned(F) then Exit;

  C := F.FindComponent('CariBul');

  if not Assigned(C) then Exit;

  if not (C is TAction) then Exit;

  TAction(C).Execute;

  Result := True;
end;


{ ============================================= }
{ ANA AKTARIM                                  }
{ ============================================= }

procedure SRV_ServiseAktarClick(Sender: TObject);
var
  KaynakBaslik: TDataSet;
  KaynakKalem: TDataSet;

  HedefForm: TForm;
  HedefBaslik: TDataSet;
  HedefKalem: TDataSet;

  CariId: Integer;
begin
  if SRV_Calisiyor then Exit;

  SRV_Calisiyor := True;

  try
    try

      { KAYNAK SIPARIS }

      KaynakBaslik := Siparis_S.DataSet;
      KaynakKalem := SipHr_S.DataSet;

      if not Assigned(KaynakBaslik) then
      begin
        ShowMessage('Siparis basligi bulunamadi.');
        Exit;
      end;

      if not Assigned(KaynakKalem) then
      begin
        ShowMessage('Siparis kalemleri bulunamadi.');
        Exit;
      end;

      if not KaynakBaslik.Active then
      begin
        ShowMessage('Siparis basligi pasif.');
        Exit;
      end;

      if not KaynakKalem.Active then
      begin
        ShowMessage('Siparis kalemleri pasif.');
        Exit;
      end;

      if KaynakKalem.IsEmpty then
      begin
        ShowMessage('Sipariste kalem yok.');
        Exit;
      end;

      if not Assigned(
        KaynakBaslik.FindField('BLCRKODU')
      ) then
      begin
        ShowMessage(
          'Siparis cari alani bulunamadi.'
        );
        Exit;
      end;

      CariId :=
        KaynakBaslik.FieldByName(
          'BLCRKODU'
        ).AsInteger;

      if CariId <= 0 then
      begin
        ShowMessage('Kaynak cari gecersiz.');
        Exit;
      end;


      { SERVIS FISINI AC }

      HedefForm := FormGosterPS(
        'TK_ServisF',
        True,
        False,
        0,
        True
      );

      if not Assigned(HedefForm) then
      begin
        ShowMessage(
          'Servis fisi acilamadi.'
        );
        Exit;
      end;


      { SERVIS DATASETLERINI BUL }

      HedefBaslik := SRV_DatasetBul(
        HedefForm,
        'Servis_Ds'
      );

      HedefKalem := SRV_DatasetBul(
        HedefForm,
        'ServisHr_Ds'
      );

      if not Assigned(HedefBaslik) then
      begin
        ShowMessage(
          'Servis_Ds bulunamadi.'
        );
        Exit;
      end;

      if not Assigned(HedefKalem) then
      begin
        ShowMessage(
          'ServisHr_Ds bulunamadi.'
        );
        Exit;
      end;


      { DOLU HEDEF KORUMASI }

      if HedefBaslik.Active then
      begin
        if not HedefBaslik.IsEmpty then
        begin
          if Assigned(
            HedefBaslik.FindField('BLCRKODU')
          ) then
          begin
            if HedefBaslik.FieldByName(
              'BLCRKODU'
            ).AsInteger > 0 then
            begin
              ShowMessage(
                'Servis fisinde cari mevcut.' +
                #13#10 +
                'Aktarim durduruldu.'
              );
              Exit;
            end;
          end;
        end;
      end;

      if HedefKalem.Active then
      begin
        if not HedefKalem.IsEmpty then
        begin
          ShowMessage(
            'Servis fisinde hareket mevcut.' +
            #13#10 +
            'Aktarim durduruldu.'
          );
          Exit;
        end;
      end;


      { MANUEL CARI SECIMI }

      if not SRV_CariBulCalistir(
        HedefForm
      ) then
      begin
        ShowMessage(
          'Wolvox CariBul eylemi bulunamadi.'
        );
        Exit;
      end;


      { SECILEN CARIYI DOGRULA }

      if not HedefBaslik.Active then
      begin
        ShowMessage(
          'Servis basligi pasif.'
        );
        Exit;
      end;

      if not Assigned(
        HedefBaslik.FindField('BLCRKODU')
      ) then
      begin
        ShowMessage(
          'Servis cari alani bulunamadi.'
        );
        Exit;
      end;

      if HedefBaslik.FieldByName(
        'BLCRKODU'
      ).AsInteger <> CariId then
      begin
        ShowMessage(
          'Servis fisinde farkli cari secildi.' +
          #13#10 +
          'Aktarim durduruldu.'
        );
        Exit;
      end;


      { HAREKETLERI DOGRULA }

      if not HedefKalem.Active then
      begin
        ShowMessage(
          'Servis hareketleri pasif.'
        );
        Exit;
      end;

      if not HedefKalem.IsEmpty then
      begin
        ShowMessage(
          'Servis fisinde kalem mevcut.'
        );
        Exit;
      end;


      { SERVIS BASLIGINI DOLDUR }

      if not (
        HedefBaslik.State in [dsEdit, dsInsert]
      ) then
        HedefBaslik.Edit;

      SRV_BaslikKopyala(
        KaynakBaslik,
        HedefBaslik
      );


      { SIPARIS KALEMLERINI AKTAR }

      KaynakKalem.First;

      while not KaynakKalem.Eof do
      begin
        HedefKalem.Append;

        SRV_KalemKopyala(
          KaynakKalem,
          HedefKalem
        );

        HedefKalem.Post;

        KaynakKalem.Next;
      end;

      { BASARILI AKTARIMDA MESAJ YOK }

    except
      ShowMessage(
        'Servis aktariminda hata olustu.' +
        #13#10 +
        'Kismi veri olusmus olabilir.' +
        #13#10 +
        'Kontrol etmeden kaydetmeyin.'
      );
    end;

  finally
    SRV_Calisiyor := False;
  end;
end;


{ ============================================= }
{ SERVIS FISINE AKTAR BUTONU                   }
{ ============================================= }

procedure SRV_ButonOlustur;
var
  B: TToolButton;
begin
  if Assigned(
    ToolBar1.FindComponent('BB_SiparisServis')
  ) then Exit;

  B := TToolButton.Create(ToolBar1);
  B.Parent := ToolBar1;

  B.Name := 'BB_SiparisServis';
  B.Caption := 'Servis Fisine Aktar';
  B.ImageIndex := 58;

  SetEventMethod(
    B,
    'OnClick',
    'SRV_ServiseAktarClick'
  );
end;
