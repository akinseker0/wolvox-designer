{ ================================================================
  PAKET : 1_Genel
  FORM  : ['TK_ServisF', 'TF_SqlRaporFormPSF']
  OLAY  : ['OnStart', 'AfterOpen']
  (BASARI BOBINAJ - WOLVOX9_SIRKET.SCRIPT - salt-okunur cozuldu)
  ================================================================ }

{ ----- offset 197  OnStart ----- }
var
  bToolBtnOnay : TToolButton;
  
begin
 
  bToolBtnOnay            := TToolButton.Create(ToolBar1);
  bToolBtnOnay.Parent     := ToolBar1;
  bToolBtnOnay.Caption    := 'Teklife Aktar';
  bToolBtnOnay.ImageIndex := 58;
  SetEventMethod(bToolBtnOnay, 'OnClick', 'BtnOnaylaClick');

  IntField:= TStringField.Create(Servis_Ds); 
  IntField.FieldName:= 'SCR_YETKILI';
  IntField.Size:= 25;
  IntField.DataSet:= Servis_Ds;
  DBComboBox1:=  TDBComboBox.CReate(self);
  DBComboBox1.Parent:= TabCARI;  
  DBComboBox1.DataField:= 'SCR_YETKILI';
  DBComboBox1.DataSource:= Servis_S;
  DBComboBox1.SetBounds(107,160,155,21);
  
  SetEventMethod(DBComboBox1, 'OnDropDown', 'DBComboBoxDropDown')
 // SetEventMethod(DBComboBox1, 'OnChange', 'DBComboBoxOnEnter')
  SetEventMethod(IntField, 'OnChange', 'SCR_YETKILISI_OnChange')
   
  EditLabel:= TLabel.Create(self);
  EditLabel.Parent := TabCARI;
  EditLabel.Caption:= 'Şubesi';
  EditLabel.AutoSize := False;
  EditLabel.Layout := tlCenter;
  EditLabel.Alignment :=taRightJustify;
  EditLabel.SetBounds(6,160,95,21)

{ ----- offset 1361  AfterOpen ----- }
 begin

  if(Servis_DsBLKODU.AsString='') then LabelAdresAyarla;

{ ----- offset 1886  GENELSCRIPT ----- }
var
  K_TeklifF: TForm;
  TekHr_Ds: TDataSet;
  Teklif_Ds: TDataSet;
  IntField : TStringField;
  DBComboBox1:  TDBComboBox; 
  EditLabel: TLabel;



