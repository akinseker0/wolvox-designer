// Kaynak: fatura_sevkadresisecimi.asspack
// PAKET_ADI: Sevk Adres Seçimi | FORM: TK_FaturaF | KORUMA: 0
// CompBaseName: ['TK_FaturaF'] | EventName: ['OnClick', 'OnExecute']

// ===== AfterScript =====
var        
  bQuery    : TAsAdQuery;
  bOldEvent : TFieldNotifyEvent;  
  
begin
  Try
    bQuery := TAsAdQuery(QueryCreate(Wolvox_DB, Format('SELECT * FROM CARI_ADRES WHERE BLMASKODU=%d ORDER BY TANIMI', [Fatura_Ds.FieldByName('BLCRKODU').AsLargeInt])));

    if bQuery.FieldByName('BLKODU').AsLargeInt > 0 Then
    Begin
      Fatura_Ds.Edit;
        bOldEvent := Fatura_Ds.FieldByName('SEVK_BLKODU').OnChange;
        Fatura_Ds.FieldByName('SEVK_BLKODU').OnChange    := Nil;
        Fatura_Ds.FieldByName('SEVK_BLKODU').AsLargeInt  := bQuery.FieldByName('BLKODU').AsLargeInt;
        Fatura_Ds.FieldByName('SEVK_BLKODU').OnChange    := bOldEvent;
        Fatura_Ds.FieldByName('SEVK_TANIMI').AsString    := bQuery.FieldByName('TANIMI').AsString;
        Fatura_Ds.FieldByName('SEVK_YETKILISI').AsString := bQuery.FieldByName('YETKILI').AsString;
        Fatura_Ds.FieldByName('SEVK_ADRESI').AsString    := bQuery.FieldByName('ADRESI').AsString;
        Fatura_Ds.FieldByName('SEVK_ILI').AsString       := bQuery.FieldByName('ILI').AsString;
        Fatura_Ds.FieldByName('SEVK_ILCESI').AsString    := bQuery.FieldByName('ILCESI').AsString;
        Fatura_Ds.FieldByName('SEVK_ULKESI').AsString    := bQuery.FieldByName('ULKESI').AsString;
        Fatura_Ds.FieldByName('SEVK_TEL').AsString       := bQuery.FieldByName('TEL').AsString;

        if Fatura_Ds.FindField('EFATURA_POSTA_KUTUSU') <> nil then
          Fatura_Ds.FieldByName('EFATURA_POSTA_KUTUSU').AsString := bQuery.FieldByName('EFATURA_POSTA_KUTUSU').AsString;
    End;
Finally
    FreeAndNil(bQuery);
  End;

// ===== AfterScript =====
var        
  bQuery    : TAsAdQuery;
  bOldEvent : TFieldNotifyEvent;  
  
begin
  Try
    bQuery := TAsAdQuery(QueryCreate(Wolvox_DB, Format('SELECT * FROM CARI_ADRES WHERE BLMASKODU=%d ORDER BY TANIMI', [Fatura_Ds.FieldByName('BLCRKODU').AsLargeInt])));
  
    if bQuery.FieldByName('BLKODU').AsLargeInt > 0 Then
    Begin
      Fatura_Ds.Edit;
        bOldEvent := Fatura_Ds.FieldByName('SEVK_BLKODU').OnChange;
        Fatura_Ds.FieldByName('SEVK_BLKODU').OnChange    := Nil;
        Fatura_Ds.FieldByName('SEVK_BLKODU').AsLargeInt  := bQuery.FieldByName('BLKODU').AsLargeInt;
        Fatura_Ds.FieldByName('SEVK_BLKODU').OnChange    := bOldEvent;
        Fatura_Ds.FieldByName('SEVK_TANIMI').AsString    := bQuery.FieldByName('TANIMI').AsString;
        Fatura_Ds.FieldByName('SEVK_YETKILISI').AsString := bQuery.FieldByName('YETKILI').AsString;
        Fatura_Ds.FieldByName('SEVK_ADRESI').AsString    := bQuery.FieldByName('ADRESI').AsString;
        Fatura_Ds.FieldByName('SEVK_ILI').AsString       := bQuery.FieldByName('ILI').AsString;
        Fatura_Ds.FieldByName('SEVK_ILCESI').AsString    := bQuery.FieldByName('ILCESI').AsString;
        Fatura_Ds.FieldByName('SEVK_ULKESI').AsString    := bQuery.FieldByName('ULKESI').AsString;
        Fatura_Ds.FieldByName('SEVK_TEL').AsString       := bQuery.FieldByName('TEL').AsString;

        if Fatura_Ds.FindField('EFATURA_POSTA_KUTUSU') <> nil then
          Fatura_Ds.FieldByName('EFATURA_POSTA_KUTUSU').AsString := bQuery.FieldByName('EFATURA_POSTA_KUTUSU').AsString;
    End;
  Finally
    FreeAndNil(bQuery);
  End;
