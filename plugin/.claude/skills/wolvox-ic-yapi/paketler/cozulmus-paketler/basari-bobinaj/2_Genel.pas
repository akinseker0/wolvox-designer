{ ================================================================
  PAKET : 2_Genel
  FORM  : ['TK_TeklifF']
  OLAY  : ['AfterEdit', 'BeforePost']
  (BASARI BOBINAJ - WOLVOX9_SIRKET.SCRIPT - salt-okunur cozuldu)
  ================================================================ }

{ ----- offset 114  TK_TeklifF ----- }
begin
  bOldServisId := T

{ ----- offset 202  AfterEdit ----- }
 begin
  bOldServisId := Teklif_Ds.Fieldbyname('OZELALANTANIM_144').AsInteger;

{ ----- offset 340  BeforePost ----- }
 begin  
    
 
   if Teklif_Ds.Fieldbyname('OZELALANTANIM_144').AsInteger > 0 then
   begin //guncen servis fisini güncelle
     SQLCalistir1(Wolvox_DB, 
        Format('UPDATE SERVIS SET OZELALANTANIM_143=1 WHERE BLKODU=%d',
        [Teklif_Ds.Fieldbyname('OZELALANTANIM_144').AsInteger]), 0); 
        Teklif_Ds.Fieldbyname('TEKLIF_TURU').AsInteger:= 1;                                          
   end;

   if (bOldServisId > 0) And (bOldServisId <> Teklif_Ds.Fieldbyname('OZELALANTANIM_144').AsInteger) then
   begin //eski servis fişini guncelle
     SQLCalistir1(Wolvox_DB, 
        Format('UPDATE SERVIS SET OZELALANTANIM_143=0 WHERE BLKODU=%d', 
        [bOldServisId]), 0); 
        Teklif_Ds.Fieldbyname('TEKLIF_TURU').AsInteger:= 1;                                          
   end;