procedure BtnOnaylaClick(Sender: TObject);
begin
    K_TeklifF:= FormGosterPS('TK_TeklifF',True, False, 0, True);    
    ExecEvent(K_TeklifF, 'CariBulAktar', [Servis_DsBLCRKODU.AsInteger]);        
    TekHr_Ds:= TDataSet(K_TeklifF.FindComponent('TekHr_Ds'));
    Teklif_Ds:= TDataSet(K_TeklifF.FindComponent('Teklif_Ds'));
    
    Teklif_Ds.Edit;
    Teklif_Ds.Fieldbyname('OZELALANTANIM_121').AsString:= Servis_Ds.Fieldbyname('OZELALANTANIM_87').AsString;
    Teklif_Ds.Fieldbyname('OZELALANTANIM_122').AsString:= Servis_Ds.Fieldbyname('OZELALANTANIM_88').AsString;
    Teklif_Ds.Fieldbyname('OZELALANTANIM_123').AsString:= Servis_Ds.Fieldbyname('OZELALANTANIM_89').AsString;
    Teklif_Ds.Fieldbyname('OZELALANTANIM_124').AsString:= Servis_Ds.Fieldbyname('OZELALANTANIM_90').AsString;
    Teklif_Ds.Fieldbyname('OZELALANTANIM_125').AsString:= Servis_Ds.Fieldbyname('OZELALANTANIM_91').AsString;
    Teklif_Ds.Fieldbyname('OZELALANTANIM_126').AsString:= Servis_Ds.Fieldbyname('OZELALANTANIM_99').AsString;
    Teklif_Ds.Fieldbyname('OZELALANTANIM_119').AsFloat:= Servis_Ds.Fieldbyname('OZELALANTANIM_10').AsFloat;
    Teklif_Ds.Fieldbyname('OZELALANTANIM_120').AsString:= Servis_Ds.Fieldbyname('OZELALANTANIM_51').AsString;
    Teklif_Ds.Fieldbyname('OZELALANTANIM_128').AsString:= Servis_DsSERVIS_NO.AsString;
    Teklif_Ds.Fieldbyname('OZELALANTANIM_144').AsString:= Servis_DsBLKODU.AsString;
    Teklif_Ds.Fieldbyname('TEKLIF_TURU').AsInteger:= 1;
    Teklif_Ds.Fieldbyname('GRUBU').AsString:= Servis_DsGRUBU.AsString;
    Teklif_Ds.Fieldbyname('ADRESI').AsString:= Servis_DsADRESI.AsString;
    Teklif_Ds.Fieldbyname('CEP_TEL').AsString:= Servis_DsCEP_TEL.AsString;
    Teklif_Ds.Fieldbyname('TICARI_UNVANI').AsString:= Servis_DsTICARI_UNVANI.AsString;
    Teklif_Ds.Fieldbyname('ADI_SOYADI').AsString:= Servis_DsADI_SOYADI.AsString;
    Teklif_Ds.Fieldbyname('VERGI_NO').AsString:= Servis_DsVERGI_NO.AsString;
    Teklif_Ds.Fieldbyname('VERGI_DAIRESI').AsString:= Servis_DsVERGI_DAIRESI.AsString;
    Teklif_Ds.Fieldbyname('TEL1').AsString:= Servis_DsTEL1.AsString;
    Teklif_Ds.Fieldbyname('FAKS').AsString:= Servis_DsFAKS.AsString;
    Teklif_Ds.Fieldbyname('ILI').AsString:= Servis_DsILI.AsString;
    Teklif_Ds.Fieldbyname('ILCESI').AsString:= Servis_DsILCESI.AsString;
    Teklif_Ds.Fieldbyname('ACIKLAMA').AsString:= Servis_DsACIKLAMA.AsString;
    Teklif_Ds.Fieldbyname('OZEL_KODU').AsString:= Servis_DsOZEL_KODU.AsString;
    Teklif_Ds.Fieldbyname('GECERLILIK_TARIHI').AsDateTime:= Servis_DsGECERLILIK_TARIHI.AsDateTime;
    Teklif_Ds.Fieldbyname('KUL_STOK_FIYATI').AsInteger:= Servis_DsKUL_STOK_FIYATI.AsInteger;
    Teklif_Ds.Fieldbyname('KDV_DURUMU').AsInteger:= Servis_DsKDV_DURUMU.AsInteger;
    Teklif_Ds.Fieldbyname('KDV_ORANI').AsFloat:= Servis_DsKDV_ORANI.AsFloat;
    Teklif_Ds.Fieldbyname('DOVIZ_KULLAN').AsInteger:= Servis_DsDOVIZ_KULLAN.AsInteger;
    Teklif_Ds.Fieldbyname('DOVIZ_BIRIMI').AsString:= Servis_DsDOVIZ_BIRIMI.AsString;
    Teklif_Ds.Fieldbyname('KPBDVZ').AsInteger:= Servis_DsKPBDVZ.AsInteger;   
    Teklif_Ds.Fieldbyname('OZELALANTANIM_129').AsDateTime:= Servis_DsGELIS_TARIHI.AsDateTime;
    Teklif_Ds.Fieldbyname('OZELALANTANIM_130').AsString:= Servis_DsGELIS_PERSONEL.AsString;
    Teklif_Ds.Fieldbyname('OZELALANTANIM_131').AsString:= Servis_DsGELIS_MUSTERI.AsString;
    Teklif_Ds.Fieldbyname('OZELALANTANIM_132').AsDateTime:= Servis_DsTESLIM_TARIHI.AsDateTime;
    Teklif_Ds.Fieldbyname('OZELALANTANIM_133').AsString:= Servis_DsTESLIM_PERSONEL.AsString;
    Teklif_Ds.Fieldbyname('OZELALANTANIM_134').AsString:= Servis_DsTESLIM_MUSTERI.AsString;
    Teklif_Ds.Fieldbyname('OZELALANTANIM_135').AsString:= Servis_DsMUSTERI_ARIZA.AsString;
    Teklif_Ds.Fieldbyname('OZELALANTANIM_136').AsString:= Servis_DsMUSTERI_ARIZA_NOTU.AsString;
    Teklif_Ds.Fieldbyname('PAZ_DURUMU').AsInteger:= Servis_DsPAZ_DURUMU.AsInteger;
    Teklif_Ds.Fieldbyname('PAZ_PERSONEL').AsString:= Servis_DsPAZ_PERSONEL.AsString; 
    Teklif_Ds.Fieldbyname('PAZ_PERS_BLKODU').AsInteger:= Servis_DsPAZ_PERS_BLKODU.AsInteger;
    Teklif_Ds.Fieldbyname('PAZ_ISC_ORANI').AsFloat:= Servis_DsPAZ_ISC_ORANI.AsFloat;
    Teklif_Ds.Fieldbyname('PAZ_URUN_ORANI').AsFloat:= Servis_DsPAZ_URUN_ORANI.AsFloat;    
    Teklif_Ds.Fieldbyname('OZELALANTANIM_138').AsString:= Servis_DsURUN_ADI.AsString;
    Teklif_Ds.Fieldbyname('OZELALANTANIM_139').AsString:= Servis_DsMARKASI.AsString;
    Teklif_Ds.Fieldbyname('OZELALANTANIM_140').AsString:= Servis_DsMODELI.AsString;
    Teklif_Ds.Fieldbyname('OZELALANTANIM_141').AsString:= Servis_DsSERI_NO.AsString;
    Teklif_Ds.Fieldbyname('OZELALANTANIM_142').AsString:= Servis_DsEK_PARCALAR.AsString;
    Teklif_Ds.Fieldbyname('SUBE_KODU').AsString:= Servis_DsSUBE_KODU.AsString;
    Teklif_Ds.Fieldbyname('ISK_KUL_CARI').AsInteger:= Servis_DsISK_KUL_CARI.AsInteger; 
    Teklif_Ds.Fieldbyname('ISK_ORAN_CARI').AsFloat:= Servis_DsISK_ORAN_CARI.AsFloat;
    Teklif_Ds.Fieldbyname('ISK_TUTAR_CARI').AsFloat:= Servis_DsISK_TUTAR_CARI.AsFloat;
    Teklif_Ds.Fieldbyname('ISK_KUL_STOK').AsInteger:= Servis_DsISK_KUL_STOK.AsInteger; 
    Teklif_Ds.Fieldbyname('ISK_TUTAR_STOK').AsFloat:= Servis_DsISK_TUTAR_STOK.AsFloat;    
    Teklif_Ds.Fieldbyname('ISK_KUL_1').AsInteger:= Servis_DsISK_KUL_1.AsInteger; 
    Teklif_Ds.Fieldbyname('ISK_ORAN_1').AsFloat:= Servis_DsISK_ORAN_1.AsFloat;
    Teklif_Ds.Fieldbyname('ISK_TUTAR_1').AsFloat:= Servis_DsISK_TUTAR_1.AsFloat;    
    Teklif_Ds.Fieldbyname('ISK_KUL_2').AsInteger:= Servis_DsISK_KUL_2.AsInteger; 
    Teklif_Ds.Fieldbyname('ISK_ORAN_2').AsFloat:= Servis_DsISK_ORAN_2.AsFloat;
    Teklif_Ds.Fieldbyname('ISK_TUTAR_2').AsFloat:= Servis_DsISK_TUTAR_2.AsFloat;    
    Teklif_Ds.Fieldbyname('ISK_KUL_3').AsInteger:= Servis_DsISK_KUL_3.AsInteger; 
    Teklif_Ds.Fieldbyname('ISK_ORAN_3').AsFloat:= Servis_DsISK_ORAN_3.AsFloat;
    Teklif_Ds.Fieldbyname('ISK_TUTAR_3').AsFloat:= Servis_DsISK_TUTAR_CARI_DVZ.AsFloat;
    Teklif_Ds.Fieldbyname('ISK_TUTAR_CARI_DVZ').AsFloat:= Servis_DsISK_TUTAR_CARI_DVZ.AsFloat;
    Teklif_Ds.Fieldbyname('ISK_TUTAR_STOK_DVZ').AsFloat:= Servis_DsISK_TUTAR_STOK_DVZ.AsFloat;
    Teklif_Ds.Fieldbyname('ISK_TUTAR_1_DVZ').AsFloat:= Servis_DsISK_TUTAR_1_DVZ.AsFloat;
    Teklif_Ds.Fieldbyname('ISK_TUTAR_2_DVZ').AsFloat:= Servis_DsISK_TUTAR_2_DVZ.AsFloat;
    Teklif_Ds.Fieldbyname('ISK_TUTAR_3_DVZ').AsFloat:= Servis_DsISK_TUTAR_3_DVZ.AsFloat;
    Teklif_Ds.Fieldbyname('ISK_KUL_OZEL').AsInteger:= Servis_DsISK_KUL_OZEL.AsInteger; 
    Teklif_Ds.Fieldbyname('ISK_TUTAR_OZEL').AsFloat:= Servis_DsISK_TUTAR_OZEL.AsFloat; 
    Teklif_Ds.Fieldbyname('ISK_TUTAR_OZEL_DVZ').AsFloat:= Servis_DsISK_TUTAR_OZEL_DVZ.AsFloat;
    Teklif_Ds.Fieldbyname('ISK_KUL_ALT').AsInteger:= Servis_DsISK_KUL_ALT.AsInteger; 
    Teklif_Ds.Fieldbyname('ISK_ORAN_ALT').AsFloat:= Servis_DsISK_ORAN_ALT.AsFloat; 
    Teklif_Ds.Fieldbyname('ISK_TUTAR_ALT1').AsFloat:= Servis_DsISK_TUTAR_ALT1.AsFloat;
    Teklif_Ds.Fieldbyname('ISK_TUTAR_ALT1_DVZ').AsFloat:= Servis_DsISK_TUTAR_ALT1_DVZ.AsFloat;
    Teklif_Ds.Fieldbyname('ISK_TUTAR_ALT2').AsFloat:= Servis_DsISK_TUTAR_ALT2.AsFloat;
    Teklif_Ds.Fieldbyname('ISK_TUTAR_ALT2_DVZ').AsFloat:= Servis_DsISK_TUTAR_ALT2_DVZ.AsFloat;
     
                          
    

    
    ServisHr_Ds.First;                                   
    while Not ServisHr_Ds.Eof do           
    begin
      TekHr_Ds.Append;
        TekHr_Ds.Fieldbyname('BLSTKODU').AsInteger:= ServisHr_DsBLSTKODU.AsInteger;
        TekHr_Ds.Fieldbyname('STOK_ADI').AsString:= ServisHr_DsSTOK_ADI.AsString;
        TekHr_Ds.Fieldbyname('STOKKODU').AsString:= ServisHr_DsSTOKKODU.AsString;
        TekHr_Ds.Fieldbyname('BIRIMI').AsString:= ServisHr_DsBIRIMI.AsString;
        TekHr_Ds.Fieldbyname('BARKODU').AsString:= ServisHr_DsBARKODU.AsString;
        TekHr_Ds.Fieldbyname('DEPO_ADI').AsString:= ServisHr_DsDEPO_ADI.AsString;
        TekHr_Ds.Fieldbyname('KPB_FIYATI').AsFloat:= ServisHr_DsKPB_FIYATI.AsFloat;
        TekHr_Ds.Fieldbyname('MIKTARI').AsFloat:= ServisHr_DsMIKTARI.AsFloat;
        TekHr_Ds.Fieldbyname('MIKTARI_2').AsFloat:= ServisHr_DsMIKTARI_2.AsFloat;
        TekHr_Ds.Fieldbyname('BIRIMI').AsString:= ServisHr_DsBIRIMI.AsString;
        TekHr_Ds.Fieldbyname('BIRIMI_2').AsString:= ServisHr_DsBIRIMI_2.AsString;
        TekHr_Ds.Fieldbyname('KPB_KDV_HARICFY').AsFloat:= ServisHr_DsKPB_KDV_HARICFY.AsFloat;
        TekHr_Ds.Fieldbyname('KPB_ARA_TUTAR').AsFloat:= ServisHr_DsKPB_ARA_TUTAR.AsFloat;
        TekHr_Ds.Fieldbyname('DVZ_FIYATI').AsFloat:= ServisHr_DsDVZ_FIYATI.AsFloat;
        TekHr_Ds.Fieldbyname('DVZ_KDV_HARICFY').AsFloat:= ServisHr_DsDVZ_KDV_HARICFY.AsFloat;
        TekHr_Ds.Fieldbyname('DVZ_ARA_TUTAR').AsFloat:= ServisHr_DsDVZ_ARA_TUTAR.AsFloat;
        TekHr_Ds.Fieldbyname('DOVIZ_BIRIMI').AsString:= ServisHr_DsDOVIZ_BIRIMI.AsString;
        TekHr_Ds.Fieldbyname('BIRIM_CARPANI').AsFloat:= ServisHr_DsBIRIM_CARPANI.AsFloat;
        TekHr_Ds.Fieldbyname('KDV_DURUMU').AsInteger:= ServisHr_DsKDV_DURUMU.AsInteger;
        TekHr_Ds.Fieldbyname('KDV_ORANI').AsFloat:= ServisHr_DsKDV_ORANI.AsFloat;
        TekHr_Ds.Fieldbyname('KDV_TUTARI').AsFloat:= ServisHr_DsKDV_TUTARI.AsFloat;
        TekHr_Ds.Fieldbyname('KPB_TOPLAM_TUTAR').AsFloat:= ServisHr_DsKPB_TOPLAM_TUTAR.AsFloat;  
        TekHr_Ds.Fieldbyname('KPB_KDVLI_TUTAR').AsFloat:= ServisHr_DsKPB_KDVLI_TUTAR.AsFloat;
        TekHr_Ds.Fieldbyname('DVZ_TOPLAM_TUTAR').AsFloat:= ServisHr_DsDVZ_TOPLAM_TUTAR.AsFloat;
        TekHr_Ds.Fieldbyname('DVZ_KDVLI_TUTAR').AsFloat:= ServisHr_DsDVZ_KDVLI_TUTAR.AsFloat;
        TekHr_Ds.Fieldbyname('MUH_KODU_GENEL').AsString:= ServisHr_DsMUH_KODU_GENEL.AsString;
        TekHr_Ds.Fieldbyname('OZEL_KODU').AsString:= ServisHr_DsOZEL_KODU.AsString;
        TekHr_Ds.Fieldbyname('EKBILGI_1').AsString:= ServisHr_DsEKBILGI_1.AsString;
        TekHr_Ds.Fieldbyname('EKBILGI_2').AsString:= ServisHr_DsEKBILGI_2.AsString;
        TekHr_Ds.Fieldbyname('EKBILGI_3').AsString:= ServisHr_DsEKBILGI_3.AsString;
        TekHr_Ds.Fieldbyname('EKBILGI_4').AsString:= ServisHr_DsEKBILGI_4.AsString;
        TekHr_Ds.Fieldbyname('PAZ_PERSONEL').AsString:= ServisHr_DsPAZ_PERSONEL.AsString;
        TekHr_Ds.Fieldbyname('PAZ_PERS_BLKODU').AsInteger:= ServisHr_DsPAZ_PERS_BLKODU.AsInteger;
        TekHr_Ds.Fieldbyname('PAZ_URUN_ORANI').AsFloat:= ServisHr_DsPAZ_URUN_ORANI.AsFloat;                                
        TekHr_Ds.Fieldbyname('PAZ_ISC_ORANI').AsFloat:= ServisHr_DsPAZ_ISC_ORANI.AsFloat; 
        TekHr_Ds.Fieldbyname('BLHZMKODU').AsInteger:= ServisHr_DsBLHZMKODU.AsInteger;
        TekHr_Ds.Fieldbyname('BIRIMLER').AsString:= ServisHr_DsBIRIMLER.AsString;
        TekHr_Ds.Fieldbyname('KPBDVZ').AsInteger:= ServisHr_DsKPBDVZ.AsInteger; 
        TekHr_Ds.Fieldbyname('ANA_STOKKODU').AsString:= ServisHr_DsANA_STOKKODU.AsString;    
        TekHr_Ds.Fieldbyname('ISK_ORAN_CARI').AsFloat:= ServisHr_DsISK_ORAN_CARI.AsFloat;
        TekHr_Ds.Fieldbyname('ISK_TUTAR_CARI').AsFloat:= ServisHr_DsISK_TUTAR_CARI.AsFloat;       
        TekHr_Ds.Fieldbyname('ISK_TUTAR_CARI_DVZ').AsFloat:= ServisHr_DsISK_TUTAR_CARI_DVZ.AsFloat;
        TekHr_Ds.Fieldbyname('ISK_SNTUTAR_CARI').AsFloat:= ServisHr_DsISK_SNTUTAR_CARI.AsFloat;
        TekHr_Ds.Fieldbyname('ISK_SNTUTAR_CARI_DVZ').AsFloat:= ServisHr_DsISK_SNTUTAR_CARI_DVZ.AsFloat; 
        TekHr_Ds.Fieldbyname('ISK_ORAN_STOK').AsFloat:= ServisHr_DsISK_ORAN_STOK.AsFloat;
        TekHr_Ds.Fieldbyname('ISK_TUTAR_STOK').AsFloat:= ServisHr_DsISK_TUTAR_STOK.AsFloat;       
        TekHr_Ds.Fieldbyname('ISK_TUTAR_STOK_DVZ').AsFloat:= ServisHr_DsISK_TUTAR_STOK_DVZ.AsFloat;
        TekHr_Ds.Fieldbyname('ISK_SNTUTAR_STOK').AsFloat:= ServisHr_DsISK_SNTUTAR_STOK.AsFloat;
        TekHr_Ds.Fieldbyname('ISK_SNTUTAR_STOK_DVZ').AsFloat:= ServisHr_DsISK_SNTUTAR_STOK_DVZ.AsFloat;  
        TekHr_Ds.Fieldbyname('ISK_ORAN_1').AsFloat:= ServisHr_DsISK_ORAN_1.AsFloat;
        TekHr_Ds.Fieldbyname('ISK_TUTAR_1').AsFloat:= ServisHr_DsISK_TUTAR_1.AsFloat;       
        TekHr_Ds.Fieldbyname('ISK_TUTAR_1_DVZ').AsFloat:= ServisHr_DsISK_TUTAR_1_DVZ.AsFloat;
        TekHr_Ds.Fieldbyname('ISK_SNTUTAR_1').AsFloat:= ServisHr_DsISK_SNTUTAR_1.AsFloat;
        TekHr_Ds.Fieldbyname('ISK_SNTUTAR_1_DVZ').AsFloat:= ServisHr_DsISK_SNTUTAR_1_DVZ.AsFloat; 
        TekHr_Ds.Fieldbyname('ISK_ORAN_2').AsFloat:= ServisHr_DsISK_ORAN_2.AsFloat;
        TekHr_Ds.Fieldbyname('ISK_TUTAR_2').AsFloat:= ServisHr_DsISK_TUTAR_2.AsFloat;       
        TekHr_Ds.Fieldbyname('ISK_TUTAR_2_DVZ').AsFloat:= ServisHr_DsISK_TUTAR_2_DVZ.AsFloat;
        TekHr_Ds.Fieldbyname('ISK_SNTUTAR_2').AsFloat:= ServisHr_DsISK_SNTUTAR_2.AsFloat;
        TekHr_Ds.Fieldbyname('ISK_SNTUTAR_2_DVZ').AsFloat:= ServisHr_DsISK_SNTUTAR_2_DVZ.AsFloat;  
        TekHr_Ds.Fieldbyname('ISK_ORAN_3').AsFloat:= ServisHr_DsISK_ORAN_3.AsFloat;
        TekHr_Ds.Fieldbyname('ISK_TUTAR_3').AsFloat:= ServisHr_DsISK_TUTAR_3.AsFloat;       
        TekHr_Ds.Fieldbyname('ISK_TUTAR_3_DVZ').AsFloat:= ServisHr_DsISK_TUTAR_3_DVZ.AsFloat;
        TekHr_Ds.Fieldbyname('ISK_SNTUTAR_3').AsFloat:= ServisHr_DsISK_SNTUTAR_3.AsFloat;
        TekHr_Ds.Fieldbyname('ISK_SNTUTAR_3_DVZ').AsFloat:= ServisHr_DsISK_SNTUTAR_3_DVZ.AsFloat; 
        TekHr_Ds.Fieldbyname('ISK_OZEL').AsFloat:= ServisHr_DsISK_OZEL.AsFloat;
        TekHr_Ds.Fieldbyname('ISK_SNTUTAR_OZEL').AsFloat:= ServisHr_DsISK_SNTUTAR_OZEL.AsFloat;
        TekHr_Ds.Fieldbyname('ISK_OZEL_DVZ').AsFloat:= ServisHr_DsISK_OZEL_DVZ.AsFloat;
        TekHr_Ds.Fieldbyname('ISK_SNTUTAR_OZEL_DVZ').AsFloat:= ServisHr_DsISK_SNTUTAR_OZEL_DVZ.AsFloat; 
        TekHr_Ds.Fieldbyname('KPB_IND_FIYAT').AsFloat:= ServisHr_DsKPB_IND_FIYAT.AsFloat;
        TekHr_Ds.Fieldbyname('KPB_IND_TUTAR').AsFloat:= ServisHr_DsKPB_IND_TUTAR.AsFloat;
        TekHr_Ds.Fieldbyname('DVZ_IND_FIYAT').AsFloat:= ServisHr_DsDVZ_IND_FIYAT.AsFloat;
        TekHr_Ds.Fieldbyname('DVZ_IND_TUTAR').AsFloat:= ServisHr_DsDVZ_IND_TUTAR.AsFloat;
        TekHr_Ds.Fieldbyname('SIRA_NO').AsInteger:= ServisHr_DsSIRA_NO.AsInteger;
        TekHr_Ds.Fieldbyname('KPBDVZ_C').AsString:= ServisHr_DsKPBDVZ_C.AsString;
        TekHr_Ds.Fieldbyname('MIKTAR_BRM').AsString:= ServisHr_DsMIKTAR_BRM.AsString;
        TekHr_Ds.Fieldbyname('KDV_DURUMU_C').AsString:= ServisHr_DsKDV_DURUMU_C.AsString;
        TekHr_Ds.Fieldbyname('DOVIZ_ALIS').AsFloat:= ServisHr_DsDOVIZ_ALIS.AsFloat;
        TekHr_Ds.Fieldbyname('DOVIZ_SATIS').AsFloat:= ServisHr_DsDOVIZ_SATIS.AsFloat;
        TekHr_Ds.Fieldbyname('KPB_FIYATI_2').AsFloat:= ServisHr_DsKPB_FIYATI_2.AsFloat;
        TekHr_Ds.Fieldbyname('DVZ_FIYATI_2').AsFloat:= ServisHr_DsDVZ_FIYATI_2.AsFloat;
        TekHr_Ds.Fieldbyname('BLPAKETKODU').AsInteger:= ServisHr_DsBLPAKETKODU.AsInteger;
                                                                                                                     
      TekHr_Ds.Post;                      
                                                            
      ServisHr_Ds.Next;                                      
    end;          
    
end;

procedure DBComboBoxDropDown(Sender: TObject);
begin

StringsVeriAktar(Wolvox_DB,Format('SELECT KODU FROM CARI_YETKILI WHERE BLMASKODU=%d GROUP BY KODU',[Servis_DsBLCRKODU.AsInteger]),
DBComboBox1.Items, True);     
end;                                                                                                        

procedure LabelAdresAyarla;
begin 

           
  if (DBComboBox1.Text<>'') And (Servis_DsBLCRKODU.AsInteger>0) then
  begin
      
      SQLCalistir1(Wolvox_DB, 
      Format('UPDATE SERVIS SET CEP_TEL=(SELECT CEP_TELEFONU FROM CARI_YETKILI CY WHERE CY.KODU=SERVIS.SCR_YETKILI AND CY.BLMASKODU=%d)',
      [Servis_DsBLCRKODU.AsInteger]) ,''); 
      Servis_Ds.Fieldbyname('OZELALANTANIM_87').AsString := DBComboBox1.Text;     
      Servis_Ds.Refresh;     
                                  
    end;
end;



 procedure DBComboBoxOnEnter(Sender: TObject);
begin
  LabelAdresAyarla;
end;

 procedure SCR_YETKILISI_OnChange(Sender : TField);
 Var
   bCepTel : String;
 begin
   if SErvis_ds.State in [dsEdit, dsInsert] then
   begin
      bCepTel := SQLCalistir1(Wolvox_DB, 
        Format('SELECT CEP_TELEFONU FROM CARI_YETKILI CY WHERE CY.KODU=%s AND CY.BLMASKODU=%d',
        [QuotedStr(Sender.Asstring), Servis_DsBLCRKODU.AsInteger]) ,''); 
      Servis_Ds.Fieldbyname('OZELALANTANIM_87').AsString := DBComboBox1.Text;    
      Servis_DsCEP_TEL.AsString := bCepTel;
   end;
 end;
