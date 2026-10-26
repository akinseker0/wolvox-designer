// AsEFatura_WolvoxU_FaturaEkle  entry=018b9b14  body=37019 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x18b9b14  AsEFatura_WolvoxU.FaturaEkle
//   0x616438  DB.TDataSet.FindField
//   0x17b08ac  AsGenelU.TAsGenelCmp.CommonDataDizini
//   0x4096a4  System.@UStrCat
//   0x17cc638  AsGenelU.TAsGenelCmp.CreateXMLToDataSet
//   0x18cb8fc  AsEFatura_WolvoxU.TAsEFatura_Wolvox.GetEntegrator
//   0x409280  System.@UStrAsg
//   0x18cbc78  AsEFatura_WolvoxU.TMyDataSet.FieldByName
//   0x18cbc8c  AsEFatura_WolvoxU.TMyField.GetAsString
//   0x17b2580  AsGenelU.TAsGenelCmp.AsIn
//   0x18b93d8  AsEFatura_WolvoxU.GetEfaturaTipi
//   0x18c9264  AsEFatura_WolvoxU.TAsEFatura_Wolvox.GetSenaryo
//   0x429ccc  SysUtils.StringReplace
//   0x6163b0  DB.TDataSet.FieldByName
//   0x17bce04  AsGenelU.TAsGenelCmp._
//   0x41c2c0  SysUtils.Trim
//   0x409a08  System.@UStrEqual
//   0x4092d4  System.@UStrLAsg
//   0x18c92a8  AsEFatura_WolvoxU.TAsEFatura_Wolvox.IsExchange
//   0x17ba8a0  AsGenelU.TAsGenelCmp.TempDizini
//   0x41ff84  SysUtils.Format
//   0x17a68b8  AsGenelU.TAsGenelCmp.GDBFileSaveAs
//   0x454f28  Classes.TStringList.Create
//   0x42e7c0  SysUtils.TEncoding.GetDefault
//   0x4069dc  System.TObject.Create
//   0xd2c7cc  AsEGenelU.EncodeStringUTF8
//   0x1378fa4  AsUBL.TList<AsUBL.TEkBelge>.Add
//   0x406a0c  System.TObject.Free
//   0x18c9054  AsEFatura_WolvoxU.TAsEFatura_Wolvox.GetExchangeUnit
//   0x1379ae8  AsUBL.TList<System.string>.Add
//   0x91cb20  uADCompClient.TADRdbmsDataSet.GetConnection
//   0x17b1978  AsGenelU.TAsGenelCmp.QueryCreate
//   0x6178cc  DB.TDataSet.First
//   0x18b79bc  AsEFatura_WolvoxU.TAsEFatura_Wolvox.HassasiyetAyarla
//   0x42233c  SysUtils.FormatFloat
//   0x617be8  DB.TDataSet.Next
//   0x409764  System.@UStrCat3
//   0x18b8160  AsEFatura_WolvoxU.TAsEFatura_Wolvox.FaturaQ
//   0x4052b4  System.@TRUNC
//   0x423b4c  SysUtils.DateTimeToString
//   0x17b7a34  AsGenelU.TAsGenelCmp.SQLCalistir2
//   0x409848  System.@UStrCatN
//   0x6065c0  DB.TField.GetDisplayText
//   0x43a3dc  Variants.@VarFromInt64
//   0x1798c80  AsGenelU.TAsGenelCmp.DataSetAcInt
//   0x1375c54  AsUBL.TDisModul.Create
//   0x13779d4  AsUBL.TList<AsUBL.TDisModul>.Add
//   0x41c4b4  SysUtils.QuotedStr
//   0x17b3498  AsGenelU.TAsGenelCmp.AsUpperCase
//   0x409e30  System.Pos
//   0x1375f84  AsUBL.TTevkifatIade.Create
//   0x13784bc  AsUBL.TList<AsUBL.TTevkifatIade>.Add
//   0x1375db8  AsUBL.TFaturaHareket.Create
//   0x18cc988  AsEFatura_WolvoxU.TList<AsUBL.TFaturaHareket>.Add
//   0x41ce04  SysUtils.IntToStr
//   0x18c90c4  AsEFatura_WolvoxU.TAsEFatura_Wolvox.GetIntUnitCode
//   0x18b980c  AsEFatura_WolvoxU.TedarikciStokKoduBul
//   0x17b56ac  AsGenelU.TAsGenelCmp.SayiYuvarla
//   0x18b9350  AsEFatura_WolvoxU.GetIskontoAdet
//   0x18b9388  AsEFatura_WolvoxU.GetTplIskontoOran
// --- Referans verilen string'ler ---
//   0x18c3a74  "TRY"
//   0x18c3d70  "Ödeme Aracısı"
//   0x18c3d48  "Kapıda Ödeme"
//   0x18c3d08  "Kredi Kartı"
//   0x18c3d98  "Diğer"
//   0x18c3ed0  "KPB"
//   0x18c3ebc  "DVZ"
//   0x18c4360  "Bu satış İnternet üzerinden yapılmıştır."
//   0x18c43c0  "İrsaliye yerine geçer."
//   0x18c442c  "İhracat Faturası BEDELSİZ olarak kesilmiştir."
//   0x18c4f34  "İRSALİYE"
//   0x18c50b4  "SİPARİŞ"
//   0x18c55b4  "İndirim"
//   0x18c56d4  "kod"
//   0x18c5900  "ÖTV"
//   0x18c594c  "ÖİV"
//   0x18c56bc  "KDV"
//   0x18c59bc  "ad"
//   0x18c6164  "351"
//   0x18c6178  "702"
//   0x18c67e8  "ÖTV vergi kodu tanımlanmamış."
//   0x18c6914  "KONAKLAMA VERGİSİ"
//   0x18c6b3c  "WEB"
//   0x18c6c08  "ILI"
//   0x18c6c50  "FAX"
//   0x18c6e20  "GÜMRÜK VE TİCARET BAKANLIĞI BİLGİ İŞLEM DAİRESİ BAŞKANLIĞI"
//   0x18c6ea4  "Türkiye"
//   0x18c6edc  "Çankaya"
//   0x18c6ef8  "Üniversiteler Mahallesi Dumlupınar Bulvarı"
//   0x18c6f5c  "151"
//   0x18c737c  "TR"
//   0x18c73b4  "Yurt dışı firmalarında vergi numarası "2222222222" olmalıdır! (Ülke tanımları yapılmalıdır"
//   0x18c747c  "SGK"
//   0x18c74b4  "SGK ya kesilecek E-Faturalarda vergi numarası "7750409379" olmalıdı!."
//   0x18c754c  "ADI"
//   0x18c76b0  "Kamu kurumlarına kesilen faturalarda harcama birimi vergi numarası girişi zorunludur."
//   0x18c7768  "Kamu kurumlarına kesilen faturalarda banka hesap bilgileri zorunludur. Kontrol paneli üzer"
//   0x18c79d4  "Gönderim Şekli: ELEKTRONIK"
//   0x18c7a18  "Gönderim Şekli: KAGIT"
//   0x18c7ab0  "##internetSatis_odemeSekli#Ödeme Şekli: %s"
//   0x18c7b14  "##internetSatis_odemeAracisi#Ödeme Aracısı Adı: %s"
//   0x18c7b88  "##internetSatis_odemeTarihi#Ödeme Tarihi: %s"
//   0x18c7bf0  "##internetSatis_gonderimTarihi#Gönderim Tarihi: %s"
//   0x18c7c80  "##internetSatis_gonderiTasiyanTuru#Gönderi Taşıyan Kişi Türü: %s"
//   0x18c7d10  "##internetSatis_gonderiTasiyanKimlikNo#Gönderi Taşıyan Kişi Kimlik No: %s"
//   0x18c7db0  "##internetSatis_gonderiTasiyanAd#Gönderi Taşıyan Kişi Ad: %s"



void AsEFatura_WolvoxU_FaturaEkle(void)

{
  double dVar1;
  undefined1 *puVar2;
  undefined2 uVar3;
  undefined2 uVar4;
  undefined2 uVar5;
  undefined2 uVar6;
  wchar_t *pwVar7;
  float10 fVar8;
  char cVar9;
  undefined1 uVar10;
  undefined4 uVar11;
  int iVar12;
  int *piVar13;
  undefined4 uVar14;
  int iVar15;
  int iVar16;
  undefined2 extraout_var;
  undefined2 extraout_var_00;
  undefined2 extraout_var_01;
  undefined2 extraout_var_02;
  undefined2 extraout_var_03;
  undefined2 extraout_var_04;
  undefined4 extraout_EDX;
  undefined4 extraout_EDX_00;
  undefined4 extraout_EDX_01;
  undefined4 extraout_EDX_02;
  int extraout_EDX_03;
  undefined4 extraout_EDX_04;
  undefined4 extraout_EDX_05;
  undefined4 extraout_EDX_06;
  undefined4 extraout_EDX_07;
  undefined4 extraout_EDX_08;
  int extraout_EDX_09;
  undefined4 extraout_EDX_10;
  undefined4 extraout_EDX_11;
  undefined4 extraout_EDX_12;
  int iVar17;
  int unaff_ESI;
  int iVar18;
  undefined4 unaff_EDI;
  undefined4 *in_FS_OFFSET;
  bool bVar19;
  bool bVar20;
  byte bVar21;
  float10 in_ST0;
  float10 fVar22;
  float10 fVar23;
  float10 fVar24;
  float10 fVar25;
  float10 fVar26;
  float10 in_ST1;
  float10 fVar27;
  float10 fVar28;
  float10 fVar29;
  float10 fVar30;
  float10 fVar31;
  float10 fVar32;
  float10 in_ST2;
  float10 in_ST3;
  float10 fVar33;
  float10 in_ST4;
  float10 in_ST5;
  float10 fVar34;
  float10 fVar35;
  float10 in_ST6;
  float10 fVar36;
  float10 in_ST7;
  int in_stack_00000004;
  int aiStack_1df4 [1279];
  undefined1 local_9f8 [4];
  undefined4 local_9f4;
  undefined4 local_9f0;
  undefined4 local_9ec;
  undefined4 local_9e8;
  undefined4 local_9e4;
  undefined4 local_9e0;
  undefined4 local_9dc;
  undefined4 local_9d8;
  undefined4 local_9d4;
  undefined4 local_9d0;
  undefined4 local_9cc;
  undefined4 local_9c8;
  undefined4 local_9c4;
  undefined4 local_9c0;
  undefined4 local_9bc;
  undefined4 local_9b8;
  undefined4 local_9b4;
  undefined4 local_9b0;
  undefined4 local_9ac;
  undefined4 local_9a8;
  undefined4 local_9a4;
  undefined4 local_9a0;
  undefined4 local_99c;
  undefined4 local_998;
  undefined4 local_994;
  int local_990;
  undefined4 local_98c;
  undefined4 local_988;
  undefined4 local_984;
  undefined4 local_980;
  undefined4 local_97c;
  undefined4 local_978;
  undefined4 local_974;
  undefined4 local_970;
  undefined4 local_96c;
  undefined4 local_968;
  undefined4 local_964;
  undefined4 local_960;
  undefined4 local_95c;
  undefined4 local_958;
  undefined4 local_954;
  undefined4 local_950;
  undefined4 local_94c;
  undefined4 local_948;
  undefined4 local_944;
  undefined4 local_940;
  undefined4 local_93c;
  undefined4 local_938;
  undefined4 local_934;
  undefined4 local_930;
  undefined4 local_92c;
  undefined4 local_928;
  undefined4 local_924;
  undefined4 local_920;
  undefined4 local_91c;
  undefined4 local_918;
  undefined4 local_914;
  undefined4 local_910;
  undefined4 local_90c;
  undefined4 local_908;
  undefined4 local_904;
  undefined4 local_900;
  undefined4 local_8fc;
  undefined4 local_8f8;
  undefined4 local_8f4;
  undefined4 local_8f0;
  undefined4 local_8ec;
  undefined4 local_8e8;
  undefined4 local_8e4;
  undefined4 local_8e0;
  undefined4 local_8dc;
  undefined4 local_8d8;
  undefined4 local_8d4;
  undefined4 local_8d0;
  undefined4 local_8cc;
  undefined4 local_8c8;
  undefined4 local_8c4;
  undefined4 local_8c0;
  undefined4 local_8bc;
  undefined1 local_8b8 [4];
  int local_8b4;
  undefined4 local_8b0;
  undefined4 local_8ac;
  undefined1 local_8a8 [16];
  undefined1 local_898 [16];
  undefined1 local_888 [16];
  undefined1 local_878 [16];
  undefined1 local_868 [16];
  undefined1 local_858 [16];
  undefined1 local_848 [16];
  undefined1 local_838 [16];
  wchar_t local_828 [8];
  undefined4 local_818;
  undefined4 local_814;
  undefined4 local_810;
  int local_80c;
  undefined4 local_808;
  undefined4 local_804;
  undefined4 local_800;
  undefined4 local_7fc;
  undefined4 local_7f8;
  undefined4 local_7f4;
  undefined4 local_7f0;
  undefined4 local_7ec;
  undefined4 local_7e8;
  undefined4 local_7e4;
  undefined4 local_7e0;
  undefined4 local_7dc;
  undefined4 local_7d8;
  undefined4 local_7d4;
  undefined4 local_7d0;
  undefined4 local_7cc;
  undefined4 local_7c8;
  undefined4 local_7c4;
  undefined1 local_7c0 [16];
  undefined4 local_7b0;
  undefined4 local_7ac;
  undefined4 local_7a8;
  undefined4 local_7a4;
  undefined1 local_7a0 [16];
  undefined4 local_790;
  undefined4 local_78c;
  undefined4 local_788;
  undefined4 local_784;
  undefined1 local_780 [16];
  undefined4 local_770;
  undefined4 local_76c;
  undefined4 local_768;
  undefined4 local_764;
  undefined1 local_760 [16];
  undefined4 local_750;
  undefined4 local_74c;
  undefined4 local_748;
  undefined4 local_744;
  undefined1 local_740 [16];
  undefined4 local_730;
  undefined4 local_72c;
  undefined4 local_728;
  undefined4 local_724;
  undefined1 local_720 [16];
  undefined4 local_710;
  undefined4 local_70c;
  undefined4 local_708;
  int local_704;
  undefined1 local_700 [16];
  undefined4 local_6f0;
  undefined4 local_6ec;
  undefined4 local_6e8;
  int local_6e4;
  undefined1 local_6e0 [16];
  undefined4 local_6d0;
  undefined4 local_6cc;
  undefined4 local_6c8;
  int local_6c4;
  undefined1 local_6c0 [16];
  undefined4 local_6b0;
  undefined4 local_6ac;
  undefined4 local_6a8;
  int local_6a4;
  undefined1 local_6a0 [16];
  undefined4 local_690;
  undefined4 local_68c;
  undefined4 local_688;
  int local_684;
  undefined1 local_680 [16];
  undefined4 local_670;
  undefined4 local_66c;
  undefined4 local_668;
  int local_664;
  undefined1 local_660 [16];
  undefined4 local_650;
  undefined4 local_64c;
  undefined4 local_648;
  undefined4 local_644;
  undefined4 local_640;
  undefined4 local_63c;
  undefined4 local_638;
  undefined4 local_634;
  undefined4 local_630;
  undefined4 local_62c;
  undefined4 local_628;
  undefined4 local_624;
  undefined4 local_620;
  undefined4 local_61c;
  undefined8 *local_618;
  undefined4 auStack_614 [4];
  undefined4 local_604;
  undefined4 local_600;
  undefined4 local_5fc;
  undefined4 local_5f8;
  undefined4 local_5f4;
  undefined4 local_5f0;
  undefined8 *local_5ec;
  undefined4 auStack_5e8 [4];
  undefined4 local_5d8;
  int local_5d4;
  int local_5d0;
  undefined1 local_5cc [4];
  undefined4 local_5c8;
  int local_5c4;
  undefined1 local_5c0 [4];
  undefined4 local_5bc;
  undefined4 local_5b8;
  int local_5b4;
  int local_5b0;
  undefined4 local_5ac;
  undefined1 local_5a8 [4];
  undefined4 local_5a4;
  int local_5a0;
  int local_59c;
  undefined4 local_598;
  undefined4 local_594;
  undefined8 *local_590;
  undefined4 local_58c;
  int local_588;
  undefined4 local_584;
  int local_580;
  undefined4 local_57c;
  undefined4 local_578;
  undefined4 local_574;
  undefined4 local_570;
  undefined4 local_56c;
  int local_568;
  int local_564;
  undefined8 *local_560;
  undefined4 auStack_55c [3];
  undefined1 local_550 [4];
  undefined4 local_54c;
  int local_548;
  undefined4 local_544;
  undefined4 local_540;
  undefined4 local_53c;
  undefined4 local_538;
  undefined4 local_534;
  int local_530;
  int local_52c;
  undefined4 local_528;
  undefined1 local_524 [4];
  undefined4 local_520;
  undefined4 local_51c;
  undefined4 local_518;
  undefined4 local_514;
  undefined4 local_510;
  undefined4 local_50c;
  undefined4 local_508;
  undefined4 local_504;
  undefined8 *local_500;
  undefined4 auStack_4fc [4];
  undefined1 local_4ec [4];
  uint local_4e8;
  undefined1 local_4e4 [4];
  undefined1 local_4e0 [4];
  int local_4dc;
  int local_4d8;
  undefined4 local_4d4;
  undefined1 local_4d0 [16];
  undefined4 local_4c0;
  int local_4bc;
  undefined4 local_4b8;
  undefined1 local_4b4 [16];
  undefined4 local_4a4;
  int local_4a0;
  float10 local_49c;
  float10 local_490;
  float10 local_484;
  undefined4 local_478;
  undefined4 local_474;
  undefined4 local_470;
  undefined4 local_46c;
  undefined4 local_468;
  undefined4 local_464;
  undefined4 local_460;
  undefined4 local_45c;
  undefined4 local_458;
  undefined4 local_454;
  undefined4 local_450;
  undefined4 local_44c;
  undefined4 local_448;
  undefined4 local_444;
  undefined4 local_440;
  undefined4 local_43c;
  undefined8 *local_438;
  undefined4 auStack_434 [4];
  undefined4 local_424;
  undefined4 local_420;
  undefined4 local_41c;
  undefined4 local_418;
  undefined4 local_414;
  undefined4 local_410;
  wchar_t *local_40c;
  undefined4 local_408;
  undefined4 local_404;
  undefined4 local_400;
  undefined4 local_3fc;
  undefined8 *local_3f8;
  undefined4 auStack_3f4 [4];
  undefined4 local_3e4;
  undefined4 local_3e0;
  undefined4 local_3dc [24];
  float10 local_37c;
  undefined1 local_370 [48];
  undefined1 local_340 [32];
  undefined1 local_320 [12];
  undefined4 local_314;
  undefined1 local_310 [4];
  undefined4 local_30c;
  undefined4 local_308;
  undefined4 local_304;
  undefined4 local_300;
  undefined1 local_2fc [4];
  undefined4 local_2f8;
  undefined4 local_2f4;
  undefined4 local_2f0;
  undefined4 local_2ec;
  undefined1 local_2e8 [4];
  undefined4 local_2e4;
  undefined4 local_2e0;
  int local_2dc;
  undefined4 local_2d8;
  undefined4 local_2d4;
  undefined4 local_2d0;
  undefined4 local_2cc;
  undefined4 local_2c8;
  undefined4 local_2c4;
  undefined4 local_2c0;
  undefined4 local_2bc;
  undefined8 *local_2b8;
  undefined4 local_2b4;
  undefined4 local_2b0;
  undefined4 local_2ac;
  undefined8 *local_2a8;
  undefined4 local_2a4;
  undefined8 local_2a0;
  undefined1 local_298 [4];
  undefined4 local_294;
  int local_290;
  undefined4 local_28c;
  undefined4 local_288;
  undefined4 local_284;
  undefined4 local_280;
  undefined4 local_27c;
  undefined4 local_278;
  undefined1 local_274;
  undefined4 local_270;
  undefined1 local_26c;
  undefined4 local_268;
  undefined1 local_264;
  undefined4 local_260;
  undefined4 local_25c;
  undefined4 local_258;
  undefined8 *local_254;
  undefined4 local_250;
  undefined4 local_24c;
  undefined4 local_248;
  undefined8 *local_244;
  undefined8 *local_240;
  undefined1 local_23c [4];
  undefined4 local_238;
  undefined1 local_234;
  undefined4 local_230;
  undefined4 local_22c;
  undefined4 local_228;
  int local_224;
  undefined4 local_220;
  undefined4 local_21c;
  int local_218;
  undefined4 local_214;
  undefined4 local_210;
  undefined4 local_20c;
  undefined4 local_208;
  undefined4 local_204;
  int local_200;
  undefined4 local_1fc;
  undefined4 local_1f8;
  undefined4 local_1f4;
  undefined4 local_1f0;
  undefined4 local_1ec;
  undefined4 local_1e8;
  undefined4 local_1e4;
  undefined4 local_1e0;
  undefined4 local_1dc;
  undefined4 local_1d8;
  undefined4 local_1d4;
  undefined4 local_1d0;
  undefined4 local_1cc;
  undefined4 local_1c8;
  undefined4 local_1c4;
  undefined4 local_1c0;
  undefined4 local_1bc;
  undefined4 local_1b8;
  undefined4 local_1b4;
  undefined4 local_1b0;
  undefined4 local_1ac;
  undefined4 local_1a8;
  undefined4 local_1a4;
  undefined4 local_1a0;
  undefined4 local_19c;
  undefined8 local_198;
  undefined4 local_190;
  undefined4 local_18c;
  int local_188;
  int local_184;
  int local_180;
  int local_17c;
  int local_178;
  double local_174;
  double local_16c;
  double local_164;
  double local_15c;
  undefined8 local_154;
  undefined8 local_14c;
  undefined8 local_144;
  undefined8 local_13c;
  double local_134;
  double local_12c;
  undefined8 local_124;
  double local_11c;
  double local_114;
  double local_10c;
  undefined8 local_104;
  int *local_fc;
  int local_f8;
  undefined2 local_f4;
  undefined2 uStack_f2;
  uint uStack_f0;
  undefined2 uStack_ec;
  undefined2 uStack_ea;
  undefined4 uStack_e8;
  undefined2 local_e4;
  undefined2 uStack_e2;
  wchar_t *pwStack_e0;
  undefined2 uStack_dc;
  undefined2 uStack_da;
  undefined2 uStack_d8;
  undefined2 uStack_d6;
  int local_d4;
  wchar_t *pwStack_d0;
  undefined2 uStack_cc;
  undefined2 uStack_ca;
  int local_c8;
  undefined4 local_c4;
  undefined2 local_c0;
  undefined2 uStack_be;
  wchar_t *local_bc;
  undefined2 uStack_b8;
  undefined2 uStack_b6;
  undefined4 uStack_b4;
  undefined4 uStack_b0;
  wchar_t *local_ac;
  undefined4 uStack_a8;
  undefined2 uStack_a4;
  undefined2 uStack_a2;
  undefined2 uStack_a0;
  undefined2 uStack_9e;
  undefined1 *local_9c;
  undefined4 uStack_98;
  undefined2 local_94;
  undefined2 uStack_92;
  int local_90;
  wchar_t *local_8c;
  undefined2 uStack_88;
  undefined2 uStack_86;
  undefined4 uStack_84;
  undefined2 uStack_80;
  undefined2 uStack_7e;
  undefined2 local_7c;
  undefined2 uStack_7a;
  undefined4 local_78;
  undefined4 local_74;
  undefined4 local_70;
  undefined4 local_6c;
  wchar_t *local_68;
  undefined4 local_64;
  undefined4 local_60;
  undefined4 local_5c;
  undefined4 local_58;
  undefined4 local_54;
  undefined4 local_50;
  undefined2 local_4c;
  undefined2 uStack_4a;
  undefined4 *local_48;
  uint local_44;
  undefined4 *local_40;
  undefined2 local_3c;
  undefined2 uStack_3a;
  wchar_t *local_38;
  int local_34;
  wchar_t *local_30;
  wchar_t *local_2c;
  int local_28;
  undefined4 local_24;
  undefined *local_20;
  undefined1 *local_1c;
  
  bVar21 = 0;
  local_1c = &stack0xfffffffc;
  iVar16 = 0x14d;
  do {
    iVar16 = iVar16 + -1;
  } while (iVar16 != 0);
  local_20 = &DAT_018c3773;
  local_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = &local_24;
  local_28 = 0x18b9b47;
  iVar16 = TDataSet_FindField(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                        L"EFATURA_DIGER_ISLEM_KODU");
  if (iVar16 != 0) {
    local_28 = *(int *)(*(int *)(in_stack_00000004 + -8) + 0xf8);
    local_2c = L"kodlar";
    local_30 = L"diger_islem_turleri";
    local_34 = in_stack_00000004 + -4;
    local_38 = L"薍ﹸ\xffff₺谸\xe801ﬗﺴ趋ﹸ\xffff䖋謈\xf840邋ü";
    TAsGenelCmp_CommonDataDizini(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),&local_18c);
    local_38 = L"趋ﹸ\xffff䖋謈\xf840邋ü";
    System__UStrCat(&local_18c,L"INT_UNIT_CODE.XML");
    local_38 = L"䖋謈\xf840툳邉\x90";
    TAsGenelCmp_CreateXMLToDataSet(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),
                 *(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xfc),local_18c);
  }
  iVar16 = *(int *)(in_stack_00000004 + -8);
  *(undefined4 *)(iVar16 + 0x90) = 0;
  *(undefined4 *)(iVar16 + 0x94) = 0;
  *(undefined2 *)(iVar16 + 0x98) = 0;
  iVar16 = *(int *)(in_stack_00000004 + -8);
  *(undefined4 *)(iVar16 + 0xa0) = 0;
  *(undefined4 *)(iVar16 + 0xa4) = 0;
  *(undefined2 *)(iVar16 + 0xa8) = 0;
  iVar16 = *(int *)(in_stack_00000004 + -8);
  *(undefined4 *)(iVar16 + 0xb0) = 0;
  *(undefined4 *)(iVar16 + 0xb4) = 0;
  *(undefined2 *)(iVar16 + 0xb8) = 0;
  iVar16 = *(int *)(in_stack_00000004 + -8);
  *(undefined4 *)(iVar16 + 0xc0) = 0;
  *(undefined4 *)(iVar16 + 0xc4) = 0;
  *(undefined2 *)(iVar16 + 200) = 0;
  iVar16 = *(int *)(*(int *)(*(int *)(in_stack_00000004 + -8) + 0x11c) + 0x48);
  local_38 = L"̼᭵䖋謈\xf840肋Ĝ";
  cVar9 = TAsEFatura_Wolvox_GetEntegrator(*(undefined4 *)(in_stack_00000004 + -8));
  if (cVar9 == '\x03') {
    local_38 = 
    L"Ū䖋謈\xf840䂋멘㡴ƌ໨Ġ贀璕\xfffe\xe8ff‗\x01薋ﹴ\xffff롐㢜ƌ薉﹬\xffff쒸谸褁炅\xfffe跿沍\xfffe诿ࡅ䂋诸䡀\xe85a裙￯삄᝴䖋謈\xf840䂋멜㣰ƌ竨헇藾痀㌄\xebc0뀂蠁ᾅ\xffff诿ﱅ삃謄ࡕ劋诸Ⲓ\x01\xe800\xf59bﺴ䖋謈\xf840䂋멘㤨ƌ胨ğ謀０摒喋裼袂"
    ;
    System__UStrAsg(*(int *)(*(int *)(in_stack_00000004 + -8) + 0x11c) + 0xac,L"4840847211");
  }
  local_38 = (wchar_t *)0x1;
  local_3c = 0x9c6a;
  uStack_3a = 0x18b;
  uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),L"EFATURA_TIPI");
  local_3c = 0x9c75;
  uStack_3a = 0x18b;
  TMyField_GetAsString(uVar11,&local_190);
  local_198 = 3.292290494172706e-301;
  local_3c = 0x9ca7;
  uStack_3a = 0x18b;
  cVar9 = TAsGenelCmp_AsIn(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),local_190,&local_198
                      );
  if (cVar9 == '\0') {
LAB_018b9cc2:
    uVar10 = 0;
  }
  else {
    local_3c = 0x9cbe;
    uStack_3a = 0x18b;
    iVar12 = TDataSet_FindField(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                          L"TIADE_FATURA_MIKTARI");
    if (iVar12 == 0) goto LAB_018b9cc2;
    uVar10 = 1;
  }
  uStack_e8 = CONCAT13(uVar10,(undefined3)uStack_e8);
  local_3c = 0x9ce5;
  uStack_3a = 0x18b;
  System__UStrAsg(iVar16 + 4,*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 300));
  local_3c = 0x9cf8;
  uStack_3a = 0x18b;
  piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                L"EFATURA_TURU");
  local_3c = 0x9cfd;
  uStack_3a = 0x18b;
  uVar10 = (**(code **)(*piVar13 + 100))();
  *(undefined1 *)(iVar16 + 0x88) = uVar10;
  local_3c = 0x9d19;
  uStack_3a = 0x18b;
  uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),L"EFATURA_TIPI");
  local_3c = 0x9d24;
  uStack_3a = 0x18b;
  TMyField_GetAsString(uVar11,&local_19c);
  local_3c = 0x9d2f;
  uStack_3a = 0x18b;
  uVar10 = AsEFatura_WolvoxU_GetEfaturaTipi(local_19c);
  *(undefined1 *)(iVar16 + 0x61) = uVar10;
  local_3c = 0x9d48;
  uStack_3a = 0x18b;
  piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                L"EFATURA_GONDTIPI");
  local_3c = 0x9d4d;
  uStack_3a = 0x18b;
  uVar10 = (**(code **)(*piVar13 + 100))();
  *(undefined1 *)(iVar16 + 0x89) = uVar10;
  local_3c = 0x9d69;
  uStack_3a = 0x18b;
  piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),L"VADESI");
  local_3c = 0x9d6e;
  uStack_3a = 0x18b;
  (**(code **)(*piVar13 + 0x54))();
  *(double *)(iVar16 + 0x98) = (double)in_ST0;
  local_3c = 0x9d8b;
  uStack_3a = 0x18b;
  fVar25 = in_ST7;
  uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                        L"EFATURA_ODEME_TURU_DIGER");
  local_3c = 0x9d96;
  uStack_3a = 0x18b;
  TMyField_GetAsString(uVar11,&local_1a0);
  local_3c = 0x9da9;
  uStack_3a = 0x18b;
  System__UStrAsg(iVar16 + 0xb8,local_1a0);
  local_3c = 0x9dbc;
  uStack_3a = 0x18b;
  uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                        L"EFATURA_ARACI_FIRMA");
  local_3c = 0x9dc7;
  uStack_3a = 0x18b;
  TMyField_GetAsString(uVar11,&local_1a4);
  local_3c = 0x9dda;
  uStack_3a = 0x18b;
  System__UStrAsg(iVar16 + 0xbc,local_1a4);
  local_3c = 0x9de5;
  uStack_3a = 0x18b;
  uVar10 = TAsEFatura_Wolvox_GetSenaryo(*(undefined4 *)(in_stack_00000004 + -8));
  *(undefined1 *)(iVar16 + 0x60) = uVar10;
  local_3c = 0x9dfe;
  uStack_3a = 0x18b;
  uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),L"FATURA_NO");
  local_3c = 0x9e09;
  uStack_3a = 0x18b;
  TMyField_GetAsString(uVar11,&local_1a8);
  local_3c = 0x9e1a;
  uStack_3a = 0x18b;
  System__UStrAsg(iVar16 + 0x1c,local_1a8);
  local_3c = 0x9e2d;
  uStack_3a = 0x18b;
  piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),L"TARIHI");
  local_3c = 0x9e32;
  uStack_3a = 0x18b;
  (**(code **)(*piVar13 + 0x54))();
  *(double *)(iVar16 + 0x90) = (double)in_ST1;
  local_3c = 0x9e4f;
  uStack_3a = 0x18b;
  fVar31 = fVar25;
  piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                L"FATURA_DURUMU");
  local_3c = 0x9e54;
  uStack_3a = 0x18b;
  uVar10 = (**(code **)(*piVar13 + 100))();
  *(undefined1 *)(iVar16 + 0x8a) = uVar10;
  local_3c = 0x9e6d;
  uStack_3a = 0x18b;
  System__UStrAsg(iVar16 + 0x18,&DAT_018c3a74);
  local_3c = 0x9e7d;
  uStack_3a = 0x18b;
  System__UStrAsg(iVar16 + 0x14,&DAT_018c3a74);
  local_3c = 0x9e90;
  uStack_3a = 0x18b;
  piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                L"EFATURA_ETICARET");
  local_3c = 0x9e95;
  uStack_3a = 0x18b;
  iVar12 = (**(code **)(*piVar13 + 100))();
  *(bool *)(iVar16 + 200) = iVar12 == 1;
  local_3c = 0x9eb5;
  uStack_3a = 0x18b;
  uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                        L"EFATURA_SABLONKODU");
  local_3c = 0x9ec0;
  uStack_3a = 0x18b;
  TMyField_GetAsString(uVar11,&local_1ac);
  local_3c = 0x9ed1;
  uStack_3a = 0x18b;
  System__UStrAsg(iVar16 + 8,local_1ac);
  local_3c = 1;
  uStack_3a = 0;
  local_40 = &local_1b0;
  local_44 = 0x18b9ef3;
  uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x54),L"BANKA1");
  local_44 = 0x18b9efe;
  TMyField_GetAsString(uVar11,&local_1b4);
  local_44 = 0x18b9f10;
  SysUtils_StringReplace(local_1b4,&DAT_018c3b0c,0);
  local_44 = 0x18b9f23;
  System__UStrAsg(iVar16 + 0xe0,local_1b0);
  local_44 = 1;
  local_48 = &local_1b8;
  local_4c = 0x9f45;
  uStack_4a = 0x18b;
  uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x54),L"BANKA2");
  local_4c = 0x9f50;
  uStack_4a = 0x18b;
  TMyField_GetAsString(uVar11,&local_1bc);
  local_4c = 0x9f62;
  uStack_4a = 0x18b;
  SysUtils_StringReplace(local_1bc,&DAT_018c3b0c,0);
  local_4c = 0x9f75;
  uStack_4a = 0x18b;
  System__UStrAsg(iVar16 + 0xe4,local_1b8);
  local_4c = 1;
  uStack_4a = 0;
  local_50 = &local_1c0;
  local_54._0_2_ = 0x9f97;
  local_54._2_2_ = 0x18b;
  uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x54),L"BANKA3");
  local_54._0_2_ = 0x9fa2;
  local_54._2_2_ = 0x18b;
  TMyField_GetAsString(uVar11,&local_1c4);
  local_54._0_2_ = 0x9fb4;
  local_54._2_2_ = 0x18b;
  SysUtils_StringReplace(local_1c4,&DAT_018c3b0c,0);
  local_54._0_2_ = 0x9fc7;
  local_54._2_2_ = 0x18b;
  System__UStrAsg(iVar16 + 0xe8,local_1c0);
  local_54._0_2_ = 0x9fda;
  local_54._2_2_ = 0x18b;
  uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                        L"EFATURA_SGK_FATURA_TIPI");
  local_54._0_2_ = 0x9fe5;
  local_54._2_2_ = 0x18b;
  TMyField_GetAsString(uVar11,&local_1c8);
  local_54._0_2_ = 0x9ff6;
  local_54._2_2_ = 0x18b;
  System__UStrAsg(iVar16 + 100,local_1c8);
  local_54._0_2_ = 0xa009;
  local_54._2_2_ = 0x18b;
  uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                        L"EFATURA_SGK_MKL_KODU");
  local_54._0_2_ = 0xa014;
  local_54._2_2_ = 0x18b;
  TMyField_GetAsString(uVar11,&local_1cc);
  local_54._0_2_ = 0xa025;
  local_54._2_2_ = 0x18b;
  System__UStrAsg(iVar16 + 0x6c,local_1cc);
  local_54._0_2_ = 0xa038;
  local_54._2_2_ = 0x18b;
  uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                        L"EFATURA_SGK_MKL_ADI");
  local_54._0_2_ = 0xa043;
  local_54._2_2_ = 0x18b;
  TMyField_GetAsString(uVar11,&local_1d0);
  local_54._0_2_ = 0xa054;
  local_54._2_2_ = 0x18b;
  System__UStrAsg(iVar16 + 0x68,local_1d0);
  local_54._0_2_ = 0xa067;
  local_54._2_2_ = 0x18b;
  uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                        L"EFATURA_SGK_DOSYA_NO");
  local_54._0_2_ = 0xa072;
  local_54._2_2_ = 0x18b;
  TMyField_GetAsString(uVar11,&local_1d4);
  local_54._0_2_ = 0xa083;
  local_54._2_2_ = 0x18b;
  System__UStrAsg(iVar16 + 0x70,local_1d4);
  local_54._0_2_ = 0xa096;
  local_54._2_2_ = 0x18b;
  piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                L"EFATURA_SGK_DONEM_BSL");
  local_54._0_2_ = 0xa09b;
  local_54._2_2_ = 0x18b;
  (**(code **)(*piVar13 + 0x54))();
  *(double *)(iVar16 + 0x78) = (double)in_ST2;
  local_54._0_2_ = 0xa0b5;
  local_54._2_2_ = 0x18b;
  fVar26 = fVar31;
  piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                L"EFATURA_SGK_DONEM_BTS");
  local_54._0_2_ = 0xa0ba;
  local_54._2_2_ = 0x18b;
  (**(code **)(*piVar13 + 0x54))();
  *(double *)(iVar16 + 0x80) = (double)in_ST3;
  local_54._0_2_ = 0xa0da;
  local_54._2_2_ = 0x18b;
  fVar29 = fVar26;
  iVar12 = TDataSet_FindField(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                        L"EMUH_GVSTOPAJ_BOS");
  if (iVar12 == 0) {
LAB_018ba108:
    uVar10 = 0;
  }
  else {
    local_54._0_2_ = 0xa0f4;
    local_54._2_2_ = 0x18b;
    piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                                  L"EMUH_GVSTOPAJ_BOS");
    local_54._0_2_ = 0xa0f9;
    local_54._2_2_ = 0x18b;
    iVar12 = (**(code **)(*piVar13 + 100))();
    if ((iVar12 != 1) || (*(char *)(*(int *)(in_stack_00000004 + -8) + 0x34) == '\x01'))
    goto LAB_018ba108;
    uVar10 = 1;
  }
  *(undefined1 *)(iVar16 + 0xec) = uVar10;
  local_54._0_2_ = 0xa12a;
  local_54._2_2_ = 0x18b;
  piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                L"EFATURA_ODEME_TURU");
  local_54._0_2_ = 0xa132;
  local_54._2_2_ = 0x18b;
  cVar9 = (**(code **)(*piVar13 + 0xa4))();
  if (cVar9 == '\0') {
    local_54._0_2_ = 0xa14d;
    local_54._2_2_ = 0x18b;
    piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                  L"EFATURA_ODEME_TURU");
    local_54._0_2_ = 0xa152;
    local_54._2_2_ = 0x18b;
    uVar10 = (**(code **)(*piVar13 + 100))();
    *(undefined1 *)(iVar16 + 0xb0) = uVar10;
    local_54._0_2_ = 0xa16a;
    local_54._2_2_ = 0x18b;
    System__UStrAsg(iVar16 + 0xb4,0);
    local_54._0_2_ = 0xa17d;
    local_54._2_2_ = 0x18b;
    piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                  L"EFATURA_ODEME_TURU");
    local_54._0_2_ = 0xa182;
    local_54._2_2_ = 0x18b;
    iVar12 = (**(code **)(*piVar13 + 100))();
    if (iVar12 < 0x1f) {
      if (iVar12 == 0x1e) {
        local_54._0_2_ = 0xa1f7;
        local_54._2_2_ = 0x18b;
        TAsGenelCmp__(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),L"Dekont",&local_1dc);
        local_54._0_2_ = 0xa20a;
        local_54._2_2_ = 0x18b;
        System__UStrAsg(iVar16 + 0xb4,local_1dc);
      }
      else if (iVar12 == 1) {
        local_54._0_2_ = 0xa256;
        local_54._2_2_ = 0x18b;
        TAsGenelCmp__(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),&DAT_018c3d70,
                     &local_1e4);
        local_54._0_2_ = 0xa269;
        local_54._2_2_ = 0x18b;
        System__UStrAsg(iVar16 + 0xb4,local_1e4);
      }
      else if (iVar12 == 10) {
        local_54._0_2_ = 0xa228;
        local_54._2_2_ = 0x18b;
        TAsGenelCmp__(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),&DAT_018c3d48,
                     &local_1e0);
        local_54._0_2_ = 0xa23b;
        local_54._2_2_ = 0x18b;
        System__UStrAsg(iVar16 + 0xb4,local_1e0);
      }
    }
    else if (iVar12 == 0x30) {
      local_54._0_2_ = 0xa1c6;
      local_54._2_2_ = 0x18b;
      TAsGenelCmp__(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),&DAT_018c3d08,&local_1d8
                  );
      local_54._0_2_ = 0xa1d9;
      local_54._2_2_ = 0x18b;
      System__UStrAsg(iVar16 + 0xb4,local_1d8);
    }
    else if (iVar12 == 0x61) {
      local_54._0_2_ = 0xa284;
      local_54._2_2_ = 0x18b;
      TAsGenelCmp__(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),&DAT_018c3d98,&local_1e8
                  );
      local_54._0_2_ = 0xa297;
      local_54._2_2_ = 0x18b;
      System__UStrAsg(iVar16 + 0xb4,local_1e8);
    }
  }
  *(undefined1 *)(iVar16 + 0x118) = 0;
  local_54._0_2_ = 0xa2b4;
  local_54._2_2_ = 0x18b;
  iVar12 = TDataSet_FindField(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                        L"EFATURA_YTB_BELGE_TARIHI");
  fVar22 = in_ST4;
  if ((iVar12 != 0) &&
     ((*(char *)(iVar16 + 0x60) == '\a' || ((byte)(*(char *)(iVar16 + 0x61) - 0xbU) < 5)))) {
    local_54._0_2_ = 0xa2e9;
    local_54._2_2_ = 0x18b;
    piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                  L"EFATURA_YTB_BELGE_TARIHI");
    local_54._0_2_ = 0xa2ee;
    local_54._2_2_ = 0x18b;
    fVar22 = in_ST5;
    in_ST5 = in_ST6;
    in_ST6 = in_ST7;
    in_ST7 = fVar25;
    fVar25 = fVar31;
    fVar31 = fVar26;
    fVar26 = fVar29;
    (**(code **)(*piVar13 + 0x54))();
    *(double *)(iVar16 + 0x120) = (double)in_ST4;
    local_54._0_2_ = 0xa30b;
    local_54._2_2_ = 0x18b;
    fVar29 = fVar26;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                          L"EFATURA_YTB_BELGENO");
    local_54._0_2_ = 0xa316;
    local_54._2_2_ = 0x18b;
    TMyField_GetAsString(uVar11,&local_1f0);
    local_54._0_2_ = 0xa327;
    local_54._2_2_ = 0x18b;
    SysUtils_Trim(local_1f0,&local_1ec);
    local_54._0_2_ = 0xa33a;
    local_54._2_2_ = 0x18b;
    System__UStrAsg(iVar16 + 0x11c,local_1ec);
    if (((*(char *)(iVar16 + 0x88) == '\x01') &&
        ((*(char *)(iVar16 + 0x60) == '\a' && (*(char *)(iVar16 + 0x61) == '\x02')))) ||
       ((*(char *)(iVar16 + 0x88) == '\x02' && (*(char *)(iVar16 + 0x61) == '\f')))) {
      uVar10 = 1;
    }
    else {
      uVar10 = 0;
    }
    *(undefined1 *)(iVar16 + 0x118) = uVar10;
  }
  local_54._0_2_ = 0xa391;
  local_54._2_2_ = 0x18b;
  piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                L"IHRAC_KAYDI");
  local_54._0_2_ = 0xa396;
  local_54._2_2_ = 0x18b;
  iVar12 = (**(code **)(*piVar13 + 100))();
  uVar10 = iVar12 == 1;
  if ((bool)uVar10) {
    local_54._0_2_ = 0xa3ac;
    local_54._2_2_ = 0x18b;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),L"EFATURA_TIPI");
    local_54._0_2_ = 0xa3b7;
    local_54._2_2_ = 0x18b;
    TMyField_GetAsString(uVar11,&local_1f4);
    local_54._0_2_ = 0xa3c7;
    local_54._2_2_ = 0x18b;
    System__UStrEqual(local_1f4,L"IHRACKAYITLI");
    if (!(bool)uVar10) goto LAB_018ba3d8;
    local_54._0_2_ = 0xa3d6;
    local_54._2_2_ = 0x18b;
    System__UStrLAsg(&local_24,L"TOPLAM_ARA_");
  }
  else {
LAB_018ba3d8:
    if (*(char *)(iVar16 + 0x118) == '\0') {
      local_54._0_2_ = 0xa400;
      local_54._2_2_ = 0x18b;
      System__UStrLAsg(&local_24,L"TOPLAM_GENEL_");
    }
    else {
      local_54._0_2_ = 0xa3f1;
      local_54._2_2_ = 0x18b;
      System__UStrLAsg(&local_24,L"TOPLAM_ARA_");
    }
  }
  local_54._0_2_ = 0xa40b;
  local_54._2_2_ = 0x18b;
  cVar9 = TAsEFatura_Wolvox_IsExchange(*(undefined4 *)(in_stack_00000004 + -8));
  if (cVar9 == '\0') {
    local_54._0_2_ = 0xa42b;
    local_54._2_2_ = 0x18b;
    System__UStrCat(&local_24,&DAT_018c3ed0);
  }
  else {
    local_54._0_2_ = 0xa41c;
    local_54._2_2_ = 0x18b;
    System__UStrCat(&local_24,&DAT_018c3ebc);
  }
  local_54._0_2_ = 0xa43f;
  local_54._2_2_ = 0x18b;
  iVar12 = (**(code **)(**(int **)(*(int *)(in_stack_00000004 + -8) + 0xe0) + 0x17c))();
  if (0 < iVar12) {
    local_54 = &local_2c;
    local_58._0_2_ = 0xa45f;
    local_58._2_2_ = 0x18b;
    TAsGenelCmp_TempDizini(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),&local_1f8);
    local_198._0_5_ = CONCAT14(0x11,local_1f8);
    local_58._0_2_ = 0xa484;
    local_58._2_2_ = 0x18b;
    SysUtils_Format(L"%s\\Sablon.XSLT",&local_198,0);
    local_54._0_2_ = SUB42(local_2c,0);
    local_54._2_2_ = (short)((uint)local_2c >> 0x10);
    local_58._0_2_ = 0xa49e;
    local_58._2_2_ = 0x18b;
    uVar11 = TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xe0),L"EFATURA_SABLON"
                         );
    local_58._0_2_ = (short)uVar11;
    local_58._2_2_ = (short)((uint)uVar11 >> 0x10);
    local_5c._0_2_ = 0xa4b3;
    local_5c._2_2_ = 0x18b;
    TAsGenelCmp_TempDizini(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),&local_1fc);
    uVar11 = CONCAT22(local_58._2_2_,(short)local_58);
    local_58._0_2_ = 0xa4c8;
    local_58._2_2_ = 0x18b;
    TAsGenelCmp_GDBFileSaveAs(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),local_1fc,uVar11);
    local_58._0_2_ = 0xa4d4;
    local_58._2_2_ = 0x18b;
    uVar11 = TStringList_Create(&PTR_FUN_00447384,1);
    local_c4._0_2_ = (undefined2)uVar11;
    local_c4._2_2_ = (undefined2)((uint)uVar11 >> 0x10);
    local_5c._0_2_ = 0xa66b;
    local_5c._2_2_ = 0x18b;
    local_60._0_2_ = (undefined2)*in_FS_OFFSET;
    local_60._2_2_ = (undefined2)((uint)*in_FS_OFFSET >> 0x10);
    *in_FS_OFFSET = &local_60;
    local_64._0_2_ = 0xa4ed;
    local_64._2_2_ = 0x18b;
    local_58 = (undefined4 *)&stack0xfffffffc;
    uVar11 = TEncoding_GetDefault();
    local_64._0_2_ = 0xa4f5;
    local_64._2_2_ = 0x18b;
    uVar11 = TObject_Create(uVar11,0xffffffff);
    local_64._0_2_ = 0xa505;
    local_64._2_2_ = 0x18b;
    (**(code **)(*(int *)CONCAT22(local_c4._2_2_,(undefined2)local_c4) + 0x6c))
              ((int *)CONCAT22(local_c4._2_2_,(undefined2)local_c4),local_2c,uVar11);
    local_64._0_2_ = 0xa516;
    local_64._2_2_ = 0x18b;
    (**(code **)(*(int *)CONCAT22(local_c4._2_2_,(undefined2)local_c4) + 0x1c))
              ((int *)CONCAT22(local_c4._2_2_,(undefined2)local_c4),&local_204);
    local_64._0_2_ = 0xa527;
    local_64._2_2_ = 0x18b;
    SysUtils_Trim(local_204,&local_200);
    puVar2 = (undefined1 *)local_58;
    if (local_200 != 0) {
      local_64._0_2_ = 0xa540;
      local_64._2_2_ = 0x18b;
      iVar12 = TObject_Create(&DAT_01305630,1);
      local_c0 = (undefined2)iVar12;
      uStack_be = (undefined2)((uint)iVar12 >> 0x10);
      local_64._0_2_ = 0xa55a;
      local_64._2_2_ = 0x18b;
      System__UStrAsg(iVar12 + 4,*(undefined4 *)(iVar16 + 4));
      *(undefined4 *)(CONCAT22(uStack_be,local_c0) + 8) = *(undefined4 *)(iVar16 + 0x90);
      *(undefined4 *)(CONCAT22(uStack_be,local_c0) + 0xc) = *(undefined4 *)(iVar16 + 0x94);
      local_64._0_2_ = 0xa586;
      local_64._2_2_ = 0x18b;
      (**(code **)(*(int *)CONCAT22(local_c4._2_2_,(undefined2)local_c4) + 0x1c))
                ((int *)CONCAT22(local_c4._2_2_,(undefined2)local_c4),&local_20c);
      local_64._0_2_ = 0xa597;
      local_64._2_2_ = 0x18b;
      AsEGenelU_EncodeStringUTF8(local_20c,&local_208);
      local_64._0_2_ = 0xa5ab;
      local_64._2_2_ = 0x18b;
      System__UStrAsg(CONCAT22(uStack_be,local_c0) + 0x10,local_208);
      local_64 = &local_210;
      local_198._0_5_ = CONCAT14(0x11,*(undefined4 *)(iVar16 + 0x1c));
      local_68 = 
      L"開ﷴ\xffff薋ｄ\xffff삃\xe820\xec95ﺴ薋ｄ\xffff삃먔㽘ƌ苨듬课䒅\xffff菿ᣀ蒺谿\xe801\xec6fﺴ薋ｄ\xffff삃먜㾠ƌ峨듬课䒅\xffff菿Ⓚ뢺谿\xe801\xec49ﺴ䖋诼㱀開ｄ\xffff峨ꯩ诿ﱅ胆Ø"
      ;
      SysUtils_Format(L"%s.xslt",&local_198,0);
      local_64._0_2_ = 0xa5eb;
      local_64._2_2_ = 0x18b;
      System__UStrAsg(CONCAT22(uStack_be,local_c0) + 0x20,local_210);
      local_64._0_2_ = 0xa5fe;
      local_64._2_2_ = 0x18b;
      System__UStrAsg(CONCAT22(uStack_be,local_c0) + 0x14,L"application/xml");
      local_64._0_2_ = 0xa611;
      local_64._2_2_ = 0x18b;
      System__UStrAsg(CONCAT22(uStack_be,local_c0) + 0x18,L"Base64");
      local_64._0_2_ = 0xa624;
      local_64._2_2_ = 0x18b;
      System__UStrAsg(CONCAT22(uStack_be,local_c0) + 0x1c,L"UTF-8");
      local_64._0_2_ = 0xa637;
      local_64._2_2_ = 0x18b;
      System__UStrAsg(CONCAT22(uStack_be,local_c0) + 0x24,L"XSLT");
      local_64._0_2_ = 0xa648;
      local_64._2_2_ = 0x18b;
      TEkBelge__Add(*(undefined4 *)(iVar16 + 0x3c),CONCAT22(uStack_be,local_c0));
      *(undefined1 *)(iVar16 + 0xd8) = 1;
      puVar2 = (undefined1 *)local_58;
    }
    *in_FS_OFFSET = CONCAT22(local_60._2_2_,(undefined2)local_60);
    local_58._0_2_ = 0xa672;
    local_58._2_2_ = 0x18b;
    local_5c._0_2_ = 0xa66a;
    local_5c._2_2_ = 0x18b;
    TObject_Free(CONCAT22(local_c4._2_2_,(undefined2)local_c4),
                 CONCAT22(local_60._2_2_,(undefined2)local_60),puVar2);
    return;
  }
  local_54._0_2_ = 0xa67d;
  local_54._2_2_ = 0x18b;
  cVar9 = TAsEFatura_Wolvox_IsExchange(*(undefined4 *)(in_stack_00000004 + -8));
  fVar30 = fVar22;
  if (cVar9 != '\0') {
    *(undefined1 *)(iVar16 + 0x20) = 1;
    local_54._0_2_ = 0xa699;
    local_54._2_2_ = 0x18b;
    TAsEFatura_Wolvox_GetExchangeUnit(*(undefined4 *)(in_stack_00000004 + -8),&local_214);
    local_54._0_2_ = 0xa6aa;
    local_54._2_2_ = 0x18b;
    System__UStrAsg(iVar16 + 0x14,local_214);
    local_54._0_2_ = 0xa6bd;
    local_54._2_2_ = 0x18b;
    piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x70),
                                  L"DOVIZ_SATIS");
    local_54._0_2_ = 0xa6c2;
    local_54._2_2_ = 0x18b;
    fVar30 = in_ST5;
    in_ST5 = in_ST6;
    in_ST6 = in_ST7;
    in_ST7 = fVar25;
    fVar25 = fVar31;
    fVar31 = fVar26;
    fVar26 = fVar29;
    (**(code **)(*piVar13 + 0x5c))();
    *(float10 *)(iVar16 + 0x28) = fVar22;
    fVar29 = fVar26;
  }
  local_54._0_2_ = 0xa6df;
  local_54._2_2_ = 0x18b;
  piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                                L"EKLE_ACIKLAMA_2");
  local_54._0_2_ = 0xa6e4;
  local_54._2_2_ = 0x18b;
  iVar12 = (**(code **)(*piVar13 + 100))();
  if (iVar12 == 1) {
LAB_018ba708:
    local_54._0_2_ = 0xa71b;
    local_54._2_2_ = 0x18b;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),L"ACIKLAMA_2");
    local_54._0_2_ = 0xa726;
    local_54._2_2_ = 0x18b;
    TMyField_GetAsString(uVar11,&local_21c);
    local_54._0_2_ = 0xa737;
    local_54._2_2_ = 0x18b;
    SysUtils_Trim(local_21c,&local_218);
    if (local_218 != 0) {
      local_58._0_2_ = 0xa816;
      local_58._2_2_ = 0x18b;
      local_5c._0_2_ = (undefined2)*in_FS_OFFSET;
      local_5c._2_2_ = (short)((uint)*in_FS_OFFSET >> 0x10);
      *in_FS_OFFSET = &local_5c;
      local_60._0_2_ = 0xa75e;
      local_60._2_2_ = 0x18b;
      local_54 = (wchar_t **)&stack0xfffffffc;
      TStringList_Create(&PTR_FUN_00447384,1);
      local_60._0_2_ = 0xa774;
      local_60._2_2_ = 0x18b;
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),L"ACIKLAMA_2");
      local_60._0_2_ = 0xa77f;
      local_60._2_2_ = 0x18b;
      TMyField_GetAsString(uVar11,&local_220);
      piVar13 = (int *)CONCAT22(local_60._2_2_,(undefined2)local_60);
      local_60._0_2_ = 0xa78d;
      local_60._2_2_ = 0x18b;
      (**(code **)(*piVar13 + 0x2c))(piVar13,local_220);
      piVar13 = (int *)CONCAT22(local_60._2_2_,(undefined2)local_60);
      local_60._0_2_ = 0xa795;
      local_60._2_2_ = 0x18b;
      iVar12 = (**(code **)(*piVar13 + 0x14))();
      puVar2 = (undefined1 *)local_54;
      if (-1 < iVar12 + -1) {
        local_64 = (undefined4 *)0x0;
        local_f8 = iVar12;
        do {
          piVar13 = (int *)CONCAT22(local_60._2_2_,(undefined2)local_60);
          local_60._0_2_ = 0xa7b9;
          local_60._2_2_ = 0x18b;
          local_54 = (wchar_t **)puVar2;
          (**(code **)(*piVar13 + 0xc))(piVar13,local_64,&local_228);
          local_60._0_2_ = 0xa7ca;
          local_60._2_2_ = 0x18b;
          SysUtils_Trim(local_228,&local_224);
          puVar2 = (undefined1 *)local_54;
          if (local_224 != 0) {
            piVar13 = (int *)CONCAT22(local_60._2_2_,(undefined2)local_60);
            local_60._0_2_ = 0xa7e4;
            local_60._2_2_ = 0x18b;
            (**(code **)(*piVar13 + 0xc))(piVar13,local_64,&local_22c);
            local_60._0_2_ = 0xa7f5;
            local_60._2_2_ = 0x18b;
            string__Add(*(undefined4 *)(iVar16 + 0x5c),local_22c);
            puVar2 = (undefined1 *)local_54;
          }
          local_64 = (undefined4 *)((int)local_64 + 1);
          local_f8 = local_f8 + -1;
        } while (local_f8 != 0);
      }
      *in_FS_OFFSET = CONCAT22(local_5c._2_2_,(undefined2)local_5c);
      local_54._0_2_ = 0xa81d;
      local_54._2_2_ = 0x18b;
      local_58._0_2_ = 0xa815;
      local_58._2_2_ = 0x18b;
      TObject_Free(CONCAT22(local_60._2_2_,(undefined2)local_60),
                   CONCAT22(local_5c._2_2_,(undefined2)local_5c),puVar2);
      return;
    }
  }
  else {
    local_54._0_2_ = 0xa6fa;
    local_54._2_2_ = 0x18b;
    piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                  L"FATURA_TIPI");
    local_54._0_2_ = 0xa6ff;
    local_54._2_2_ = 0x18b;
    iVar12 = (**(code **)(*piVar13 + 100))();
    if (iVar12 == 5) goto LAB_018ba708;
  }
  if ((*(char *)(*(int *)(in_stack_00000004 + -8) + 0x84) == '\0') &&
     (*(char *)(*(int *)(in_stack_00000004 + -8) + 0x118) != '\0')) {
    local_54._0_2_ = 0xa856;
    local_54._2_2_ = 0x18b;
    piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                  L"DOVIZ_KULLAN");
    local_54._0_2_ = 0xa85b;
    local_54._2_2_ = 0x18b;
    iVar12 = (**(code **)(*piVar13 + 100))();
    if (iVar12 == 1) {
      local_54._0_2_ = 0xa878;
      local_54._2_2_ = 0x18b;
      piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                                    L"DOVIZ_KUR_AKTAR");
      local_54._0_2_ = 0xa87d;
      local_54._2_2_ = 0x18b;
      iVar12 = (**(code **)(*piVar13 + 100))();
      if ((iVar12 == 1) || (iVar12 - 3U < 2)) {
        local_54._0_2_ = 0;
        local_54._2_2_ = 0;
        local_58._0_2_ = 0;
        local_58._2_2_ = 0;
        local_5c._0_2_ = 0xa8a3;
        local_5c._2_2_ = 0x18b;
        uVar11 = TADRdbmsDataSet_GetConnection(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc));
        local_5c._0_2_ = 0xa8b8;
        local_5c._2_2_ = 0x18b;
        uVar11 = TAsGenelCmp_QueryCreate(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),uVar11,
                              L"SELECT DOVIZ_SIMGESI,ALIS_FIYATI,SATIS_FIYATI FROM DOVIZ");
        local_78._0_2_ = (undefined2)uVar11;
        local_78._2_2_ = (undefined2)((uint)uVar11 >> 0x10);
        local_60._0_2_ = 0xac19;
        local_60._2_2_ = 0x18b;
        local_64._0_2_ = (undefined2)*in_FS_OFFSET;
        local_64._2_2_ = (undefined2)((uint)*in_FS_OFFSET >> 0x10);
        *in_FS_OFFSET = &local_64;
        local_68 = (wchar_t *)0x18ba8d3;
        local_5c = (undefined4 *)&stack0xfffffffc;
        System__UStrLAsg(&stack0xffffffec,0);
        local_68 = (wchar_t *)0x18ba8db;
        TDataSet_First(CONCAT22(local_78._2_2_,(undefined2)local_78));
        while (*(char *)(CONCAT22(local_78._2_2_,(undefined2)local_78) + 0xa5) == '\0') {
          fVar22 = fVar30;
          fVar23 = in_ST5;
          fVar28 = in_ST6;
          fVar32 = fVar25;
          fVar27 = fVar31;
          fVar24 = fVar26;
          if (unaff_ESI != 0) {
            local_68 = L"䖋謈\xf840肋Ì";
            System__UStrCat(&stack0xffffffec,&DAT_018c413c);
            fVar22 = fVar30;
            fVar23 = in_ST5;
            fVar28 = in_ST6;
            fVar32 = fVar25;
            fVar27 = fVar31;
            fVar24 = fVar26;
          }
          fVar26 = fVar29;
          fVar31 = fVar24;
          fVar25 = fVar27;
          in_ST6 = fVar32;
          in_ST5 = in_ST7;
          fVar30 = fVar28;
          local_68 = L"ႋ勿荤ϸ蔏µ";
          piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                                        L"DOVIZ_KUR_AKTAR");
          local_68 = L"\xf883༃떅";
          iVar12 = (**(code **)(*piVar13 + 100))();
          if (iVar12 == 3) {
            local_68 = (wchar_t *)&local_230;
            local_6c._0_2_ = 0xa92b;
            local_6c._2_2_ = 0x18b;
            in_ST7 = in_ST6;
            piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_78._2_2_,(undefined2)local_78),
                                          L"DOVIZ_SIMGESI");
            local_6c._0_2_ = 0xa936;
            local_6c._2_2_ = 0x18b;
            in_ST6 = in_ST5;
            (**(code **)(*piVar13 + 0x74))(piVar13,&local_244);
            local_240 = local_244;
            local_23c[0] = 0x11;
            local_6c._0_2_ = 0xa956;
            local_6c._2_2_ = 0x18b;
            in_ST5 = fVar30;
            piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_78._2_2_,(undefined2)local_78),
                                          L"SATIS_FIYATI");
            local_6c._0_2_ = 0xa95b;
            local_6c._2_2_ = 0x18b;
            fVar30 = fVar23;
            (**(code **)(*piVar13 + 0x5c))();
            local_68 = SUB104(fVar22,0);
            local_64._0_2_ = (undefined2)((unkuint10)fVar22 >> 0x20);
            local_64._2_2_ = (undefined2)((unkuint10)fVar22 >> 0x30);
            local_60._0_2_ = (undefined2)((unkuint10)fVar22 >> 0x40);
            local_6c._0_2_ = 0xa980;
            local_6c._2_2_ = 0x18b;
            fVar29 = fVar26;
            TAsEFatura_Wolvox_HassasiyetAyarla(*(undefined4 *)(in_stack_00000004 + -8),
                         (int)*(short *)(*(int *)(in_stack_00000004 + -8) + 0x10c),&local_24c);
            local_6c._0_2_ = 0xa991;
            local_6c._2_2_ = 0x18b;
            SysUtils_FormatFloat(local_24c,&local_248);
            local_238 = local_248;
            local_234 = 0x11;
            local_6c._0_2_ = 0xa9b9;
            local_6c._2_2_ = 0x18b;
            SysUtils_Format(L"%s=S_%s",&local_240,1);
            local_68 = L"\xe4e9\x01謀ࡅ䂋诸첀";
            System__UStrCat(&stack0xffffffec,local_230);
          }
          else {
            local_68 = L"ႋ勿荤Ӹ蔏µ";
            piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                                          L"DOVIZ_KUR_AKTAR");
            local_68 = L"\xf883༄떅";
            iVar12 = (**(code **)(*piVar13 + 100))();
            if (iVar12 == 4) {
              local_68 = (wchar_t *)&local_250;
              local_6c._0_2_ = 0xaa04;
              local_6c._2_2_ = 0x18b;
              in_ST7 = in_ST6;
              piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_78._2_2_,(undefined2)local_78),
                                            L"DOVIZ_SIMGESI");
              local_6c._0_2_ = 0xaa0f;
              local_6c._2_2_ = 0x18b;
              in_ST6 = in_ST5;
              (**(code **)(*piVar13 + 0x74))(piVar13,&local_254);
              local_240 = local_254;
              local_23c[0] = 0x11;
              local_6c._0_2_ = 0xaa2f;
              local_6c._2_2_ = 0x18b;
              in_ST5 = fVar30;
              piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_78._2_2_,(undefined2)local_78),
                                            L"ALIS_FIYATI");
              local_6c._0_2_ = 0xaa34;
              local_6c._2_2_ = 0x18b;
              fVar30 = fVar23;
              (**(code **)(*piVar13 + 0x5c))();
              local_68 = SUB104(fVar22,0);
              local_64._0_2_ = (undefined2)((unkuint10)fVar22 >> 0x20);
              local_64._2_2_ = (undefined2)((unkuint10)fVar22 >> 0x30);
              local_60._0_2_ = (undefined2)((unkuint10)fVar22 >> 0x40);
              local_6c._0_2_ = 0xaa59;
              local_6c._2_2_ = 0x18b;
              fVar29 = fVar26;
              TAsEFatura_Wolvox_HassasiyetAyarla(*(undefined4 *)(in_stack_00000004 + -8),
                           (int)*(short *)(*(int *)(in_stack_00000004 + -8) + 0x10c),&local_25c);
              local_6c._0_2_ = 0xaa6a;
              local_6c._2_2_ = 0x18b;
              SysUtils_FormatFloat(local_25c,&local_258);
              local_238 = local_258;
              local_234 = 0x11;
              local_6c._0_2_ = 0xaa92;
              local_6c._2_2_ = 0x18b;
              SysUtils_Format(L"%s=A_%s",&local_240,1);
              local_68 = (wchar_t *)0x18baaa0;
              System__UStrCat(&stack0xffffffec,local_250);
            }
            else {
              local_68 = (wchar_t *)&local_260;
              local_6c._0_2_ = 0xaab9;
              local_6c._2_2_ = 0x18b;
              piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_78._2_2_,(undefined2)local_78),
                                            L"DOVIZ_SIMGESI");
              local_6c._0_2_ = 0xaac4;
              local_6c._2_2_ = 0x18b;
              (**(code **)(*piVar13 + 0x74))(piVar13,&local_27c);
              local_278 = local_27c;
              local_274 = 0x11;
              local_6c._0_2_ = 0xaae4;
              local_6c._2_2_ = 0x18b;
              piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_78._2_2_,(undefined2)local_78),
                                            L"ALIS_FIYATI");
              local_6c._0_2_ = 0xaae9;
              local_6c._2_2_ = 0x18b;
              in_ST7 = fVar25;
              fVar25 = fVar31;
              fVar31 = fVar26;
              (**(code **)(*piVar13 + 0x5c))();
              local_74._0_2_ = SUB102(fVar22,0);
              local_74._2_2_ = (undefined2)((unkuint10)fVar22 >> 0x10);
              local_70._0_2_ = (undefined2)((unkuint10)fVar22 >> 0x20);
              local_70._2_2_ = (undefined2)((unkuint10)fVar22 >> 0x30);
              local_6c._0_2_ = (undefined2)((unkuint10)fVar22 >> 0x40);
              local_78._0_2_ = 0xab0e;
              local_78._2_2_ = 0x18b;
              fVar26 = fVar31;
              TAsEFatura_Wolvox_HassasiyetAyarla(*(undefined4 *)(in_stack_00000004 + -8),
                           (int)*(short *)(*(int *)(in_stack_00000004 + -8) + 0x10c),&local_284);
              local_78._0_2_ = 0xab1f;
              local_78._2_2_ = 0x18b;
              SysUtils_FormatFloat(local_284,&local_280);
              local_270 = local_280;
              local_26c = 0x11;
              uVar11 = CONCAT22(local_78._2_2_,(undefined2)local_78);
              local_78._0_2_ = 0xab3f;
              local_78._2_2_ = 0x18b;
              piVar13 = (int *)TDataSet_FieldByName(uVar11,L"SATIS_FIYATI");
              local_78._0_2_ = 0xab44;
              local_78._2_2_ = 0x18b;
              (**(code **)(*piVar13 + 0x5c))();
              local_68 = SUB104(fVar23,0);
              local_64._0_2_ = (undefined2)((unkuint10)fVar23 >> 0x20);
              local_64._2_2_ = (undefined2)((unkuint10)fVar23 >> 0x30);
              local_60._0_2_ = (undefined2)((unkuint10)fVar23 >> 0x40);
              local_6c._0_2_ = 0xab69;
              local_6c._2_2_ = 0x18b;
              fVar29 = fVar26;
              TAsEFatura_Wolvox_HassasiyetAyarla(*(undefined4 *)(in_stack_00000004 + -8),
                           (int)*(short *)(*(int *)(in_stack_00000004 + -8) + 0x10c),&local_28c);
              local_6c._0_2_ = 0xab7a;
              local_6c._2_2_ = 0x18b;
              SysUtils_FormatFloat(local_28c,&local_288);
              local_268 = local_288;
              local_264 = 0x11;
              local_6c._0_2_ = 0xaba2;
              local_6c._2_2_ = 0x18b;
              SysUtils_Format(L"%s=A_%s|S_%s",&local_278,2);
              local_68 = L"䖋\xe88c퀰ﻕ䖋肌ꖸ";
              System__UStrCat(&stack0xffffffec,local_260);
            }
          }
          local_68 = L"䖋肌ꖸ";
          TDataSet_Next(CONCAT22(local_78._2_2_,(undefined2)local_78));
        }
        local_68 = (wchar_t *)0x18babd6;
        SysUtils_Trim(unaff_ESI,&local_290);
        puVar2 = (undefined1 *)local_5c;
        if (local_290 != 0) {
          local_68 = 
          L"開ﵰ\xffff䖋诼局\xe5e8꯮㏿嫀奙襤栐갠Ƌ䖋\xe88c뷴ﺴ\xe9c3젮ﺴ\xf0eb䖋謈\xf840肋Ì"
          ;
          System__UStrCat3(&local_294,L"DVZ_KUR:",unaff_ESI);
          local_68 = L"쀳奚摙ႉ\x2068讬謁豅\xf4e8뒽쏾⻩듈\xebfe诰ࡅ䂋诸첀";
          string__Add(*(undefined4 *)(iVar16 + 0x5c),local_294);
          puVar2 = (undefined1 *)local_5c;
        }
        *in_FS_OFFSET = CONCAT22(local_64._2_2_,(undefined2)local_64);
        local_5c._0_2_ = 0xac20;
        local_5c._2_2_ = 0x18b;
        local_60._0_2_ = 0xac18;
        local_60._2_2_ = 0x18b;
        TObject_Free(CONCAT22(local_78._2_2_,(undefined2)local_78),
                     CONCAT22(local_64._2_2_,(undefined2)local_64),puVar2);
        return;
      }
      local_54._0_2_ = 0xac36;
      local_54._2_2_ = 0x18b;
      piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                                    L"DOVIZ_KUR_AKTAR");
      local_54._0_2_ = 0xac3b;
      local_54._2_2_ = 0x18b;
      iVar12 = (**(code **)(*piVar13 + 100))();
      if ((iVar12 == 2) || (iVar12 - 5U < 2)) {
        local_54._0_2_ = 0;
        local_54._2_2_ = 0;
        local_58._0_2_ = 0;
        local_58._2_2_ = 0;
        local_5c = (undefined4 *)local_298;
        local_60._0_2_ = 0xac62;
        local_60._2_2_ = 0x18b;
        uVar11 = TAsEFatura_Wolvox_FaturaQ(*(undefined4 *)(in_stack_00000004 + -8));
        local_60._0_2_ = 0xac6c;
        local_60._2_2_ = 0x18b;
        piVar13 = (int *)TDataSet_FieldByName(uVar11,L"BLKODU");
        local_60._0_2_ = 0xac71;
        local_60._2_2_ = 0x18b;
        uVar11 = (**(code **)(*piVar13 + 0x68))();
        local_2a0 = (double)CONCAT44(extraout_EDX,uVar11);
        local_198._0_5_ = CONCAT14(0x10,&local_2a0);
        local_60._0_2_ = 0xaca2;
        local_60._2_2_ = 0x18b;
        SysUtils_Format(L"SELECT * FROM FATURA_KUR WHERE BLFTKODU=%d",&local_198,0);
        local_5c._0_2_ = local_298._0_2_;
        local_5c._2_2_ = local_298._2_2_;
        local_60._0_2_ = 0xacba;
        local_60._2_2_ = 0x18b;
        uVar14 = TADRdbmsDataSet_GetConnection(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc));
        uVar11 = CONCAT22(local_5c._2_2_,(undefined2)local_5c);
        local_5c._0_2_ = 0xaccb;
        local_5c._2_2_ = 0x18b;
        uVar11 = TAsGenelCmp_QueryCreate(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),uVar14,uVar11
                             );
        local_78._0_2_ = (undefined2)uVar11;
        local_78._2_2_ = (undefined2)((uint)uVar11 >> 0x10);
        local_60._0_2_ = 0xb02c;
        local_60._2_2_ = 0x18b;
        local_64._0_2_ = (undefined2)*in_FS_OFFSET;
        local_64._2_2_ = (undefined2)((uint)*in_FS_OFFSET >> 0x10);
        *in_FS_OFFSET = &local_64;
        local_68 = (wchar_t *)0x18bace6;
        local_5c = (undefined4 *)&stack0xfffffffc;
        System__UStrLAsg(&stack0xffffffec,0);
        local_68 = (wchar_t *)0x18bacee;
        TDataSet_First(CONCAT22(local_78._2_2_,(undefined2)local_78));
        while (*(char *)(CONCAT22(local_78._2_2_,(undefined2)local_78) + 0xa5) == '\0') {
          fVar22 = fVar30;
          fVar23 = in_ST5;
          fVar28 = in_ST6;
          fVar32 = fVar25;
          fVar27 = fVar31;
          fVar24 = fVar26;
          if (unaff_ESI != 0) {
            local_68 = L"䖋謈\xf840肋Ì";
            System__UStrCat(&stack0xffffffec,&DAT_018c413c);
            fVar22 = fVar30;
            fVar23 = in_ST5;
            fVar28 = in_ST6;
            fVar32 = fVar25;
            fVar27 = fVar31;
            fVar24 = fVar26;
          }
          fVar26 = fVar29;
          fVar31 = fVar24;
          fVar25 = fVar27;
          in_ST6 = fVar32;
          in_ST5 = in_ST7;
          fVar30 = fVar28;
          local_68 = L"ႋ勿荤׸蔏µ";
          piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                                        L"DOVIZ_KUR_AKTAR");
          local_68 = L"\xf883༅떅";
          iVar12 = (**(code **)(*piVar13 + 100))();
          if (iVar12 == 5) {
            local_68 = (wchar_t *)&local_2a4;
            local_6c._0_2_ = 0xad3e;
            local_6c._2_2_ = 0x18b;
            in_ST7 = in_ST6;
            piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_78._2_2_,(undefined2)local_78),
                                          L"DOVIZ_BIRIMI");
            local_6c._0_2_ = 0xad49;
            local_6c._2_2_ = 0x18b;
            in_ST6 = in_ST5;
            (**(code **)(*piVar13 + 0x74))(piVar13,&local_2a8);
            local_240 = local_2a8;
            local_23c[0] = 0x11;
            local_6c._0_2_ = 0xad69;
            local_6c._2_2_ = 0x18b;
            in_ST5 = fVar30;
            piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_78._2_2_,(undefined2)local_78),
                                          L"DOVIZ_SATIS");
            local_6c._0_2_ = 0xad6e;
            local_6c._2_2_ = 0x18b;
            fVar30 = fVar23;
            (**(code **)(*piVar13 + 0x5c))();
            local_68 = SUB104(fVar22,0);
            local_64._0_2_ = (undefined2)((unkuint10)fVar22 >> 0x20);
            local_64._2_2_ = (undefined2)((unkuint10)fVar22 >> 0x30);
            local_60._0_2_ = (undefined2)((unkuint10)fVar22 >> 0x40);
            local_6c._0_2_ = 0xad93;
            local_6c._2_2_ = 0x18b;
            fVar29 = fVar26;
            TAsEFatura_Wolvox_HassasiyetAyarla(*(undefined4 *)(in_stack_00000004 + -8),
                         (int)*(short *)(*(int *)(in_stack_00000004 + -8) + 0x10c),&local_2b0);
            local_6c._0_2_ = 0xada4;
            local_6c._2_2_ = 0x18b;
            SysUtils_FormatFloat(local_2b0,&local_2ac);
            local_238 = local_2ac;
            local_234 = 0x11;
            local_6c._0_2_ = 0xadcc;
            local_6c._2_2_ = 0x18b;
            SysUtils_Format(L"%s=S_%s",&local_240,1);
            local_68 = L"\xe4e9\x01謀ࡅ䂋诸첀";
            System__UStrCat(&stack0xffffffec,local_2a4);
          }
          else {
            local_68 = L"ႋ勿荤۸蔏µ";
            piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                                          L"DOVIZ_KUR_AKTAR");
            local_68 = L"\xf883༆떅";
            iVar12 = (**(code **)(*piVar13 + 100))();
            if (iVar12 == 6) {
              local_68 = (wchar_t *)&local_2b4;
              local_6c._0_2_ = 0xae17;
              local_6c._2_2_ = 0x18b;
              in_ST7 = in_ST6;
              piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_78._2_2_,(undefined2)local_78),
                                            L"DOVIZ_BIRIMI");
              local_6c._0_2_ = 0xae22;
              local_6c._2_2_ = 0x18b;
              in_ST6 = in_ST5;
              (**(code **)(*piVar13 + 0x74))(piVar13,&local_2b8);
              local_240 = local_2b8;
              local_23c[0] = 0x11;
              local_6c._0_2_ = 0xae42;
              local_6c._2_2_ = 0x18b;
              in_ST5 = fVar30;
              piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_78._2_2_,(undefined2)local_78),
                                            L"DOVIZ_ALIS");
              local_6c._0_2_ = 0xae47;
              local_6c._2_2_ = 0x18b;
              fVar30 = fVar23;
              (**(code **)(*piVar13 + 0x5c))();
              local_68 = SUB104(fVar22,0);
              local_64._0_2_ = (undefined2)((unkuint10)fVar22 >> 0x20);
              local_64._2_2_ = (undefined2)((unkuint10)fVar22 >> 0x30);
              local_60._0_2_ = (undefined2)((unkuint10)fVar22 >> 0x40);
              local_6c._0_2_ = 0xae6c;
              local_6c._2_2_ = 0x18b;
              fVar29 = fVar26;
              TAsEFatura_Wolvox_HassasiyetAyarla(*(undefined4 *)(in_stack_00000004 + -8),
                           (int)*(short *)(*(int *)(in_stack_00000004 + -8) + 0x10c),&local_2c0);
              local_6c._0_2_ = 0xae7d;
              local_6c._2_2_ = 0x18b;
              SysUtils_FormatFloat(local_2c0,&local_2bc);
              local_238 = local_2bc;
              local_234 = 0x11;
              local_6c._0_2_ = 0xaea5;
              local_6c._2_2_ = 0x18b;
              SysUtils_Format(L"%s=A_%s",&local_240,1);
              local_68 = (wchar_t *)0x18baeb3;
              System__UStrCat(&stack0xffffffec,local_2b4);
            }
            else {
              local_68 = (wchar_t *)&local_2c4;
              local_6c._0_2_ = 0xaecc;
              local_6c._2_2_ = 0x18b;
              piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_78._2_2_,(undefined2)local_78),
                                            L"DOVIZ_BIRIMI");
              local_6c._0_2_ = 0xaed7;
              local_6c._2_2_ = 0x18b;
              (**(code **)(*piVar13 + 0x74))(piVar13,&local_2c8);
              local_278 = local_2c8;
              local_274 = 0x11;
              local_6c._0_2_ = 0xaef7;
              local_6c._2_2_ = 0x18b;
              piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_78._2_2_,(undefined2)local_78),
                                            L"DOVIZ_ALIS");
              local_6c._0_2_ = 0xaefc;
              local_6c._2_2_ = 0x18b;
              in_ST7 = fVar25;
              fVar25 = fVar31;
              fVar31 = fVar26;
              (**(code **)(*piVar13 + 0x5c))();
              local_74._0_2_ = SUB102(fVar22,0);
              local_74._2_2_ = (undefined2)((unkuint10)fVar22 >> 0x10);
              local_70._0_2_ = (undefined2)((unkuint10)fVar22 >> 0x20);
              local_70._2_2_ = (undefined2)((unkuint10)fVar22 >> 0x30);
              local_6c._0_2_ = (undefined2)((unkuint10)fVar22 >> 0x40);
              local_78._0_2_ = 0xaf21;
              local_78._2_2_ = 0x18b;
              fVar26 = fVar31;
              TAsEFatura_Wolvox_HassasiyetAyarla(*(undefined4 *)(in_stack_00000004 + -8),
                           (int)*(short *)(*(int *)(in_stack_00000004 + -8) + 0x10c),&local_2d0);
              local_78._0_2_ = 0xaf32;
              local_78._2_2_ = 0x18b;
              SysUtils_FormatFloat(local_2d0,&local_2cc);
              local_270 = local_2cc;
              local_26c = 0x11;
              uVar11 = CONCAT22(local_78._2_2_,(undefined2)local_78);
              local_78._0_2_ = 0xaf52;
              local_78._2_2_ = 0x18b;
              piVar13 = (int *)TDataSet_FieldByName(uVar11,L"DOVIZ_SATIS");
              local_78._0_2_ = 0xaf57;
              local_78._2_2_ = 0x18b;
              (**(code **)(*piVar13 + 0x5c))();
              local_68 = SUB104(fVar23,0);
              local_64._0_2_ = (undefined2)((unkuint10)fVar23 >> 0x20);
              local_64._2_2_ = (undefined2)((unkuint10)fVar23 >> 0x30);
              local_60._0_2_ = (undefined2)((unkuint10)fVar23 >> 0x40);
              local_6c._0_2_ = 0xaf7c;
              local_6c._2_2_ = 0x18b;
              fVar29 = fVar26;
              TAsEFatura_Wolvox_HassasiyetAyarla(*(undefined4 *)(in_stack_00000004 + -8),
                           (int)*(short *)(*(int *)(in_stack_00000004 + -8) + 0x10c),&local_2d8);
              local_6c._0_2_ = 0xaf8d;
              local_6c._2_2_ = 0x18b;
              SysUtils_FormatFloat(local_2d8,&local_2d4);
              local_268 = local_2d4;
              local_264 = 0x11;
              local_6c._0_2_ = 0xafb5;
              local_6c._2_2_ = 0x18b;
              SysUtils_Format(L"%s=A_%s|S_%s",&local_278,2);
              local_68 = L"䖋\xe88c찝ﻕ䖋肌ꖸ";
              System__UStrCat(&stack0xffffffec,local_2c4);
            }
          }
          local_68 = L"䖋肌ꖸ";
          TDataSet_Next(CONCAT22(local_78._2_2_,(undefined2)local_78));
        }
        local_68 = (wchar_t *)0x18bafe9;
        SysUtils_Trim(unaff_ESI,&local_2dc);
        puVar2 = (undefined1 *)local_5c;
        if (local_2dc != 0) {
          local_68 = (wchar_t *)0x18bb005;
          System__UStrCat3(&local_2e0,L"DVZ_KUR:",unaff_ESI);
          local_68 = (wchar_t *)0x18bb016;
          string__Add(*(undefined4 *)(iVar16 + 0x5c),local_2e0);
          puVar2 = (undefined1 *)local_5c;
        }
        *in_FS_OFFSET = CONCAT22(local_64._2_2_,(undefined2)local_64);
        local_5c._0_2_ = 0xb033;
        local_5c._2_2_ = 0x18b;
        local_60._0_2_ = 0xb02b;
        local_60._2_2_ = 0x18b;
        TObject_Free(CONCAT22(local_78._2_2_,(undefined2)local_78),
                     CONCAT22(local_64._2_2_,(undefined2)local_64),puVar2);
        return;
      }
    }
  }
  local_54._0_2_ = 0xb046;
  local_54._2_2_ = 0x18b;
  piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),L"VADESI");
  local_54._0_2_ = 0xb04b;
  local_54._2_2_ = 0x18b;
  (**(code **)(*piVar13 + 0x54))();
  fVar22 = fVar29;
  if (((float10)0.0 < fVar30) && (*(char *)(iVar16 + 200) == '\0')) {
    local_54._0_2_ = 0xb081;
    local_54._2_2_ = 0x18b;
    piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                                  L"VADE_EKLE");
    local_54._0_2_ = 0xb086;
    local_54._2_2_ = 0x18b;
    iVar12 = (**(code **)(*piVar13 + 100))();
    if (iVar12 == 1) {
      local_54._0_2_ = 0xb0a0;
      local_54._2_2_ = 0x18b;
      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                    L"VADESI");
      local_54._0_2_ = 0xb0a5;
      local_54._2_2_ = 0x18b;
      (**(code **)(*piVar13 + 0x54))();
      local_104 = (double)in_ST5;
      in_ST5 = (float10)local_104;
      local_54._0_2_ = 0xb0b7;
      local_54._2_2_ = 0x18b;
      uVar11 = System__TRUNC();
      local_198 = (double)CONCAT44(extraout_EDX_00,uVar11);
      local_10c = (double)(longlong)local_198;
      local_54._0_2_ = (undefined2)((ulonglong)local_10c >> 0x20);
      local_54._2_2_ = (short)((ulonglong)local_10c >> 0x30);
      local_58._0_2_ = SUB82(local_10c,0);
      local_58._2_2_ = (short)((ulonglong)local_10c >> 0x10);
      local_5c._0_2_ = 0xb0ec;
      local_5c._2_2_ = 0x18b;
      fVar22 = fVar29;
      SysUtils_DateTimeToString(&local_40,*(undefined4 *)PTR_DAT_026cdd70);
      local_54._0_2_ = 0xb0ff;
      local_54._2_2_ = 0x18b;
      System__UStrCat3(&local_2e4,L"Fatura Vadesi : ",local_40);
      local_54._0_2_ = 0xb110;
      local_54._2_2_ = 0x18b;
      string__Add(*(undefined4 *)(iVar16 + 0x5c),local_2e4);
    }
  }
  local_54._0_2_ = 0xb123;
  local_54._2_2_ = 0x18b;
  piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                L"EFATURA_TURU");
  local_54._0_2_ = 0xb128;
  local_54._2_2_ = 0x18b;
  iVar12 = (**(code **)(*piVar13 + 100))();
  if (iVar12 == 2) {
    local_54._0_2_ = 0xb140;
    local_54._2_2_ = 0x18b;
    piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                  L"EFATURA_ETICARET");
    local_54._0_2_ = 0xb145;
    local_54._2_2_ = 0x18b;
    iVar12 = (**(code **)(*piVar13 + 100))();
    if (iVar12 == 1) {
      local_54._0_2_ = 0xb158;
      local_54._2_2_ = 0x18b;
      string__Add(*(undefined4 *)(iVar16 + 0x5c),&DAT_018c4360);
      local_54._0_2_ = 0xb16b;
      local_54._2_2_ = 0x18b;
      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                    L"EFATURA_GONDTIPI");
      local_54._0_2_ = 0xb170;
      local_54._2_2_ = 0x18b;
      iVar12 = (**(code **)(*piVar13 + 100))();
      if (iVar12 == 1) {
        local_54._0_2_ = 0xb183;
        local_54._2_2_ = 0x18b;
        string__Add(*(undefined4 *)(iVar16 + 0x5c),&DAT_018c43c0);
      }
    }
  }
  local_54._0_2_ = 0xb18e;
  local_54._2_2_ = 0x18b;
  cVar9 = TAsEFatura_Wolvox_GetSenaryo(*(undefined4 *)(in_stack_00000004 + -8));
  if (cVar9 == '\x03') {
    local_54._0_2_ = 0xb1a5;
    local_54._2_2_ = 0x18b;
    piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                  L"EFATURA_BEDELSIZ");
    local_54._0_2_ = 0xb1aa;
    local_54._2_2_ = 0x18b;
    iVar12 = (**(code **)(*piVar13 + 100))();
    if (iVar12 == 1) {
      local_54._0_2_ = 0xb1bd;
      local_54._2_2_ = 0x18b;
      string__Add(*(undefined4 *)(iVar16 + 0x5c),&DAT_018c442c);
    }
  }
  if (*(char *)(*(int *)(in_stack_00000004 + -8) + 0x84) == '\0') {
    local_58._0_2_ = 0xb47a;
    local_58._2_2_ = 0x18b;
    local_5c._0_2_ = (undefined2)*in_FS_OFFSET;
    local_5c._2_2_ = (short)((uint)*in_FS_OFFSET >> 0x10);
    *in_FS_OFFSET = &local_5c;
    local_60._0_2_ = 0;
    local_60._2_2_ = 0;
    local_64._0_2_ = 0;
    local_64._2_2_ = 0;
    local_68 = (wchar_t *)0x18bb1f3;
    local_54 = (wchar_t **)&stack0xfffffffc;
    uVar11 = TADRdbmsDataSet_GetConnection(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc));
    local_68 = (wchar_t *)0x18bb208;
    TAsGenelCmp_QueryCreate(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),uVar11,
                 L"SELECT * FROM EFATURA_OPSALAN WHERE MODUL_KODU=\'FATURA\'");
    local_68 = (wchar_t *)0x0;
    local_6c._0_2_ = 0;
    local_6c._2_2_ = 0;
    local_70._0_2_ = 0xb222;
    local_70._2_2_ = 0x18b;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),L"BLKODU");
    local_70._0_2_ = 0xb22d;
    local_70._2_2_ = 0x18b;
    TMyField_GetAsString(uVar11,&local_2ec);
    local_70._0_2_ = 0xb243;
    local_70._2_2_ = 0x18b;
    System__UStrCat3(local_2e8,L"SELECT * FROM FATURA WHERE BLKODU=",local_2ec);
    local_70._0_2_ = local_2e8._0_2_;
    local_70._2_2_ = local_2e8._2_2_;
    local_74._0_2_ = 0xb25b;
    local_74._2_2_ = 0x18b;
    uVar14 = TADRdbmsDataSet_GetConnection(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc));
    uVar11 = CONCAT22(local_70._2_2_,(undefined2)local_70);
    local_70._0_2_ = 0xb26c;
    local_70._2_2_ = 0x18b;
    uVar11 = TAsGenelCmp_QueryCreate(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),uVar14,uVar11);
    local_74._0_2_ = (undefined2)uVar11;
    local_74._2_2_ = (undefined2)((uint)uVar11 >> 0x10);
    uVar11 = CONCAT22(local_70._2_2_,(undefined2)local_70);
    local_70._0_2_ = 0xb277;
    local_70._2_2_ = 0x18b;
    TDataSet_First(uVar11);
    do {
      if (*(char *)(CONCAT22(local_70._2_2_,(undefined2)local_70) + 0xa5) != '\0') {
        uVar11 = CONCAT22(local_70._2_2_,(undefined2)local_70);
        local_70._0_2_ = 0xb423;
        local_70._2_2_ = 0x18b;
        TAsGenelCmp_SQLCalistir2(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),uVar11,
                     L"SELECT YENITL_SIMGESI, PARA_SIMGESI FROM AYAR");
        uVar11 = CONCAT22(local_70._2_2_,(undefined2)local_70);
        local_70._0_2_ = 0xb430;
        local_70._2_2_ = 0x18b;
        piVar13 = (int *)TDataSet_FieldByName(uVar11,L"YENITL_SIMGESI");
        local_70._0_2_ = 0xb435;
        local_70._2_2_ = 0x18b;
        iVar16 = (**(code **)(*piVar13 + 100))();
        if (iVar16 == 1) {
          local_70._0_2_ = 0xb445;
          local_70._2_2_ = 0x18b;
          System__UStrLAsg(&stack0xfffffff0,&DAT_018c4674);
        }
        else {
          uVar11 = CONCAT22(local_70._2_2_,(undefined2)local_70);
          local_70._0_2_ = 0xb454;
          local_70._2_2_ = 0x18b;
          piVar13 = (int *)TDataSet_FieldByName(uVar11,L"PARA_SIMGESI");
          local_70._0_2_ = 0xb45c;
          local_70._2_2_ = 0x18b;
          (**(code **)(*piVar13 + 0x74))(piVar13,&stack0xfffffff0);
        }
        uVar11 = CONCAT22(local_64._2_2_,(undefined2)local_64);
        *in_FS_OFFSET = CONCAT22(local_6c._2_2_,(undefined2)local_6c);
        local_64._0_2_ = 0xb481;
        local_64._2_2_ = 0x18b;
        local_68 = L"䖋\xe890떓ﺴ\xe9c3뿍ﺴ\xe8eb䖋謈\xf840肋Ì";
        TObject_Free(CONCAT22(local_70._2_2_,(undefined2)local_70),
                     CONCAT22(local_6c._2_2_,(undefined2)local_6c),uVar11);
        local_68 = L"\xe9c3뿍ﺴ\xe8eb䖋謈\xf840肋Ì";
        TObject_Free(CONCAT22(local_74._2_2_,(undefined2)local_74));
        return;
      }
      uVar11 = CONCAT22(local_70._2_2_,(undefined2)local_70);
      local_70._0_2_ = 0xb289;
      local_70._2_2_ = 0x18b;
      piVar13 = (int *)TDataSet_FieldByName(uVar11,L"ALAN_ADI");
      local_70._0_2_ = 0xb294;
      local_70._2_2_ = 0x18b;
      (**(code **)(*piVar13 + 0x74))(piVar13,&local_2f0);
      local_70._0_2_ = 0xb2a2;
      local_70._2_2_ = 0x18b;
      iVar12 = TDataSet_FieldByName(CONCAT22(local_74._2_2_,(undefined2)local_74),local_2f0);
      fVar30 = in_ST5;
      if (*(char *)(iVar12 + 0x44) == '\x06') {
        uVar11 = CONCAT22(local_70._2_2_,(undefined2)local_70);
        local_70._0_2_ = 0xb2b9;
        local_70._2_2_ = 0x18b;
        piVar13 = (int *)TDataSet_FieldByName(uVar11,L"HASSASIYET");
        local_70._0_2_ = 0xb2be;
        local_70._2_2_ = 0x18b;
        iVar12 = (**(code **)(*piVar13 + 100))();
        fVar30 = in_ST5;
        if (iVar12 < 1) goto LAB_018bb37a;
        uVar11 = CONCAT22(local_70._2_2_,(undefined2)local_70);
        local_70._0_2_ = 0xb2d3;
        local_70._2_2_ = 0x18b;
        piVar13 = (int *)TDataSet_FieldByName(uVar11,L"ALAN_ADI_XML");
        local_70._0_2_ = 0xb2de;
        local_70._2_2_ = 0x18b;
        (**(code **)(*piVar13 + 0x74))(piVar13,&local_2f8);
        local_70._0_2_ = (undefined2)local_2f8;
        local_70._2_2_ = (undefined2)((uint)local_2f8 >> 0x10);
        local_74._0_2_ = 0x45d0;
        local_74._2_2_ = 0x18c;
        local_78._0_2_ = 0xb2f6;
        local_78._2_2_ = 0x18b;
        piVar13 = (int *)TDataSet_FieldByName(local_2f8,L"ALAN_ADI");
        local_78._0_2_ = 0xb301;
        local_78._2_2_ = 0x18b;
        (**(code **)(*piVar13 + 0x74))(piVar13,&local_300);
        local_78._0_2_ = 0xb30f;
        local_78._2_2_ = 0x18b;
        piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_74._2_2_,(undefined2)local_74),local_300);
        local_78._0_2_ = 0xb314;
        local_78._2_2_ = 0x18b;
        fVar30 = in_ST6;
        in_ST6 = in_ST7;
        in_ST7 = fVar25;
        fVar25 = fVar31;
        fVar31 = fVar26;
        fVar26 = fVar29;
        fVar29 = fVar22;
        (**(code **)(*piVar13 + 0x5c))();
        uStack_80 = SUB102(in_ST5,0);
        uStack_7e = (undefined2)((unkuint10)in_ST5 >> 0x10);
        local_7c = (undefined2)((unkuint10)in_ST5 >> 0x20);
        uStack_7a = (undefined2)((unkuint10)in_ST5 >> 0x30);
        local_78._0_2_ = (undefined2)((unkuint10)in_ST5 >> 0x40);
        uStack_84._0_2_ = 0xb328;
        uStack_84._2_2_ = 0x18b;
        fVar22 = fVar29;
        piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_70._2_2_,(undefined2)local_70),L"HASSASIYET");
        uStack_84._0_2_ = 0xb32d;
        uStack_84._2_2_ = 0x18b;
        uVar11 = (**(code **)(*piVar13 + 100))();
        local_6c._0_2_ = 0xb340;
        local_6c._2_2_ = 0x18b;
        TAsEFatura_Wolvox_HassasiyetAyarla(*(undefined4 *)(in_stack_00000004 + -8),uVar11,&local_304);
        local_6c._0_2_ = 0xb351;
        local_6c._2_2_ = 0x18b;
        SysUtils_FormatFloat(local_304,local_2fc);
        local_6c._0_2_ = local_2fc._0_2_;
        local_6c._2_2_ = local_2fc._2_2_;
        local_70._0_2_ = 0xb367;
        local_70._2_2_ = 0x18b;
        System__UStrCatN(&local_2f4,3);
        local_70._0_2_ = 0xb378;
        local_70._2_2_ = 0x18b;
        string__Add(*(undefined4 *)(iVar16 + 0x5c),local_2f4);
      }
      else {
LAB_018bb37a:
        uVar11 = CONCAT22(local_70._2_2_,(undefined2)local_70);
        local_70._0_2_ = 0xb387;
        local_70._2_2_ = 0x18b;
        piVar13 = (int *)TDataSet_FieldByName(uVar11,L"ALAN_ADI_XML");
        local_70._0_2_ = 0xb392;
        local_70._2_2_ = 0x18b;
        (**(code **)(*piVar13 + 0x74))(piVar13,&local_30c);
        local_70._0_2_ = (undefined2)local_30c;
        local_70._2_2_ = (undefined2)((uint)local_30c >> 0x10);
        local_74._0_2_ = 0x45d0;
        local_74._2_2_ = 0x18c;
        local_78._0_2_ = 0xb3aa;
        local_78._2_2_ = 0x18b;
        piVar13 = (int *)TDataSet_FieldByName(local_30c,L"ALAN_ADI");
        local_78._0_2_ = 0xb3b5;
        local_78._2_2_ = 0x18b;
        (**(code **)(*piVar13 + 0x74))(piVar13,&local_314);
        local_6c._0_2_ = 0xb3c3;
        local_6c._2_2_ = 0x18b;
        uVar11 = TDataSet_FieldByName(CONCAT22(local_74._2_2_,(undefined2)local_74),local_314);
        local_6c._0_2_ = 0xb3ce;
        local_6c._2_2_ = 0x18b;
        TField_GetDisplayText(uVar11,local_310);
        local_6c._0_2_ = local_310._0_2_;
        local_6c._2_2_ = local_310._2_2_;
        local_70._0_2_ = 0xb3e4;
        local_70._2_2_ = 0x18b;
        System__UStrCatN(&local_308,3);
        local_70._0_2_ = 0xb3f5;
        local_70._2_2_ = 0x18b;
        string__Add(*(undefined4 *)(iVar16 + 0x5c),local_308);
      }
      uVar11 = CONCAT22(local_70._2_2_,(undefined2)local_70);
      local_70._0_2_ = 0xb3fd;
      local_70._2_2_ = 0x18b;
      TDataSet_Next(uVar11);
      in_ST5 = fVar30;
    } while( true );
  }
  local_54._0_2_ = 0xc004;
  local_54._2_2_ = 0x18b;
  piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                L"EFATURA_TURU");
  local_54._0_2_ = 0xc009;
  local_54._2_2_ = 0x18b;
  iVar12 = (**(code **)(*piVar13 + 100))();
  if ((iVar12 == 2) && (*(char *)(iVar16 + 200) != '\0')) {
    local_54._0_2_ = 0xc035;
    local_54._2_2_ = 0x18b;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                          L"EFATURA_SITE_ADI");
    local_54._0_2_ = 0xc040;
    local_54._2_2_ = 0x18b;
    TMyField_GetAsString(uVar11,local_3dc);
    local_54._0_2_ = 0xc053;
    local_54._2_2_ = 0x18b;
    System__UStrAsg(iVar16 + 0xc4,local_3dc[0]);
    local_54._0_2_ = 0xc066;
    local_54._2_2_ = 0x18b;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                          L"EFATURA_ARACI_FIRMA");
    local_54._0_2_ = 0xc071;
    local_54._2_2_ = 0x18b;
    TMyField_GetAsString(uVar11,&local_3e0);
    local_54._0_2_ = 0xc084;
    local_54._2_2_ = 0x18b;
    System__UStrAsg(iVar16 + 0xbc,local_3e0);
    local_54._0_2_ = 0xc097;
    local_54._2_2_ = 0x18b;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                          L"EFATURA_TFIRMA_ADI");
    local_54._0_2_ = 0xc0a2;
    local_54._2_2_ = 0x18b;
    TMyField_GetAsString(uVar11,auStack_3f4 + 4);
    local_54._0_2_ = 0xc0b5;
    local_54._2_2_ = 0x18b;
    System__UStrAsg(iVar16 + 0xcc,local_3e4);
    local_54._0_2_ = 0xc0c8;
    local_54._2_2_ = 0x18b;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                          L"EFATURA_TFIRMA_VKN");
    local_54._0_2_ = 0xc0d3;
    local_54._2_2_ = 0x18b;
    TMyField_GetAsString(uVar11,auStack_3f4 + 3);
    local_54._0_2_ = 0xc0e6;
    local_54._2_2_ = 0x18b;
    System__UStrAsg(iVar16 + 0xd0,auStack_3f4[3]);
  }
  if (*(int *)(*(int *)(in_stack_00000004 + -8) + 100) != 0) {
    local_54._0_2_ = 0xc10c;
    local_54._2_2_ = 0x18b;
    piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                                  L"DISMODUL_BILG_GONDER");
    local_54._0_2_ = 0xc111;
    local_54._2_2_ = 0x18b;
    iVar12 = (**(code **)(*piVar13 + 100))();
    if (iVar12 == 1) {
      local_54._0_2_ = 0;
      local_54._2_2_ = 0;
      local_58._0_2_ = 0xc12d;
      local_58._2_2_ = 0x18b;
      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                    L"BLKODU");
      local_58._0_2_ = 0xc132;
      local_58._2_2_ = 0x18b;
      uVar11 = (**(code **)(*piVar13 + 0x68))();
      local_58._0_2_ = (short)extraout_EDX_01;
      local_58._2_2_ = (short)((uint)extraout_EDX_01 >> 0x10);
      local_5c._0_2_ = (undefined2)uVar11;
      local_5c._2_2_ = (short)((uint)uVar11 >> 0x10);
      local_60._0_2_ = 0xc13f;
      local_60._2_2_ = 0x18b;
      Variants__VarFromInt64(&local_3f8);
      local_240 = local_3f8;
      *(undefined4 *)(local_23c + (uint)bVar21 * -8) = auStack_3f4[(uint)bVar21 * -2];
      (&local_238)[(uint)bVar21 * -2 + (uint)bVar21 * -2] =
           auStack_3f4[(uint)bVar21 * -2 + (uint)bVar21 * -2 + 1];
      (&local_238 + (uint)bVar21 * -2 + (uint)bVar21 * -2)[(uint)bVar21 * -2 + 1] =
           (auStack_3f4 + (uint)bVar21 * -2 + (uint)bVar21 * -2 + 1)[(uint)bVar21 * -2 + 1];
      local_58._0_2_ = 0xc16c;
      local_58._2_2_ = 0x18b;
      TAsGenelCmp_DataSetAcInt(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),
                   *(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 100),&local_240);
      local_58._0_2_ = 0xc17d;
      local_58._2_2_ = 0x18b;
      iVar12 = (**(code **)(**(int **)(*(int *)(in_stack_00000004 + -8) + 100) + 0x17c))();
      if (0 < iVar12) {
        local_54._0_2_ = 0xc193;
        local_54._2_2_ = 0x18b;
        TDataSet_First(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 100));
        while (uVar10 = *(char *)(*(int *)(*(int *)(in_stack_00000004 + -8) + 100) + 0xa5) == '\0',
              (bool)uVar10) {
          local_54._0_2_ = 0xc1ab;
          local_54._2_2_ = 0x18b;
          uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 100),L"MODUL");
          local_54._0_2_ = 0xc1b6;
          local_54._2_2_ = 0x18b;
          TMyField_GetAsString(uVar11,&local_3fc);
          local_54._0_2_ = 0xc1c6;
          local_54._2_2_ = 0x18b;
          System__UStrEqual(local_3fc,L"IRSALIYE");
          if ((bool)uVar10) {
LAB_018bc216:
            local_54._0_2_ = 0xc222;
            local_54._2_2_ = 0x18b;
            iVar12 = TDisModul_Create(&LAB_01304b54,1);
            local_54._0_2_ = 0xc231;
            local_54._2_2_ = 0x18b;
            TDisModul__Add(*(undefined4 *)(iVar16 + 0xc),iVar12);
            *(undefined1 *)(iVar12 + 8) = 1;
            local_54._0_2_ = 0xc248;
            local_54._2_2_ = 0x18b;
            uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 100),
                                  L"EVRAK_NO");
            local_54._0_2_ = 0xc253;
            local_54._2_2_ = 0x18b;
            TMyField_GetAsString(uVar11,&local_408);
            local_54._0_2_ = 0xc261;
            local_54._2_2_ = 0x18b;
            System__UStrAsg(iVar12 + 0xc,local_408);
            local_54._0_2_ = 0xc274;
            local_54._2_2_ = 0x18b;
            piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 100),
                                          L"TARIHI");
            local_54._0_2_ = 0xc279;
            local_54._2_2_ = 0x18b;
            (**(code **)(*piVar13 + 0x54))();
            *(double *)(iVar12 + 0x10) = (double)in_ST5;
            local_54._0_2_ = 0xc293;
            local_54._2_2_ = 0x18b;
            iVar16 = TDataSet_FindField(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                                  L"DISMODUL_IRS_DESPATCH");
            if (iVar16 == 0) {
LAB_018bc2b5:
              uVar10 = 0;
            }
            else {
              local_54._0_2_ = 0xc2ad;
              local_54._2_2_ = 0x18b;
              piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc)
                                            ,L"DISMODUL_IRS_DESPATCH");
              local_54._0_2_ = 0xc2b2;
              local_54._2_2_ = 0x18b;
              iVar16 = (**(code **)(*piVar13 + 100))();
              if (iVar16 != 1) goto LAB_018bc2b5;
              uVar10 = 1;
            }
            *(undefined1 *)(iVar12 + 0x18) = uVar10;
            local_58._0_2_ = 0xc417;
            local_58._2_2_ = 0x18b;
            local_5c._0_2_ = (undefined2)*in_FS_OFFSET;
            local_5c._2_2_ = (short)((uint)*in_FS_OFFSET >> 0x10);
            *in_FS_OFFSET = &local_5c;
            local_60._0_2_ = 0;
            local_60._2_2_ = 0;
            local_64._0_2_ = 0;
            local_64._2_2_ = 0;
            local_68 = (wchar_t *)&local_410;
            local_6c._0_2_ = 0xc2ea;
            local_6c._2_2_ = 0x18b;
            local_54 = (wchar_t **)&stack0xfffffffc;
            piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 100),
                                          L"BLDMKODU");
            local_6c._0_2_ = 0xc2ef;
            local_6c._2_2_ = 0x18b;
            uVar11 = (**(code **)(*piVar13 + 0x68))();
            local_198 = (double)CONCAT44(extraout_EDX_02,uVar11);
            local_240 = &local_198;
            local_23c[0] = 0x10;
            local_6c._0_2_ = 0xc31e;
            local_6c._2_2_ = 0x18b;
            SysUtils_QuotedStr(L"SIPARIS2",&local_414);
            local_238 = local_414;
            local_234 = 0x11;
            local_6c._0_2_ = 0xc346;
            local_6c._2_2_ = 0x18b;
            SysUtils_Format(L"WHERE BLIRKODU=%d AND MODUL=%s",&local_240,1);
            local_68 = (wchar_t *)0x18bc35c;
            System__UStrCat3(&local_40c,L"SELECT FIRST 1 * FROM IRSALIYE_DISMODUL ",local_410);
            local_68 = local_40c;
            local_6c._0_2_ = 0xc371;
            local_6c._2_2_ = 0x18b;
            uVar11 = TADRdbmsDataSet_GetConnection(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58));
            pwVar7 = local_68;
            local_68 = (wchar_t *)0x18bc382;
            uVar11 = TAsGenelCmp_QueryCreate(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),uVar11,
                                  pwVar7);
            local_6c._0_2_ = (undefined2)uVar11;
            local_6c._2_2_ = (undefined2)((uint)uVar11 >> 0x10);
            local_68 = (wchar_t *)0x18bc392;
            piVar13 = (int *)TDataSet_FieldByName(uVar11,L"BLKODU");
            local_68 = 
            L"廙甀茇ø恶˫屾Ʋﲡお\xe801颣ﾫ䎉謄у䃆Ȉ咺豏謁顅\xe8e8햟跾\xec95\xfffb诿（瑑開ﯬ\xffff䎋茄ೀ鳨듎뫾㨰ƌ䖋\xe898龿ﻕႋ勿譔у壝鬐䏆\x18쀳奚摙ႉṨ评謁顅\xf6e8뒥쏾ラ뒰\xebfe诰ࡅ䂋诸摀볨햷课ࡅ䂋诸摀뢀¥"
            ;
            iVar16 = (**(code **)(*piVar13 + 0x68))();
            if (extraout_EDX_03 == 0) {
              if (iVar16 == 0) goto LAB_018bc401;
            }
            else if (extraout_EDX_03 < 1) goto LAB_018bc401;
            local_68 = 
            L"䎉謄у䃆Ȉ咺豏謁顅\xe8e8햟跾\xec95\xfffb诿（瑑開ﯬ\xffff䎋茄ೀ鳨듎뫾㨰ƌ䖋\xe898龿ﻕႋ勿譔у壝鬐䏆\x18쀳奚摙ႉṨ评謁顅\xf6e8뒥쏾ラ뒰\xebfe诰ࡅ䂋诸摀볨햷课ࡅ䂋诸摀뢀¥"
            ;
            uVar11 = TDisModul_Create(&LAB_01304b54,1);
            *(undefined4 *)(iVar12 + 4) = uVar11;
            *(undefined1 *)(*(int *)(iVar12 + 4) + 8) = 2;
            local_68 = (wchar_t *)0x18bc3c8;
            piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_6c._2_2_,(undefined2)local_6c),L"EVRAK_NO")
            ;
            local_68 = 
            L"開ﯬ\xffff䎋茄ೀ鳨듎뫾㨰ƌ䖋\xe898龿ﻕႋ勿譔у壝鬐䏆\x18쀳奚摙ႉṨ评謁顅\xf6e8뒥쏾ラ뒰\xebfe诰ࡅ䂋诸摀볨햷课ࡅ䂋诸摀뢀¥"
            ;
            (**(code **)(*piVar13 + 0x74))(piVar13,&local_418);
            local_68 = (wchar_t *)0x18bc3e4;
            System__UStrAsg(*(int *)(iVar12 + 4) + 0xc,local_418);
            local_68 = 
            L"ႋ勿譔у壝鬐䏆\x18쀳奚摙ႉṨ评謁顅\xf6e8뒥쏾ラ뒰\xebfe诰ࡅ䂋诸摀볨햷课ࡅ䂋诸摀뢀¥"
            ;
            piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_6c._2_2_,(undefined2)local_6c),L"TARIHI");
            local_68 = (wchar_t *)0x18bc3f6;
            (**(code **)(*piVar13 + 0x54))();
            *(double *)(*(int *)(iVar12 + 4) + 0x10) = (double)in_ST6;
            *(undefined1 *)(iVar12 + 0x18) = 0;
LAB_018bc401:
            uVar11 = CONCAT22(local_5c._2_2_,(undefined2)local_5c);
            *in_FS_OFFSET = CONCAT22(local_64._2_2_,(undefined2)local_64);
            local_5c._0_2_ = 0xc41e;
            local_5c._2_2_ = 0x18b;
            local_60._0_2_ = 0xc416;
            local_60._2_2_ = 0x18b;
            TObject_Free(CONCAT22(local_6c._2_2_,(undefined2)local_6c),
                         CONCAT22(local_64._2_2_,(undefined2)local_64),uVar11);
            return;
          }
          local_54._0_2_ = 0xc1db;
          local_54._2_2_ = 0x18b;
          uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 100),L"MODUL_ADI"
                               );
          local_54._0_2_ = 0xc1e6;
          local_54._2_2_ = 0x18b;
          TMyField_GetAsString(uVar11,&local_404);
          local_54._0_2_ = 0xc200;
          local_54._2_2_ = 0x18b;
          TAsGenelCmp_AsUpperCase(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),local_404,&local_400
                      );
          local_54._0_2_ = 0xc210;
          local_54._2_2_ = 0x18b;
          System__UStrEqual(local_400,&DAT_018c4f34);
          if ((bool)uVar10) goto LAB_018bc216;
          local_54._0_2_ = 0xc42c;
          local_54._2_2_ = 0x18b;
          TDataSet_Next(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 100));
        }
      }
    }
  }
  if (*(int *)(*(int *)(in_stack_00000004 + -8) + 100) != 0) {
    local_54._0_2_ = 0xc468;
    local_54._2_2_ = 0x18b;
    piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                                  L"DISMODUL_BILG_GONDER");
    local_54._0_2_ = 0xc46d;
    local_54._2_2_ = 0x18b;
    iVar12 = (**(code **)(*piVar13 + 100))();
    if (iVar12 == 1) {
      local_54._0_2_ = 0xc485;
      local_54._2_2_ = 0x18b;
      iVar12 = (**(code **)(**(int **)(*(int *)(in_stack_00000004 + -8) + 100) + 0x17c))();
      if (0 < iVar12) {
        local_54._0_2_ = 0xc49b;
        local_54._2_2_ = 0x18b;
        TDataSet_First(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 100));
        while (*(char *)(*(int *)(*(int *)(in_stack_00000004 + -8) + 100) + 0xa5) == '\0') {
          local_54._0_2_ = 0xc4b3;
          local_54._2_2_ = 0x18b;
          uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 100),L"MODUL");
          local_54._0_2_ = 0xc4be;
          local_54._2_2_ = 0x18b;
          TMyField_GetAsString(uVar11,&local_41c);
          local_54._0_2_ = 0xc4ce;
          local_54._2_2_ = 0x18b;
          iVar12 = System_Pos(L"SIPARIS",local_41c);
          uVar10 = iVar12 == 0;
          if (iVar12 < 1) {
            local_54._0_2_ = 0xc4e5;
            local_54._2_2_ = 0x18b;
            uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 100),
                                  L"MODUL_ADI");
            local_54._0_2_ = 0xc4f0;
            local_54._2_2_ = 0x18b;
            TMyField_GetAsString(uVar11,auStack_434 + 4);
            local_54._0_2_ = 0xc50a;
            local_54._2_2_ = 0x18b;
            TAsGenelCmp_AsUpperCase(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),local_424,
                         &local_420);
            local_54._0_2_ = 0xc51a;
            local_54._2_2_ = 0x18b;
            System__UStrEqual(local_420,&DAT_018c50b4);
            if ((bool)uVar10) goto LAB_018bc51c;
          }
          else {
LAB_018bc51c:
            local_54._0_2_ = 0xc528;
            local_54._2_2_ = 0x18b;
            iVar12 = TDisModul_Create(&LAB_01304b54,1);
            local_54._0_2_ = 0xc537;
            local_54._2_2_ = 0x18b;
            TDisModul__Add(*(undefined4 *)(iVar16 + 0xc),iVar12);
            *(undefined1 *)(iVar12 + 8) = 2;
            local_54._0_2_ = 0xc54e;
            local_54._2_2_ = 0x18b;
            uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 100),
                                  L"EVRAK_NO");
            local_54._0_2_ = 0xc559;
            local_54._2_2_ = 0x18b;
            TMyField_GetAsString(uVar11,auStack_434 + 3);
            local_54._0_2_ = 0xc567;
            local_54._2_2_ = 0x18b;
            System__UStrAsg(iVar12 + 0xc,auStack_434[3]);
            local_54._0_2_ = 0xc57a;
            local_54._2_2_ = 0x18b;
            piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 100),
                                          L"TARIHI");
            local_54._0_2_ = 0xc57f;
            local_54._2_2_ = 0x18b;
            (**(code **)(*piVar13 + 0x54))();
            *(double *)(iVar12 + 0x10) = (double)in_ST5;
            *(undefined1 *)(iVar12 + 0x18) = 0;
            in_ST5 = in_ST6;
            in_ST6 = in_ST7;
            in_ST7 = fVar25;
            fVar25 = fVar31;
            fVar31 = fVar26;
            fVar26 = fVar29;
            fVar29 = fVar22;
          }
          local_54._0_2_ = 0xc595;
          local_54._2_2_ = 0x18b;
          TDataSet_Next(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 100));
        }
      }
    }
  }
  cVar9 = *(char *)(iVar16 + 0x61);
  if ((((cVar9 == '\x05') || (cVar9 == '\a')) || (cVar9 == '\x0f')) &&
     (*(int *)(*(int *)(in_stack_00000004 + -8) + 0x74) != 0)) {
    local_54._0_2_ = 0;
    local_54._2_2_ = 0;
    local_58._0_2_ = 0xc5e7;
    local_58._2_2_ = 0x18b;
    piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),L"BLKODU"
                                 );
    local_58._0_2_ = 0xc5ec;
    local_58._2_2_ = 0x18b;
    uVar11 = (**(code **)(*piVar13 + 0x68))();
    local_58._0_2_ = (short)extraout_EDX_04;
    local_58._2_2_ = (short)((uint)extraout_EDX_04 >> 0x10);
    local_5c._0_2_ = (undefined2)uVar11;
    local_5c._2_2_ = (short)((uint)uVar11 >> 0x10);
    local_60._0_2_ = 0xc5f9;
    local_60._2_2_ = 0x18b;
    Variants__VarFromInt64(&local_438);
    local_240 = local_438;
    *(undefined4 *)(local_23c + (uint)bVar21 * -8) = auStack_434[(uint)bVar21 * -2];
    (&local_238)[(uint)bVar21 * -2 + (uint)bVar21 * -2] =
         auStack_434[(uint)bVar21 * -2 + (uint)bVar21 * -2 + 1];
    (&local_238 + (uint)bVar21 * -2 + (uint)bVar21 * -2)[(uint)bVar21 * -2 + 1] =
         (auStack_434 + (uint)bVar21 * -2 + (uint)bVar21 * -2 + 1)[(uint)bVar21 * -2 + 1];
    local_58._0_2_ = 0xc626;
    local_58._2_2_ = 0x18b;
    TAsGenelCmp_DataSetAcInt(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),
                 *(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x74),&local_240);
    local_58._0_2_ = 0xc637;
    local_58._2_2_ = 0x18b;
    iVar12 = (**(code **)(**(int **)(*(int *)(in_stack_00000004 + -8) + 0x74) + 0x17c))();
    if (0 < iVar12) {
      local_54._0_2_ = 0xc64d;
      local_54._2_2_ = 0x18b;
      TDataSet_First(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x74));
      while (*(char *)(*(int *)(*(int *)(in_stack_00000004 + -8) + 0x74) + 0xa5) == '\0') {
        local_54._0_2_ = 0xc65e;
        local_54._2_2_ = 0x18b;
        local_c8 = TTevkifatIade_Create(&DAT_01304ccc,1);
        local_54._0_2_ = 0xc675;
        local_54._2_2_ = 0x18b;
        TTevkifatIade__Add(*(undefined4 *)(iVar16 + 0x10),local_c8);
        local_54._0_2_ = 0xc688;
        local_54._2_2_ = 0x18b;
        uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x74),L"EVRAK_NO");
        local_54._0_2_ = 0xc693;
        local_54._2_2_ = 0x18b;
        TMyField_GetAsString(uVar11,&local_43c);
        local_54._0_2_ = 0xc6a7;
        local_54._2_2_ = 0x18b;
        System__UStrAsg(local_c8 + 4,local_43c);
        local_54._0_2_ = 0xc6ba;
        local_54._2_2_ = 0x18b;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x74),
                                      L"TARIHI");
        local_54._0_2_ = 0xc6bf;
        local_54._2_2_ = 0x18b;
        (**(code **)(*piVar13 + 0x54))();
        *(double *)(local_c8 + 8) = (double)in_ST5;
        local_54._0_2_ = 0xc6d7;
        local_54._2_2_ = 0x18b;
        fVar30 = fVar22;
        TDataSet_Next(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x74));
        in_ST5 = in_ST6;
        in_ST6 = in_ST7;
        in_ST7 = fVar25;
        fVar25 = fVar31;
        fVar31 = fVar26;
        fVar26 = fVar29;
        fVar29 = fVar22;
        fVar22 = fVar30;
      }
    }
  }
  fVar30 = in_ST7;
  if ((byte)(*(char *)(iVar16 + 0x61) - 9U) < 2) {
    local_54._0_2_ = 0xc711;
    local_54._2_2_ = 0x18b;
    iVar12 = TDataSet_FindField(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                          L"EFATURA_SARJ_BASTARIHI");
    fVar30 = in_ST7;
    if (iVar12 != 0) {
      local_54._0_2_ = 0xc72c;
      local_54._2_2_ = 0x18b;
      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                    L"EFATURA_SARJ_BASTARIHI");
      local_54._0_2_ = 0xc731;
      local_54._2_2_ = 0x18b;
      fVar30 = fVar26;
      (**(code **)(*piVar13 + 0x54))();
      *(double *)(iVar16 + 0xf0) = (double)in_ST5;
      local_54._0_2_ = 0xc74e;
      local_54._2_2_ = 0x18b;
      fVar26 = fVar22;
      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                    L"EFATURA_SARJ_BITTARIHI");
      local_54._0_2_ = 0xc753;
      local_54._2_2_ = 0x18b;
      in_ST5 = fVar25;
      fVar25 = fVar29;
      (**(code **)(*piVar13 + 0x54))();
      *(double *)(iVar16 + 0xf8) = (double)in_ST6;
      local_54._0_2_ = 0xc770;
      local_54._2_2_ = 0x18b;
      fVar29 = fVar26;
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                            L"EFATURA_SARJ_ESURAPORID");
      local_54._0_2_ = 0xc77b;
      local_54._2_2_ = 0x18b;
      TMyField_GetAsString(uVar11,&local_444);
      local_54._0_2_ = 0xc78c;
      local_54._2_2_ = 0x18b;
      SysUtils_Trim(local_444,&local_440);
      local_54._0_2_ = 0xc79f;
      local_54._2_2_ = 0x18b;
      System__UStrAsg(iVar16 + 0x100,local_440);
      local_54._0_2_ = 0xc7b2;
      local_54._2_2_ = 0x18b;
      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                    L"EFATURA_SARJ_ESUTARIHI");
      local_54._0_2_ = 0xc7b7;
      local_54._2_2_ = 0x18b;
      in_ST6 = fVar31;
      fVar31 = fVar22;
      (**(code **)(*piVar13 + 0x54))();
      *(double *)(iVar16 + 0x108) = (double)in_ST7;
      local_54._0_2_ = 0xc7d4;
      local_54._2_2_ = 0x18b;
      fVar22 = fVar29;
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                            L"EFATURA_SARJ_PLAKA");
      local_54._0_2_ = 0xc7df;
      local_54._2_2_ = 0x18b;
      TMyField_GetAsString(uVar11,&local_44c);
      local_54._0_2_ = 0xc7f0;
      local_54._2_2_ = 0x18b;
      SysUtils_Trim(local_44c,&local_448);
      local_54._0_2_ = 0xc803;
      local_54._2_2_ = 0x18b;
      System__UStrAsg(iVar16 + 0x110,local_448);
      local_54._0_2_ = 0xc816;
      local_54._2_2_ = 0x18b;
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                            L"EFATURA_SARJ_ARACKIMLIKNO");
      local_54._0_2_ = 0xc821;
      local_54._2_2_ = 0x18b;
      TMyField_GetAsString(uVar11,&local_454);
      local_54._0_2_ = 0xc832;
      local_54._2_2_ = 0x18b;
      SysUtils_Trim(local_454,&local_450);
      local_54._0_2_ = 0xc845;
      local_54._2_2_ = 0x18b;
      System__UStrAsg(iVar16 + 0x114,local_450);
    }
  }
  local_54._0_2_ = 0xc858;
  local_54._2_2_ = 0x18b;
  iVar12 = TDataSet_FindField(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                        L"EFATURA_IDIS_SEVKIYATNO");
  if ((iVar12 != 0) && (*(char *)(iVar16 + 0x60) == '\b')) {
    local_54._0_2_ = 0xc878;
    local_54._2_2_ = 0x18b;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                          L"EFATURA_IDIS_SEVKIYATNO");
    local_54._0_2_ = 0xc883;
    local_54._2_2_ = 0x18b;
    TMyField_GetAsString(uVar11,&local_45c);
    local_54._0_2_ = 0xc894;
    local_54._2_2_ = 0x18b;
    SysUtils_Trim(local_45c,&local_458);
    local_54._0_2_ = 0xc8a7;
    local_54._2_2_ = 0x18b;
    System__UStrAsg(iVar16 + 0x128,local_458);
  }
  local_54._0_2_ = 0xc8b5;
  local_54._2_2_ = 0x18b;
  TDataSet_First(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c));
  while( true ) {
    uVar5 = local_6c._2_2_;
    uVar3 = (undefined2)local_6c;
    local_6c._0_2_ = (undefined2)in_stack_00000004;
    uVar4 = (undefined2)local_6c;
    local_6c._2_2_ = (undefined2)((uint)in_stack_00000004 >> 0x10);
    uVar6 = local_6c._2_2_;
    local_6c._0_2_ = uVar3;
    local_6c._2_2_ = uVar5;
    if (*(char *)(*(int *)(*(int *)(in_stack_00000004 + -8) + 0x5c) + 0xa5) != '\0') break;
    local_54._0_2_ = 0xc8c6;
    local_54._2_2_ = 0x18b;
    local_9c = (undefined1 *)TFaturaHareket_Create(&LAB_013044f8,1);
    local_54._0_2_ = 0xc8e6;
    local_54._2_2_ = 0x18b;
    TFaturaHareket__Add(*(undefined4 *)(*(int *)(*(int *)(in_stack_00000004 + -8) + 0x11c) + 0x34),local_9c
                );
    *(undefined1 *)((int)local_9c + 0xb4) = 0;
    *(undefined1 *)((int)local_9c + 0xb5) = 0;
    local_54._0_2_ = 0xc911;
    local_54._2_2_ = 0x18b;
    uVar11 = (**(code **)(**(int **)(*(int *)(in_stack_00000004 + -8) + 0x5c) + 0x180))();
    local_54._0_2_ = 0xc91c;
    local_54._2_2_ = 0x18b;
    SysUtils_IntToStr(uVar11,&local_460);
    local_54._0_2_ = 0xc930;
    local_54._2_2_ = 0x18b;
    System__UStrAsg((int)local_9c + 8,local_460);
    local_54._0_2_ = 0xc943;
    local_54._2_2_ = 0x18b;
    piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),L"BLKODU"
                                 );
    local_54._0_2_ = 0xc948;
    local_54._2_2_ = 0x18b;
    uVar11 = (**(code **)(*piVar13 + 100))();
    *(undefined4 *)((int)local_9c + 4) = uVar11;
    local_54._0_2_ = 0xc964;
    local_54._2_2_ = 0x18b;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),L"BIRIMI");
    local_54._0_2_ = 0xc96f;
    local_54._2_2_ = 0x18b;
    TMyField_GetAsString(uVar11,&local_468);
    local_54._0_2_ = 0xc986;
    local_54._2_2_ = 0x18b;
    TAsEFatura_Wolvox_GetIntUnitCode(*(undefined4 *)(in_stack_00000004 + -8),local_468,&local_464);
    local_54._0_2_ = 0xc99a;
    local_54._2_2_ = 0x18b;
    System__UStrAsg((int)local_9c + 0x24,local_464);
    local_54._0_2_ = 0xc9ad;
    local_54._2_2_ = 0x18b;
    piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                  L"MIKTARI");
    local_54._0_2_ = 0xc9b2;
    local_54._2_2_ = 0x18b;
    (**(code **)(*piVar13 + 0x5c))();
    *(float10 *)((int)local_9c + 0x28) = in_ST5;
    local_54._0_2_ = 0xc9cf;
    local_54._2_2_ = 0x18b;
    fVar23 = fVar22;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),L"STOK_ADI");
    local_54._0_2_ = 0xc9da;
    local_54._2_2_ = 0x18b;
    TMyField_GetAsString(uVar11,&local_46c);
    local_54._0_2_ = 0xc9ee;
    local_54._2_2_ = 0x18b;
    System__UStrAsg((int)local_9c + 0xc,local_46c);
    local_54._0_2_ = 0xca01;
    local_54._2_2_ = 0x18b;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),L"STOKKODU");
    local_54._0_2_ = 0xca0c;
    local_54._2_2_ = 0x18b;
    TMyField_GetAsString(uVar11,&local_470);
    local_54._0_2_ = 0xca20;
    local_54._2_2_ = 0x18b;
    System__UStrAsg((int)local_9c + 0x10,local_470);
    local_54._0_2_ = 0xca33;
    local_54._2_2_ = 0x18b;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),L"ISTISNA_KODU");
    local_54._0_2_ = 0xca3e;
    local_54._2_2_ = 0x18b;
    TMyField_GetAsString(uVar11,&local_474);
    local_54._0_2_ = 0xca54;
    local_54._2_2_ = 0x18b;
    System__UStrAsg((int)local_9c + 0xac,local_474);
    local_54._0_2_ = 0xca6a;
    local_54._2_2_ = 0x18b;
    iVar12 = TDataSet_FindField(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                          L"TEDARIKCI_STKKODU_EKLE");
    if (iVar12 != 0) {
      local_54._0_2_ = 0xca84;
      local_54._2_2_ = 0x18b;
      piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                                    L"TEDARIKCI_STKKODU_EKLE");
      local_54._0_2_ = 0xca89;
      local_54._2_2_ = 0x18b;
      iVar12 = (**(code **)(*piVar13 + 100))();
      if (iVar12 == 1) {
        local_58._0_2_ = 0xcaa3;
        local_58._2_2_ = 0x18b;
        local_54._0_2_ = uVar4;
        local_54._2_2_ = uVar6;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                      L"BLSTKODU");
        local_58._0_2_ = 0xcaa8;
        local_58._2_2_ = 0x18b;
        uVar11 = (**(code **)(*piVar13 + 100))();
        local_5c._2_2_ = (short)((uint)uVar11 >> 0x10);
        local_58._0_2_ = local_5c._2_2_ >> 0xf;
        local_5c._0_2_ = (undefined2)uVar11;
        local_60._0_2_ = 0xcabe;
        local_60._2_2_ = 0x18b;
        local_58._2_2_ = (short)local_58;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                      L"BLCRKODU");
        local_60._0_2_ = 0xcac3;
        local_60._2_2_ = 0x18b;
        uVar11 = (**(code **)(*piVar13 + 100))();
        local_54._2_2_ = (short)((uint)uVar11 >> 0x10);
        local_50._0_2_ = local_54._2_2_ >> 0xf;
        local_54._0_2_ = (undefined2)uVar11;
        local_58._0_2_ = 0xcad1;
        local_58._2_2_ = 0x18b;
        local_50._2_2_ = (short)local_50;
        AsEFatura_WolvoxU_TedarikciStokKoduBul(&local_478);
        uVar11 = CONCAT22(local_54._2_2_,(undefined2)local_54);
        local_54._0_2_ = 0xcae6;
        local_54._2_2_ = 0x18b;
        System__UStrAsg((int)local_9c + 0x14,local_478,uVar11);
      }
    }
    local_54._0_2_ = 0xcaf1;
    local_54._2_2_ = 0x18b;
    cVar9 = TAsEFatura_Wolvox_IsExchange(*(undefined4 *)(in_stack_00000004 + -8));
    if (cVar9 == '\0') {
      local_54._0_2_ = 0xcb52;
      local_54._2_2_ = 0x18b;
      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                    L"KPB_IND_TUTAR");
      local_54._0_2_ = 0xcb57;
      local_54._2_2_ = 0x18b;
      (**(code **)(*piVar13 + 0x5c))();
      local_5c._0_2_ = SUB102(in_ST6,0);
      local_5c._2_2_ = (short)((unkuint10)in_ST6 >> 0x10);
      local_58._0_2_ = (short)((unkuint10)in_ST6 >> 0x20);
      local_58._2_2_ = (short)((unkuint10)in_ST6 >> 0x30);
      local_54._0_2_ = (undefined2)((unkuint10)in_ST6 >> 0x40);
      local_60._0_2_ = 0x4000;
      local_60._2_2_ = 0;
      local_64._0_2_ = 0;
      local_64._2_2_ = 0x8000;
      local_68 = (wchar_t *)0x0;
      local_6c._0_2_ = 0xcb7a;
      local_6c._2_2_ = 0x18b;
      fVar28 = fVar23;
      TAsGenelCmp_SayiYuvarla(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),0);
      *(float10 *)((int)local_9c + 0x80) = fVar30;
    }
    else {
      local_54._0_2_ = 0xcb08;
      local_54._2_2_ = 0x18b;
      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                    L"DVZ_IND_TUTAR");
      local_54._0_2_ = 0xcb0d;
      local_54._2_2_ = 0x18b;
      (**(code **)(*piVar13 + 0x5c))();
      local_5c._0_2_ = SUB102(in_ST6,0);
      local_5c._2_2_ = (short)((unkuint10)in_ST6 >> 0x10);
      local_58._0_2_ = (short)((unkuint10)in_ST6 >> 0x20);
      local_58._2_2_ = (short)((unkuint10)in_ST6 >> 0x30);
      local_54._0_2_ = (undefined2)((unkuint10)in_ST6 >> 0x40);
      local_60._0_2_ = 0x4000;
      local_60._2_2_ = 0;
      local_64._0_2_ = 0;
      local_64._2_2_ = 0x8000;
      local_68 = (wchar_t *)0x0;
      local_6c._0_2_ = 0xcb30;
      local_6c._2_2_ = 0x18b;
      fVar28 = fVar23;
      TAsGenelCmp_SayiYuvarla(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),0);
      *(float10 *)((int)local_9c + 0x80) = fVar30;
    }
    in_ST6 = fVar28;
    if (*(char *)(iVar16 + 0x88) != '\x03') {
      local_6c._0_2_ = 0xcba2;
      local_6c._2_2_ = 0x18b;
      fVar30 = fVar28;
      cVar9 = TAsEFatura_Wolvox_IsExchange(*(undefined4 *)(in_stack_00000004 + -8));
      if (cVar9 == '\0') {
        local_6c._0_2_ = 0xcca2;
        local_6c._2_2_ = 0x18b;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                      L"ISK_TUTAR_CARI");
        local_6c._0_2_ = 0xcca7;
        local_6c._2_2_ = 0x18b;
        (**(code **)(*piVar13 + 0x5c))();
        local_198 = (double)fVar25;
        local_6c._0_2_ = 0xccc1;
        local_6c._2_2_ = 0x18b;
        fVar24 = fVar30;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                      L"ISK_TUTAR_1");
        local_6c._0_2_ = 0xccc6;
        local_6c._2_2_ = 0x18b;
        (**(code **)(*piVar13 + 0x5c))();
        local_37c = fVar31 + (float10)local_198;
        local_6c._0_2_ = 0xcce6;
        local_6c._2_2_ = 0x18b;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                      L"ISK_TUTAR_2");
        local_6c._0_2_ = 0xcceb;
        local_6c._2_2_ = 0x18b;
        (**(code **)(*piVar13 + 0x5c))();
        local_484 = local_37c + fVar26;
        local_6c._0_2_ = 0xcd0d;
        local_6c._2_2_ = 0x18b;
        fVar32 = fVar24;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                      L"ISK_TUTAR_3");
        local_6c._0_2_ = 0xcd12;
        local_6c._2_2_ = 0x18b;
        (**(code **)(*piVar13 + 0x5c))();
        local_490 = local_484 + fVar29;
        local_6c._0_2_ = 0xcd34;
        local_6c._2_2_ = 0x18b;
        fVar31 = fVar32;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                      L"ISK_TUTAR_STOK");
        local_6c._0_2_ = 0xcd39;
        local_6c._2_2_ = 0x18b;
        (**(code **)(*piVar13 + 0x5c))();
        local_49c = local_490 + fVar22;
        local_6c._0_2_ = 0xcd5b;
        local_6c._2_2_ = 0x18b;
        fVar27 = fVar31;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                      L"ISK_OZEL");
        local_6c._0_2_ = 0xcd60;
        local_6c._2_2_ = 0x18b;
        (**(code **)(*piVar13 + 0x5c))();
        *(float10 *)(in_stack_00000004 + -0x18) = local_49c + fVar23;
      }
      else {
        local_6c._0_2_ = 0xcbbd;
        local_6c._2_2_ = 0x18b;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                      L"ISK_TUTAR_CARI_DVZ");
        local_6c._0_2_ = 0xcbc2;
        local_6c._2_2_ = 0x18b;
        (**(code **)(*piVar13 + 0x5c))();
        local_198 = (double)fVar25;
        local_6c._0_2_ = 0xcbdc;
        local_6c._2_2_ = 0x18b;
        fVar24 = fVar30;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                      L"ISK_TUTAR_1_DVZ");
        local_6c._0_2_ = 0xcbe1;
        local_6c._2_2_ = 0x18b;
        (**(code **)(*piVar13 + 0x5c))();
        local_37c = fVar31 + (float10)local_198;
        local_6c._0_2_ = 0xcc01;
        local_6c._2_2_ = 0x18b;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                      L"ISK_TUTAR_2_DVZ");
        local_6c._0_2_ = 0xcc06;
        local_6c._2_2_ = 0x18b;
        (**(code **)(*piVar13 + 0x5c))();
        local_484 = local_37c + fVar26;
        local_6c._0_2_ = 0xcc28;
        local_6c._2_2_ = 0x18b;
        fVar32 = fVar24;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                      L"ISK_TUTAR_3_DVZ");
        local_6c._0_2_ = 0xcc2d;
        local_6c._2_2_ = 0x18b;
        (**(code **)(*piVar13 + 0x5c))();
        local_490 = local_484 + fVar29;
        local_6c._0_2_ = 0xcc4f;
        local_6c._2_2_ = 0x18b;
        fVar31 = fVar32;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                      L"ISK_TUTAR_STOK_DVZ");
        local_6c._0_2_ = 0xcc54;
        local_6c._2_2_ = 0x18b;
        (**(code **)(*piVar13 + 0x5c))();
        local_49c = local_490 + fVar22;
        local_6c._0_2_ = 0xcc76;
        local_6c._2_2_ = 0x18b;
        fVar27 = fVar31;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                      L"ISK_OZEL_DVZ");
        local_6c._0_2_ = 0xcc7b;
        local_6c._2_2_ = 0x18b;
        (**(code **)(*piVar13 + 0x5c))();
        *(float10 *)(in_stack_00000004 + -0x18) = local_49c + fVar23;
      }
      fVar26 = fVar27;
      if ((float10)0.0 < *(float10 *)(in_stack_00000004 + -0x18)) {
        local_6c._0_2_ = 0xcd98;
        local_6c._2_2_ = 0x18b;
        fVar34 = fVar27;
        fVar36 = fVar27;
        System__UStrAsg((int)local_9c + 0x5c,&DAT_018c55b4);
        local_70._0_2_ = 0xcda1;
        local_70._2_2_ = 0x18b;
        local_6c._0_2_ = uVar4;
        local_6c._2_2_ = uVar6;
        iVar12 = AsEFatura_WolvoxU_GetIskontoAdet();
        fVar25 = fVar28;
        fVar29 = fVar30;
        fVar22 = fVar24;
        fVar23 = fVar32;
        fVar33 = fVar31;
        fVar35 = fVar27;
        fVar8 = fVar34;
        fVar26 = fVar36;
        if (iVar12 == 1) {
          local_70._0_2_ = 0xcdae;
          local_70._2_2_ = 0x18b;
          local_6c._0_2_ = uVar4;
          local_6c._2_2_ = uVar6;
          AsEFatura_WolvoxU_GetTplIskontoOran();
          fVar25 = fVar30;
          fVar29 = fVar24;
          fVar22 = fVar32;
          fVar23 = fVar31;
          fVar33 = fVar27;
          fVar35 = fVar34;
          fVar8 = fVar36;
          fVar26 = fVar36;
          if ((float10)0.0 < fVar28) {
            local_70._0_2_ = 0xcdc4;
            local_70._2_2_ = 0x18b;
            fVar25 = fVar24;
            local_6c._0_2_ = uVar4;
            local_6c._2_2_ = uVar6;
            AsEFatura_WolvoxU_GetTplIskontoOran();
            *(float10 *)((int)local_9c + 0x40) = fVar30 / (float10)100.0;
            fVar29 = fVar32;
            fVar22 = fVar31;
            fVar23 = fVar27;
            fVar33 = fVar34;
            fVar35 = fVar36;
            fVar8 = fVar26;
          }
        }
        fVar27 = fVar8;
        fVar31 = fVar35;
        fVar32 = fVar33;
        fVar24 = fVar23;
        fVar30 = fVar22;
        fVar28 = fVar29;
        *(undefined4 *)((int)local_9c + 0x50) = *(undefined4 *)(in_stack_00000004 + -0x18);
        *(undefined4 *)((int)local_9c + 0x54) = *(undefined4 *)(in_stack_00000004 + -0x14);
        *(undefined2 *)((int)local_9c + 0x58) = *(undefined2 *)(in_stack_00000004 + -0x10);
        local_6c._0_2_ = 0xcdfd;
        local_6c._2_2_ = 0x18b;
        cVar9 = TAsEFatura_Wolvox_IsExchange(*(undefined4 *)(in_stack_00000004 + -8));
        if (cVar9 == '\0') {
          local_6c._0_2_ = 0xce38;
          local_6c._2_2_ = 0x18b;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"KPB_ARA_TUTAR");
          local_6c._0_2_ = 0xce3d;
          local_6c._2_2_ = 0x18b;
          (**(code **)(*piVar13 + 0x5c))();
          *(float10 *)((int)local_9c + 0x70) = fVar25;
        }
        else {
          local_6c._0_2_ = 0xce14;
          local_6c._2_2_ = 0x18b;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"DVZ_ARA_TUTAR");
          local_6c._0_2_ = 0xce19;
          local_6c._2_2_ = 0x18b;
          (**(code **)(*piVar13 + 0x5c))();
          *(float10 *)((int)local_9c + 0x70) = fVar25;
        }
      }
      local_6c._0_2_ = 0xce51;
      local_6c._2_2_ = 0x18b;
      fVar29 = fVar26;
      System__UStrLAsg(&local_38,0);
      local_6c._0_2_ = 0xce5b;
      local_6c._2_2_ = 0x18b;
      System__UStrLAsg(&local_3c,0);
      local_6c._0_2_ = 0xce6e;
      local_6c._2_2_ = 0x18b;
      iVar12 = TDataSet_FindField(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                            L"EFATURA_YTB_HARCAMA_TIPI");
      if (iVar12 != 0) {
        local_6c._0_2_ = 0xce85;
        local_6c._2_2_ = 0x18b;
        uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                              L"EFATURA_YTB_HARCAMA_TIPI");
        local_6c._0_2_ = 0xce8d;
        local_6c._2_2_ = 0x18b;
        TMyField_GetAsString(uVar11,&local_38);
      }
      local_6c._0_2_ = 0xcea0;
      local_6c._2_2_ = 0x18b;
      iVar12 = TDataSet_FindField(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                            L"EFATURA_DIGER_ISLEM_KODU");
      if (iVar12 != 0) {
        local_6c._0_2_ = 0xceb7;
        local_6c._2_2_ = 0x18b;
        uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                              L"EFATURA_DIGER_ISLEM_KODU");
        local_6c._0_2_ = 0xcebf;
        local_6c._2_2_ = 0x18b;
        TMyField_GetAsString(uVar11,&local_3c);
      }
      if (uStack_e8._3_1_ == '\0') {
        local_6c._0_2_ = 0xd0b5;
        local_6c._2_2_ = 0x18b;
        System__UStrLAsg(&local_30,0);
        local_6c._0_2_ = 0xd0bf;
        local_6c._2_2_ = 0x18b;
        System__UStrLAsg(&local_34,0);
        local_6c._0_2_ = 0xd0d2;
        local_6c._2_2_ = 0x18b;
        uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                              L"ISTISNA_KODU");
        local_6c._0_2_ = 0xd0dd;
        local_6c._2_2_ = 0x18b;
        TMyField_GetAsString(uVar11,&local_4a4);
        local_6c._0_2_ = 0xd0ee;
        local_6c._2_2_ = 0x18b;
        SysUtils_Trim(local_4a4,&local_4a0);
        if (local_4a0 == 0) {
LAB_018bd18b:
          if (*(char *)(iVar16 + 0x61) == '\x06') {
            local_6c._0_2_ = 0xd1ab;
            local_6c._2_2_ = 0x18b;
            uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                  L"EFATURA_OZEL_MATRAH_KODU");
            local_6c._0_2_ = 0xd1b6;
            local_6c._2_2_ = 0x18b;
            TMyField_GetAsString(uVar11,&local_4c0);
            local_6c._0_2_ = 0xd1c7;
            local_6c._2_2_ = 0x18b;
            SysUtils_Trim(local_4c0,&local_4bc);
            if (local_4bc != 0) {
              local_6c._0_2_ = 0;
              local_6c._2_2_ = 0;
              local_70._0_2_ = 0xd1ef;
              local_70._2_2_ = 0x18b;
              uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                    L"EFATURA_OZEL_MATRAH_KODU");
              local_70._0_2_ = 0xd1fa;
              local_70._2_2_ = 0x18b;
              TMyField_GetAsString(uVar11,&local_4d4);
              local_70._0_2_ = 0xd20b;
              local_70._2_2_ = 0x18b;
              Variants__VarFromUStr(local_4d0,local_4d4);
              piVar13 = *(int **)(*(int *)(in_stack_00000004 + -8) + 0xf0);
              local_70._0_2_ = 0xd22a;
              local_70._2_2_ = 0x18b;
              cVar9 = (**(code **)(*piVar13 + 0x298))(piVar13,L"kodu",local_4d0);
              if (cVar9 != '\0') {
                local_6c._0_2_ = 0xd241;
                local_6c._2_2_ = 0x18b;
                uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                      L"EFATURA_OZEL_MATRAH_KODU");
                local_6c._0_2_ = 0xd249;
                local_6c._2_2_ = 0x18b;
                TMyField_GetAsString(uVar11,&local_30);
                local_6c._0_2_ = 0xd25f;
                local_6c._2_2_ = 0x18b;
                piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)
                                               (*(int *)(in_stack_00000004 + -8) + 0xf0),L"aciklama"
                                             );
                local_6c._0_2_ = 0xd267;
                local_6c._2_2_ = 0x18b;
                (**(code **)(*piVar13 + 0x74))(piVar13,&local_34);
              }
            }
          }
        }
        else {
          local_6c._0_2_ = 0;
          local_6c._2_2_ = 0;
          local_70._0_2_ = 0xd116;
          local_70._2_2_ = 0x18b;
          uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                L"ISTISNA_KODU");
          local_70._0_2_ = 0xd121;
          local_70._2_2_ = 0x18b;
          TMyField_GetAsString(uVar11,&local_4b8);
          local_70._0_2_ = 0xd132;
          local_70._2_2_ = 0x18b;
          Variants__VarFromUStr(local_4b4,local_4b8);
          local_70 = local_4b4;
          local_78._0_2_ = 0xd13f;
          local_78._2_2_ = 0x18b;
          local_74 = &stack0xfffffffc;
          piVar13 = (int *)AsEFatura_WolvoxU_GetIstisnaT();
          puVar2 = local_70;
          local_70._0_2_ = 0xd14e;
          local_70._2_2_ = 0x18b;
          cVar9 = (**(code **)(*piVar13 + 0x298))(piVar13,&DAT_018c56d4,puVar2);
          if (cVar9 == '\0') goto LAB_018bd18b;
          local_6c._0_2_ = 0xd165;
          local_6c._2_2_ = 0x18b;
          uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                L"ISTISNA_KODU");
          local_6c._0_2_ = 0xd16d;
          local_6c._2_2_ = 0x18b;
          TMyField_GetAsString(uVar11,&local_30);
          local_70._0_2_ = 0xd173;
          local_70._2_2_ = 0x18b;
          local_6c = &stack0xfffffffc;
          uVar11 = AsEFatura_WolvoxU_GetIstisnaT();
          puVar2 = local_6c;
          local_6c._0_2_ = 0xd17e;
          local_6c._2_2_ = 0x18b;
          piVar13 = (int *)TDataSet_FieldByName(uVar11,L"aciklama",puVar2);
          local_6c._0_2_ = 0xd186;
          local_6c._2_2_ = 0x18b;
          (**(code **)(*piVar13 + 0x74))(piVar13,&local_34);
        }
        local_6c._0_2_ = 0xd272;
        local_6c._2_2_ = 0x18b;
        cVar9 = TAsEFatura_Wolvox_IsExchange(*(undefined4 *)(in_stack_00000004 + -8));
        if (cVar9 == '\0') {
          local_6c._0_2_ = 0xd39c;
          local_6c._2_2_ = 0x18b;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"OTVLI_TOPLAM");
          local_6c._0_2_ = 0xd3a1;
          local_6c._2_2_ = 0x18b;
          (**(code **)(*piVar13 + 0x5c))();
          local_12c = (double)fVar28;
          local_6c._0_2_ = 0xd3bb;
          local_6c._2_2_ = 0x18b;
          fVar22 = fVar29;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"KPB_IND_TUTAR");
          local_6c._0_2_ = 0xd3c0;
          local_6c._2_2_ = 0x18b;
          (**(code **)(*piVar13 + 0x5c))();
          local_134 = (double)fVar30;
          local_13c = local_134;
          if (local_134 < local_12c) {
            local_13c = local_12c;
          }
          *(float10 *)(in_stack_00000004 + -0x28) = (float10)local_13c;
          local_6c._0_2_ = 0xd42b;
          local_6c._2_2_ = 0x18b;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"KDV_ORANI");
          local_6c._0_2_ = 0xd430;
          local_6c._2_2_ = 0x18b;
          (**(code **)(*piVar13 + 0x5c))();
          local_37c = (*(float10 *)(in_stack_00000004 + -0x28) / (float10)100.0) * fVar24;
          local_6c._0_2_ = 0xd458;
          local_6c._2_2_ = 0x18b;
          fVar30 = fVar22;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"OTV_TUTARI");
          local_6c._0_2_ = 0xd45d;
          local_6c._2_2_ = 0x18b;
          (**(code **)(*piVar13 + 0x5c))();
          local_484 = local_37c + fVar32;
          local_6c._0_2_ = 0xd47f;
          local_6c._2_2_ = 0x18b;
          fVar23 = fVar30;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"OIV_TUTARI");
          local_6c._0_2_ = 0xd484;
          local_6c._2_2_ = 0x18b;
          (**(code **)(*piVar13 + 0x5c))();
          *(float10 *)(in_stack_00000004 + -0x38) = local_484 + fVar31;
        }
        else {
          local_6c._0_2_ = 0xd28d;
          local_6c._2_2_ = 0x18b;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"OTVLI_TOPLAM_DVZ");
          local_6c._0_2_ = 0xd292;
          local_6c._2_2_ = 0x18b;
          (**(code **)(*piVar13 + 0x5c))();
          local_114 = (double)fVar28;
          local_6c._0_2_ = 0xd2ac;
          local_6c._2_2_ = 0x18b;
          fVar22 = fVar29;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"DVZ_IND_TUTAR");
          local_6c._0_2_ = 0xd2b1;
          local_6c._2_2_ = 0x18b;
          (**(code **)(*piVar13 + 0x5c))();
          local_11c = (double)fVar30;
          local_124 = local_11c;
          if (local_11c < local_114) {
            local_124 = local_114;
          }
          *(float10 *)(in_stack_00000004 + -0x28) = (float10)local_124;
          local_6c._0_2_ = 0xd31c;
          local_6c._2_2_ = 0x18b;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"KDV_ORANI");
          local_6c._0_2_ = 0xd321;
          local_6c._2_2_ = 0x18b;
          (**(code **)(*piVar13 + 0x5c))();
          local_37c = (*(float10 *)(in_stack_00000004 + -0x28) / (float10)100.0) * fVar24;
          local_6c._0_2_ = 0xd349;
          local_6c._2_2_ = 0x18b;
          fVar30 = fVar22;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"OTV_TUTARI_DVZ");
          local_6c._0_2_ = 0xd34e;
          local_6c._2_2_ = 0x18b;
          (**(code **)(*piVar13 + 0x5c))();
          local_484 = local_37c + fVar32;
          local_6c._0_2_ = 0xd370;
          local_6c._2_2_ = 0x18b;
          fVar23 = fVar30;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"OIV_TUTARI_DVZ");
          local_6c._0_2_ = 0xd375;
          local_6c._2_2_ = 0x18b;
          (**(code **)(*piVar13 + 0x5c))();
          *(float10 *)(in_stack_00000004 + -0x38) = local_484 + fVar31;
        }
        local_6c._0_2_ = 0xd4a6;
        local_6c._2_2_ = 0x18b;
        fVar31 = fVar23;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                      L"KDV_ORANI");
        local_6c._0_2_ = 0xd4ab;
        local_6c._2_2_ = 0x18b;
        (**(code **)(*piVar13 + 0x5c))();
        fVar27 = (*(float10 *)(in_stack_00000004 + -0x28) / (float10)100.0) * fVar27;
        local_d4 = SUB104(fVar27,0);
        pwStack_d0 = (wchar_t *)((unkuint10)fVar27 >> 0x20);
        uStack_cc = (undefined2)((unkuint10)fVar27 >> 0x40);
        local_6c._0_2_ = 0xd4d3;
        local_6c._2_2_ = 0x18b;
        fVar28 = fVar31;
        fVar32 = fVar31;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                      L"TEVKIFAT_ORANI_1");
        local_6c._0_2_ = 0xd4d8;
        local_6c._2_2_ = 0x18b;
        iVar12 = (**(code **)(*piVar13 + 100))();
        if (iVar12 < 1) {
          *(undefined4 *)(in_stack_00000004 + -0x48) = *(undefined4 *)(in_stack_00000004 + -0x38);
          *(undefined4 *)(in_stack_00000004 + -0x44) = *(undefined4 *)(in_stack_00000004 + -0x34);
          *(undefined2 *)(in_stack_00000004 + -0x40) = *(undefined2 *)(in_stack_00000004 + -0x30);
        }
        else {
          local_6c._0_2_ = 0xd4f3;
          local_6c._2_2_ = 0x18b;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"TEVKIFAT_ORANI_1");
          local_6c._0_2_ = 0xd4f8;
          local_6c._2_2_ = 0x18b;
          local_4d8 = (**(code **)(*piVar13 + 100))();
          local_4d8 = 10 - local_4d8;
          local_37c = (float10)local_4d8;
          local_6c._0_2_ = 0xd525;
          local_6c._2_2_ = 0x18b;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"TEVKIFAT_ORANI_2");
          local_6c._0_2_ = 0xd52a;
          local_6c._2_2_ = 0x18b;
          local_4dc = (**(code **)(*piVar13 + 100))();
          fVar25 = local_37c / (float10)local_4dc;
          local_5c._0_2_ = SUB102(fVar25,0);
          local_5c._2_2_ = (short)((unkuint10)fVar25 >> 0x10);
          local_58._0_2_ = (short)((unkuint10)fVar25 >> 0x20);
          local_58._2_2_ = (short)((unkuint10)fVar25 >> 0x30);
          local_54._0_2_ = (undefined2)((unkuint10)fVar25 >> 0x40);
          local_60._0_2_ = 0x4000;
          local_60._2_2_ = 0;
          local_64._0_2_ = 0;
          local_64._2_2_ = 0x8000;
          local_68 = (wchar_t *)0x0;
          local_6c._0_2_ = 0xd561;
          local_6c._2_2_ = 0x18b;
          fVar28 = fVar31;
          TAsGenelCmp_SayiYuvarla(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),0);
          *(float10 *)(in_stack_00000004 + -0x48) = *(float10 *)(in_stack_00000004 + -0x38) * fVar26
          ;
          fVar26 = fVar29;
          fVar29 = fVar22;
          fVar22 = fVar30;
          fVar30 = fVar23;
          fVar23 = fVar31;
          fVar31 = fVar28;
          fVar32 = fVar28;
        }
        *(undefined4 *)((int)local_9c + 0xa0) = *(undefined4 *)(in_stack_00000004 + -0x48);
        *(undefined4 *)((int)local_9c + 0xa4) = *(undefined4 *)(in_stack_00000004 + -0x44);
        *(undefined2 *)((int)local_9c + 0xa8) = *(undefined2 *)(in_stack_00000004 + -0x40);
        if (*(char *)(iVar16 + 0x118) != '\0') {
          *(undefined4 *)((int)local_9c + 0xa0) = 0;
          *(undefined4 *)((int)local_9c + 0xa4) = 0;
          *(undefined2 *)((int)local_9c + 0xa8) = 0;
        }
        local_6c._0_2_ = 0xd5e4;
        local_6c._2_2_ = 0x18b;
        cVar9 = TAsEFatura_Wolvox_IsExchange(*(undefined4 *)(in_stack_00000004 + -8));
        if (cVar9 == '\0') {
          local_70._0_2_ = 0xd6b0;
          local_70._2_2_ = 0x18b;
          local_6c._0_2_ = uVar4;
          local_6c._2_2_ = uVar6;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"KPB_IND_TUTAR");
          local_70._0_2_ = 0xd6b5;
          local_70._2_2_ = 0x18b;
          (**(code **)(*piVar13 + 0x5c))();
          local_78._0_2_ = SUB102(fVar26,0);
          local_78._2_2_ = (undefined2)((unkuint10)fVar26 >> 0x10);
          local_74._0_2_ = (undefined2)((unkuint10)fVar26 >> 0x20);
          local_74._2_2_ = (undefined2)((unkuint10)fVar26 >> 0x30);
          local_70._0_2_ = (undefined2)((unkuint10)fVar26 >> 0x40);
          local_7c = 0xd6cf;
          uStack_7a = 0x18b;
          fVar25 = fVar32;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"OTV_ORANI");
          local_7c = 0xd6d4;
          uStack_7a = 0x18b;
          (**(code **)(*piVar13 + 0x5c))();
          uStack_84._0_2_ = SUB102(fVar29,0);
          uStack_84._2_2_ = (undefined2)((unkuint10)fVar29 >> 0x10);
          uStack_80 = (undefined2)((unkuint10)fVar29 >> 0x20);
          uStack_7e = (undefined2)((unkuint10)fVar29 >> 0x30);
          local_7c = (undefined2)((unkuint10)fVar29 >> 0x40);
          uStack_88 = 0xd6ee;
          uStack_86 = 0x18b;
          fVar27 = fVar25;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"OTV_TUTARI");
          uStack_88 = 0xd6f3;
          uStack_86 = 0x18b;
          (**(code **)(*piVar13 + 0x5c))();
          local_90 = SUB104(fVar22,0);
          local_8c = (wchar_t *)((unkuint10)fVar22 >> 0x20);
          uStack_88 = (undefined2)((unkuint10)fVar22 >> 0x40);
          local_94 = 0xd710;
          uStack_92 = 0x18b;
          fVar26 = fVar27;
          piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                                        L"VERGIKODU_OTV");
          local_94 = 0xd71b;
          uStack_92 = 0x18b;
          (**(code **)(*piVar13 + 0x74))(piVar13,local_4e4);
          local_94 = local_4e4._0_2_;
          uStack_92 = local_4e4._2_2_;
          uStack_98 = (undefined *)0x0;
          local_9c = (undefined1 *)0x0;
          uStack_a0 = 0;
          uStack_9e = 0;
          uStack_a4 = SUB42(local_38,0);
          uStack_a2 = (undefined2)((uint)local_38 >> 0x10);
          uStack_a8._0_2_ = 0;
          uStack_a8._2_2_ = 0;
          local_ac = L"譙ࡅ䂋\xe8f8뭜";
          AsEFatura_WolvoxU_AddTaxLine(0,0,&DAT_018c5900);
        }
        else {
          local_70._0_2_ = 0xd603;
          local_70._2_2_ = 0x18b;
          local_6c._0_2_ = uVar4;
          local_6c._2_2_ = uVar6;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"DVZ_IND_TUTAR");
          local_70._0_2_ = 0xd608;
          local_70._2_2_ = 0x18b;
          (**(code **)(*piVar13 + 0x5c))();
          local_78._0_2_ = SUB102(fVar26,0);
          local_78._2_2_ = (undefined2)((unkuint10)fVar26 >> 0x10);
          local_74._0_2_ = (undefined2)((unkuint10)fVar26 >> 0x20);
          local_74._2_2_ = (undefined2)((unkuint10)fVar26 >> 0x30);
          local_70._0_2_ = (undefined2)((unkuint10)fVar26 >> 0x40);
          local_7c = 0xd622;
          uStack_7a = 0x18b;
          fVar25 = fVar32;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"OTV_ORANI");
          local_7c = 0xd627;
          uStack_7a = 0x18b;
          (**(code **)(*piVar13 + 0x5c))();
          uStack_84._0_2_ = SUB102(fVar29,0);
          uStack_84._2_2_ = (undefined2)((unkuint10)fVar29 >> 0x10);
          uStack_80 = (undefined2)((unkuint10)fVar29 >> 0x20);
          uStack_7e = (undefined2)((unkuint10)fVar29 >> 0x30);
          local_7c = (undefined2)((unkuint10)fVar29 >> 0x40);
          uStack_88 = 0xd641;
          uStack_86 = 0x18b;
          fVar27 = fVar25;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"OTV_TUTARI_DVZ");
          uStack_88 = 0xd646;
          uStack_86 = 0x18b;
          (**(code **)(*piVar13 + 0x5c))();
          local_90 = SUB104(fVar22,0);
          local_8c = (wchar_t *)((unkuint10)fVar22 >> 0x20);
          uStack_88 = (undefined2)((unkuint10)fVar22 >> 0x40);
          local_94 = 0xd663;
          uStack_92 = 0x18b;
          fVar26 = fVar27;
          piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                                        L"VERGIKODU_OTV");
          local_94 = 0xd66e;
          uStack_92 = 0x18b;
          (**(code **)(*piVar13 + 0x74))(piVar13,local_4e0);
          local_94 = local_4e0._0_2_;
          uStack_92 = local_4e0._2_2_;
          uStack_98 = (undefined *)0x0;
          local_9c = (undefined1 *)0x0;
          uStack_a0 = 0;
          uStack_9e = 0;
          uStack_a4 = SUB42(local_38,0);
          uStack_a2 = (undefined2)((uint)local_38 >> 0x10);
          uStack_a8._0_2_ = 0;
          uStack_a8._2_2_ = 0;
          local_ac = L"\xe959¨";
          AsEFatura_WolvoxU_AddTaxLine(0,0,&DAT_018c5900);
        }
        uStack_a8._0_2_ = 0xd74c;
        uStack_a8._2_2_ = 0x18b;
        cVar9 = TAsEFatura_Wolvox_IsExchange(*(undefined4 *)(in_stack_00000004 + -8));
        uStack_a8._0_2_ = uVar4;
        uStack_a8._2_2_ = uVar6;
        if (cVar9 == '\0') {
          local_ac = (wchar_t *)(uint)*(ushort *)(in_stack_00000004 + -0x20);
          uStack_b0 = *(undefined4 *)(in_stack_00000004 + -0x24);
          uStack_b4._0_2_ = (undefined2)*(undefined4 *)(in_stack_00000004 + -0x28);
          uStack_b4._2_2_ = (undefined2)((uint)*(undefined4 *)(in_stack_00000004 + -0x28) >> 0x10);
          uStack_b8 = 0xd7eb;
          uStack_b6 = 0x18b;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"OIV_ORANI");
          uStack_b8 = 0xd7f0;
          uStack_b6 = 0x18b;
          (**(code **)(*piVar13 + 0x5c))();
          local_c0 = SUB102(fVar30,0);
          uStack_be = (undefined2)((unkuint10)fVar30 >> 0x10);
          local_bc = (wchar_t *)((unkuint10)fVar30 >> 0x20);
          uStack_b8 = (undefined2)((unkuint10)fVar30 >> 0x40);
          local_c4._0_2_ = 0xd80a;
          local_c4._2_2_ = 0x18b;
          fVar29 = fVar26;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"OIV_TUTARI");
          local_c4._0_2_ = 0xd80f;
          local_c4._2_2_ = 0x18b;
          (**(code **)(*piVar13 + 0x5c))();
          uStack_cc = SUB102(fVar23,0);
          uStack_ca = (undefined2)((unkuint10)fVar23 >> 0x10);
          local_c8 = (int)((unkuint10)fVar23 >> 0x20);
          local_c4._0_2_ = (undefined2)((unkuint10)fVar23 >> 0x40);
          pwStack_d0 = L"4080";
          local_d4 = 0;
          uStack_d8 = 0;
          uStack_d6 = 0;
          uStack_dc = 0;
          uStack_da = 0;
          pwStack_e0 = local_38;
          local_e4 = 0;
          uStack_e2 = 0;
          uStack_e8 = 0x18bd839;
          fVar22 = fVar29;
          AsEFatura_WolvoxU_AddTaxLine(local_9c,0,&DAT_018c594c);
          uVar11 = CONCAT22(uStack_e2,local_e4);
        }
        else {
          local_ac = (wchar_t *)(uint)*(ushort *)(in_stack_00000004 + -0x20);
          uStack_b0 = *(undefined4 *)(in_stack_00000004 + -0x24);
          uStack_b4._0_2_ = (undefined2)*(undefined4 *)(in_stack_00000004 + -0x28);
          uStack_b4._2_2_ = (undefined2)((uint)*(undefined4 *)(in_stack_00000004 + -0x28) >> 0x10);
          uStack_b8 = 0xd775;
          uStack_b6 = 0x18b;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"OIV_ORANI");
          uStack_b8 = 0xd77a;
          uStack_b6 = 0x18b;
          (**(code **)(*piVar13 + 0x5c))();
          local_c0 = SUB102(fVar30,0);
          uStack_be = (undefined2)((unkuint10)fVar30 >> 0x10);
          local_bc = (wchar_t *)((unkuint10)fVar30 >> 0x20);
          uStack_b8 = (undefined2)((unkuint10)fVar30 >> 0x40);
          local_c4._0_2_ = 0xd794;
          local_c4._2_2_ = 0x18b;
          fVar29 = fVar26;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"OIV_TUTARI_DVZ");
          local_c4._0_2_ = 0xd799;
          local_c4._2_2_ = 0x18b;
          (**(code **)(*piVar13 + 0x5c))();
          uStack_cc = SUB102(fVar23,0);
          uStack_ca = (undefined2)((unkuint10)fVar23 >> 0x10);
          local_c8 = (int)((unkuint10)fVar23 >> 0x20);
          local_c4._0_2_ = (undefined2)((unkuint10)fVar23 >> 0x40);
          pwStack_d0 = L"4080";
          local_d4 = 0;
          uStack_d8 = 0;
          uStack_d6 = 0;
          uStack_dc = 0;
          uStack_da = 0;
          pwStack_e0 = local_38;
          local_e4 = 0;
          uStack_e2 = 0;
          uStack_e8 = 0x18bd7c3;
          fVar22 = fVar29;
          AsEFatura_WolvoxU_AddTaxLine(local_9c,0,&DAT_018c594c);
          uVar11 = CONCAT22(uStack_e2,local_e4);
        }
        uStack_e8 = (uint)*(ushort *)(in_stack_00000004 + -0x20);
        uStack_ec = (undefined2)*(undefined4 *)(in_stack_00000004 + -0x24);
        uStack_ea = (undefined2)((uint)*(undefined4 *)(in_stack_00000004 + -0x24) >> 0x10);
        uStack_f0 = *(uint *)(in_stack_00000004 + -0x28);
        local_f4 = 0xd85f;
        uStack_f2 = 0x18b;
        local_e4 = uVar4;
        uStack_e2 = uVar6;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                      L"KDV_ORANI",uVar11);
        local_f4 = 0xd864;
        uStack_f2 = 0x18b;
        (**(code **)(*piVar13 + 0x5c))();
        local_fc = SUB104(fVar31,0);
        local_f8 = (int)((unkuint10)fVar31 >> 0x20);
        local_f4 = (undefined2)((unkuint10)fVar31 >> 0x40);
        local_104 = (double)CONCAT44(0x18bd87e,(undefined4)local_104);
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                      L"KDV_ORANI");
        local_104 = (double)CONCAT44(0x18bd883,(undefined4)local_104);
        (**(code **)(*piVar13 + 0x5c))();
        fVar28 = (*(float10 *)(in_stack_00000004 + -0x28) / (float10)100.0) * fVar28;
        local_54._0_2_ = SUB102(fVar28,0);
        local_54._2_2_ = (short)((unkuint10)fVar28 >> 0x10);
        local_50._0_2_ = (short)((unkuint10)fVar28 >> 0x20);
        local_50._2_2_ = (short)((unkuint10)fVar28 >> 0x30);
        local_4c = (undefined2)((unkuint10)fVar28 >> 0x40);
        local_58._0_2_ = 0x56a4;
        local_58._2_2_ = 0x18c;
        local_5c._0_2_ = 1;
        local_5c._2_2_ = 0;
        local_60._0_2_ = SUB42(local_30,0);
        local_60._2_2_ = (undefined2)((uint)local_30 >> 0x10);
        local_64._0_2_ = (undefined2)local_34;
        local_64._2_2_ = (undefined2)((uint)local_34 >> 0x10);
        local_68 = local_38;
        local_6c._0_2_ = local_3c;
        local_6c._2_2_ = uStack_3a;
        local_70._0_2_ = 0xd8c1;
        local_70._2_2_ = 0x18b;
        fVar23 = fVar22;
        fVar28 = fVar22;
        AsEFatura_WolvoxU_AddTaxLine(local_9c,0,&DAT_018c56bc);
      }
      else {
        local_6c._0_2_ = 0xced7;
        local_6c._2_2_ = 0x18b;
        cVar9 = TAsEFatura_Wolvox_IsExchange(*(undefined4 *)(in_stack_00000004 + -8));
        if (cVar9 == '\0') {
          local_6c._0_2_ = 0xcf0f;
          local_6c._2_2_ = 0x18b;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"KPB_IND_TUTAR");
          local_6c._0_2_ = 0xcf14;
          local_6c._2_2_ = 0x18b;
          (**(code **)(*piVar13 + 0x5c))();
          *(float10 *)(in_stack_00000004 + -0x28) = fVar28;
        }
        else {
          local_6c._0_2_ = 0xceee;
          local_6c._2_2_ = 0x18b;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"DVZ_IND_TUTAR");
          local_6c._0_2_ = 0xcef3;
          local_6c._2_2_ = 0x18b;
          (**(code **)(*piVar13 + 0x5c))();
          *(float10 *)(in_stack_00000004 + -0x28) = fVar28;
        }
        local_6c._0_2_ = 0xcf2e;
        local_6c._2_2_ = 0x18b;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                      L"KDV_ORANI");
        local_6c._0_2_ = 0xcf33;
        local_6c._2_2_ = 0x18b;
        (**(code **)(*piVar13 + 0x5c))();
        *(float10 *)(in_stack_00000004 + -0x38) =
             (*(float10 *)(in_stack_00000004 + -0x28) / (float10)100.0) * fVar30;
        local_d4 = *(int *)(in_stack_00000004 + -0x38);
        pwStack_d0 = *(wchar_t **)(in_stack_00000004 + -0x34);
        uStack_cc = *(undefined2 *)(in_stack_00000004 + -0x30);
        local_f4 = 0;
        uStack_f2 = 0;
        uStack_f0 = 0;
        uStack_ec = 0;
        local_6c._0_2_ = 0xcf90;
        local_6c._2_2_ = 0x18b;
        fVar22 = fVar29;
        fVar23 = fVar29;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                      L"TIADE_FATURA_MIKTARI");
        local_6c._0_2_ = 0xcf95;
        local_6c._2_2_ = 0x18b;
        (**(code **)(*piVar13 + 0x5c))();
        fVar25 = fVar31;
        if ((float10)0.0 < fVar24) {
          local_6c._0_2_ = 0xcfb4;
          local_6c._2_2_ = 0x18b;
          fVar30 = fVar23;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"MIKTARI_2");
          local_6c._0_2_ = 0xcfb9;
          local_6c._2_2_ = 0x18b;
          fVar25 = fVar26;
          fVar26 = fVar22;
          fVar22 = fVar30;
          (**(code **)(*piVar13 + 0x5c))();
          local_198 = (double)fVar32;
          local_6c._0_2_ = 0xcfd3;
          local_6c._2_2_ = 0x18b;
          fVar30 = fVar22;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"TIADE_FATURA_MIKTARI");
          local_6c._0_2_ = 0xcfd8;
          local_6c._2_2_ = 0x18b;
          fVar32 = fVar27;
          fVar27 = fVar29;
          fVar29 = fVar23;
          fVar23 = fVar30;
          (**(code **)(*piVar13 + 0x5c))();
          fVar31 = ((float10)local_198 / fVar31) * (float10)100.0;
          local_f4 = SUB102(fVar31,0);
          uStack_f2 = (undefined2)((unkuint10)fVar31 >> 0x10);
          uStack_f0 = (uint)((unkuint10)fVar31 >> 0x20);
          uStack_ec = (undefined2)((unkuint10)fVar31 >> 0x40);
        }
        fVar28 = fVar23;
        if ((float10)0.0 <
            (float10)CONCAT28(uStack_ec,CONCAT44(uStack_f0,CONCAT22(uStack_f2,local_f4)))) {
          *(float10 *)(in_stack_00000004 + -0x48) =
               ((float10)CONCAT28(uStack_cc,CONCAT44(pwStack_d0,local_d4)) /
               (float10)CONCAT28(uStack_ec,CONCAT44(uStack_f0,CONCAT22(uStack_f2,local_f4)))) *
               (float10)100.0;
          *(int *)((int)local_9c + 0xa0) = local_d4;
          *(wchar_t **)((int)local_9c + 0xa4) = pwStack_d0;
          *(undefined2 *)((int)local_9c + 0xa8) = uStack_cc;
          local_70._0_2_ = *(undefined2 *)(in_stack_00000004 + -0x40);
          local_70._2_2_ = 0;
          local_74._0_2_ = (undefined2)*(undefined4 *)(in_stack_00000004 + -0x44);
          local_74._2_2_ = (undefined2)((uint)*(undefined4 *)(in_stack_00000004 + -0x44) >> 0x10);
          local_78._0_2_ = (undefined2)*(undefined4 *)(in_stack_00000004 + -0x48);
          local_78._2_2_ = (undefined2)((uint)*(undefined4 *)(in_stack_00000004 + -0x48) >> 0x10);
          local_7c = uStack_ec;
          uStack_7a = 0;
          uStack_80 = (undefined2)uStack_f0;
          uStack_7e = (undefined2)(uStack_f0 >> 0x10);
          uStack_84._0_2_ = local_f4;
          uStack_84._2_2_ = uStack_f2;
          uStack_88 = uStack_cc;
          uStack_86 = 0;
          local_8c = pwStack_d0;
          local_90 = local_d4;
          local_94 = 0x56a4;
          uStack_92 = 0x18c;
          uStack_98 = (undefined *)0x1;
          local_9c = (undefined1 *)0x0;
          uStack_a0 = 0;
          uStack_9e = 0;
          uStack_a4 = SUB42(local_38,0);
          uStack_a2 = (undefined2)((uint)local_38 >> 0x10);
          uStack_a8._0_2_ = 0;
          uStack_a8._2_2_ = 0;
          local_ac = L"\xe959ࠗ";
          fVar23 = fVar22;
          fVar28 = fVar22;
          local_6c._0_2_ = uVar4;
          local_6c._2_2_ = uVar6;
          AsEFatura_WolvoxU_AddTaxLine(0,0,&DAT_018c56bc);
        }
      }
      local_6c._0_2_ = 0xd8d5;
      local_6c._2_2_ = 0x18b;
      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                    L"TEVKIFAT_TUTARI_KPB");
      local_6c._0_2_ = 0xd8da;
      local_6c._2_2_ = 0x18b;
      (**(code **)(*piVar13 + 0x5c))();
      fVar31 = fVar27;
      in_ST6 = fVar28;
      if ((float10)0.0 < fVar32) {
        local_6c._0_2_ = 0xd8fd;
        local_6c._2_2_ = 0x18b;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                      L"TEVKIFAT_ORANI_1");
        local_6c._0_2_ = 0xd902;
        local_6c._2_2_ = 0x18b;
        iVar12 = (**(code **)(*piVar13 + 100))();
        fVar31 = fVar27;
        if (0 < iVar12) {
          local_6c._0_2_ = 0xd91d;
          local_6c._2_2_ = 0x18b;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"TEVKIFAT_ORANI_1");
          local_6c._0_2_ = 0xd922;
          local_6c._2_2_ = 0x18b;
          local_4d8 = (**(code **)(*piVar13 + 100))();
          *(float10 *)((int)local_9c + 0x90) = (float10)local_4d8;
          local_6c._0_2_ = 0xd94e;
          local_6c._2_2_ = 0x18b;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"TEVKIFAT_ORANI_1");
          local_6c._0_2_ = 0xd953;
          local_6c._2_2_ = 0x18b;
          local_4d8 = (**(code **)(*piVar13 + 100))();
          local_37c = (float10)CONCAT28(uStack_cc,CONCAT44(pwStack_d0,local_d4)) *
                      (float10)local_4d8;
          local_6c._0_2_ = 0xd981;
          local_6c._2_2_ = 0x18b;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"TEVKIFAT_ORANI_2");
          local_6c._0_2_ = 0xd986;
          local_6c._2_2_ = 0x18b;
          local_4dc = (**(code **)(*piVar13 + 100))();
          *(float10 *)(in_stack_00000004 + -0x58) = local_37c / (float10)local_4dc;
          local_70._0_2_ = uStack_cc;
          local_70._2_2_ = 0;
          local_74._0_2_ = SUB42(pwStack_d0,0);
          local_74._2_2_ = (undefined2)((uint)pwStack_d0 >> 0x10);
          local_78._0_2_ = (undefined2)local_d4;
          local_78._2_2_ = (undefined2)((uint)local_d4 >> 0x10);
          local_7c = 0xd9cc;
          uStack_7a = 0x18b;
          local_6c._0_2_ = uVar4;
          local_6c._2_2_ = uVar6;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"TEVKIFAT_ORANI_1");
          local_7c = 0xd9d1;
          uStack_7a = 0x18b;
          local_4d8 = (**(code **)(*piVar13 + 100))();
          local_37c = (float10)local_4d8;
          local_7c = 0xd9f7;
          uStack_7a = 0x18b;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"TEVKIFAT_ORANI_2");
          local_7c = 0xd9fc;
          uStack_7a = 0x18b;
          local_4dc = (**(code **)(*piVar13 + 100))();
          fVar31 = (local_37c / (float10)local_4dc) * (float10)100.0;
          uStack_84._0_2_ = SUB102(fVar31,0);
          uStack_84._2_2_ = (undefined2)((unkuint10)fVar31 >> 0x10);
          uStack_80 = (undefined2)((unkuint10)fVar31 >> 0x20);
          uStack_7e = (undefined2)((unkuint10)fVar31 >> 0x30);
          local_7c = (undefined2)((unkuint10)fVar31 >> 0x40);
          uStack_88 = *(undefined2 *)(in_stack_00000004 + -0x50);
          uStack_86 = 0;
          local_8c = *(wchar_t **)(in_stack_00000004 + -0x54);
          local_90 = *(int *)(in_stack_00000004 + -0x58);
          local_94 = 0x4000;
          uStack_92 = 0;
          uStack_98 = (undefined *)0x80000000;
          local_9c = (undefined1 *)0x0;
          uStack_a0 = 0xda47;
          uStack_9e = 0x18b;
          fVar31 = fVar29;
          fVar29 = fVar23;
          TAsGenelCmp_SayiYuvarla(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),0);
          uStack_a8._0_2_ = SUB102(fVar25,0);
          uStack_a8._2_2_ = (undefined2)((unkuint10)fVar25 >> 0x10);
          uStack_a4 = (undefined2)((unkuint10)fVar25 >> 0x20);
          uStack_a2 = (undefined2)((unkuint10)fVar25 >> 0x30);
          uStack_a0 = (undefined2)((unkuint10)fVar25 >> 0x40);
          local_ac = 
          L"閍﬜\xffff⃨â謀ᲅ\xfffb僿jjj䖋僌j줳Ʋ薋ｨ\xffff㋨ﾲ姿䖋謈\xf840䂋멜塘ƌ훨á謀０摒薉שּׁ\xffff藛שּׁ\xffff뷛ﲈ\xffff讛ࡅ䂋诸局袺豘\xe801\xe1ab"
          ;
          uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                L"TEVKIFAT_KODU");
          local_ac = 
          L"薋﬜\xffff橐樀樀謀책橐㌀닉謁梅\xffff\xe8ff눲\xffff譙ࡅ䂋诸局墺豘\xe801\xe1d6"
          ;
          TMyField_GetAsString(uVar11,&local_4e8);
          local_ac = (wchar_t *)local_4e8;
          uStack_b0 = 0;
          uStack_b4._0_2_ = 0;
          uStack_b4._2_2_ = 0;
          uStack_b8 = 0;
          uStack_b6 = 0;
          local_bc = local_38;
          local_c0 = 0;
          uStack_be = 0;
          local_c4._0_2_ = 0xda8e;
          local_c4._2_2_ = 0x18b;
          AsEFatura_WolvoxU_AddTaxLine(local_9c,1,0);
          uVar11 = CONCAT22(uStack_be,local_c0);
          local_c0 = 0xdaa2;
          uStack_be = 0x18b;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"TEVKIFAT_ORANI_1",uVar11);
          local_c0 = 0xdaa7;
          uStack_be = 0x18b;
          local_4d8 = (**(code **)(*piVar13 + 100))();
          local_37c = (float10)local_4d8;
          local_c0 = 0xdacd;
          uStack_be = 0x18b;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"TEVKIFAT_ORANI_2");
          local_c0 = 0xdad2;
          uStack_be = 0x18b;
          local_4dc = (**(code **)(*piVar13 + 100))();
          fVar25 = (local_37c / (float10)local_4dc) * (float10)100.0;
          local_c8 = SUB104(fVar25,0);
          local_c4._0_2_ = (undefined2)((unkuint10)fVar25 >> 0x20);
          local_c4._2_2_ = (undefined2)((unkuint10)fVar25 >> 0x30);
          local_c0 = (undefined2)((unkuint10)fVar25 >> 0x40);
          uStack_ca = 0;
          uStack_d8 = 0x4000;
          uStack_d6 = 0;
          uStack_dc = 0;
          uStack_da = 0x8000;
          pwStack_e0 = (wchar_t *)0x0;
          local_e4 = 0xdb23;
          uStack_e2 = 0x18b;
          fVar25 = fVar26;
          fVar26 = fVar22;
          fVar22 = fVar23;
          fVar28 = fVar23;
          TAsGenelCmp_SayiYuvarla(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),0);
          uStack_ec = SUB102(fVar27,0);
          uStack_ea = (undefined2)((unkuint10)fVar27 >> 0x10);
          uStack_e8 = (uint)((unkuint10)fVar27 >> 0x20);
          local_e4 = (undefined2)((unkuint10)fVar27 >> 0x40);
          uStack_f0 = (uint)*(ushort *)(in_stack_00000004 + -0x50);
          local_f4 = (undefined2)*(undefined4 *)(in_stack_00000004 + -0x54);
          uStack_f2 = (undefined2)((uint)*(undefined4 *)(in_stack_00000004 + -0x54) >> 0x10);
          local_f8 = *(int *)(in_stack_00000004 + -0x58);
          local_fc = (int *)0x18bdb4e;
          in_ST6 = fVar28;
          piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xf4),
                                        &DAT_018c59bc);
          local_fc = (int *)0x18bdb59;
          (**(code **)(*piVar13 + 0x74))(piVar13,local_4ec);
          local_6c._0_2_ = local_4ec._0_2_;
          local_6c._2_2_ = local_4ec._2_2_;
          local_70._0_2_ = 0xdb73;
          local_70._2_2_ = 0x18b;
          uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                L"TEVKIFAT_KODU");
          local_70._0_2_ = 0xdb7e;
          local_70._2_2_ = 0x18b;
          TMyField_GetAsString(uVar11,auStack_4fc + 3);
          uVar11 = CONCAT22(local_6c._2_2_,(undefined2)local_6c);
          local_6c._0_2_ = 0xdb90;
          local_6c._2_2_ = 0x18b;
          TAsEFatura_Wolvox_UpdateTevkifat(*(undefined4 *)(in_stack_00000004 + -8),auStack_4fc[3],uVar11);
          *(undefined1 *)((int)local_9c + 0xb4) = 1;
        }
      }
    }
    local_6c._0_2_ = 0xdbb3;
    local_6c._2_2_ = 0x18b;
    piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                                  L"FATURA_HAREKET_FIYAT_YUVARLA");
    local_6c._0_2_ = 0xdbb8;
    local_6c._2_2_ = 0x18b;
    iVar12 = (**(code **)(*piVar13 + 100))();
    if (iVar12 == 1) {
      local_6c._0_2_ = 0xdbca;
      local_6c._2_2_ = 0x18b;
      cVar9 = TAsEFatura_Wolvox_IsExchange(*(undefined4 *)(in_stack_00000004 + -8));
      if (cVar9 == '\0') {
        local_6c._0_2_ = 0xdc32;
        local_6c._2_2_ = 0x18b;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                      L"KPB_KDV_HARICFY");
        local_6c._0_2_ = 0xdc37;
        local_6c._2_2_ = 0x18b;
        fVar30 = fVar31;
        fVar31 = fVar26;
        fVar26 = fVar29;
        fVar29 = fVar22;
        fVar22 = fVar23;
        fVar23 = fVar28;
        fVar28 = in_ST6;
        (**(code **)(*piVar13 + 0x5c))();
        local_74._0_2_ = SUB102(fVar25,0);
        local_74._2_2_ = (undefined2)((unkuint10)fVar25 >> 0x10);
        local_70._0_2_ = (undefined2)((unkuint10)fVar25 >> 0x20);
        local_70._2_2_ = (undefined2)((unkuint10)fVar25 >> 0x30);
        local_6c._0_2_ = (undefined2)((unkuint10)fVar25 >> 0x40);
        fVar25 = (float10)*(short *)(*(int *)(in_stack_00000004 + -8) + 0x10e);
        uStack_80 = SUB102(fVar25,0);
        uStack_7e = (undefined2)((unkuint10)fVar25 >> 0x10);
        local_7c = (undefined2)((unkuint10)fVar25 >> 0x20);
        uStack_7a = (undefined2)((unkuint10)fVar25 >> 0x30);
        local_78._0_2_ = (undefined2)((unkuint10)fVar25 >> 0x40);
        uStack_84._0_2_ = 0xdc61;
        uStack_84._2_2_ = 0x18b;
        in_ST6 = fVar28;
        TAsGenelCmp_SayiYuvarla(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),0);
        *(float10 *)((int)local_9c + 0x18) = fVar30;
      }
      else {
        local_6c._0_2_ = 0xdbe1;
        local_6c._2_2_ = 0x18b;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                      L"DVZ_KDV_HARICFY");
        local_6c._0_2_ = 0xdbe6;
        local_6c._2_2_ = 0x18b;
        fVar30 = fVar31;
        fVar31 = fVar26;
        fVar26 = fVar29;
        fVar29 = fVar22;
        fVar22 = fVar23;
        fVar23 = fVar28;
        fVar28 = in_ST6;
        (**(code **)(*piVar13 + 0x5c))();
        local_74._0_2_ = SUB102(fVar25,0);
        local_74._2_2_ = (undefined2)((unkuint10)fVar25 >> 0x10);
        local_70._0_2_ = (undefined2)((unkuint10)fVar25 >> 0x20);
        local_70._2_2_ = (undefined2)((unkuint10)fVar25 >> 0x30);
        local_6c._0_2_ = (undefined2)((unkuint10)fVar25 >> 0x40);
        fVar25 = (float10)*(short *)(*(int *)(in_stack_00000004 + -8) + 0x10e);
        uStack_80 = SUB102(fVar25,0);
        uStack_7e = (undefined2)((unkuint10)fVar25 >> 0x10);
        local_7c = (undefined2)((unkuint10)fVar25 >> 0x20);
        uStack_7a = (undefined2)((unkuint10)fVar25 >> 0x30);
        local_78._0_2_ = (undefined2)((unkuint10)fVar25 >> 0x40);
        uStack_84._0_2_ = 0xdc10;
        uStack_84._2_2_ = 0x18b;
        in_ST6 = fVar28;
        TAsGenelCmp_SayiYuvarla(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),0);
        *(float10 *)((int)local_9c + 0x18) = fVar30;
      }
    }
    else {
      local_6c._0_2_ = 0xdc78;
      local_6c._2_2_ = 0x18b;
      cVar9 = TAsEFatura_Wolvox_IsExchange(*(undefined4 *)(in_stack_00000004 + -8));
      if (cVar9 == '\0') {
        local_6c._0_2_ = 0xdcb3;
        local_6c._2_2_ = 0x18b;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                      L"KPB_KDV_HARICFY");
        local_6c._0_2_ = 0xdcb8;
        local_6c._2_2_ = 0x18b;
        (**(code **)(*piVar13 + 0x5c))();
        *(float10 *)((int)local_9c + 0x18) = fVar25;
      }
      else {
        local_6c._0_2_ = 0xdc8f;
        local_6c._2_2_ = 0x18b;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                      L"DVZ_KDV_HARICFY");
        local_6c._0_2_ = 0xdc94;
        local_6c._2_2_ = 0x18b;
        (**(code **)(*piVar13 + 0x5c))();
        *(float10 *)((int)local_9c + 0x18) = fVar25;
      }
    }
    uStack_84._0_2_ = 0xdccd;
    uStack_84._2_2_ = 0x18b;
    fVar30 = in_ST6;
    cVar9 = TAsEFatura_Wolvox_GetSenaryo(*(undefined4 *)(in_stack_00000004 + -8));
    fVar32 = fVar31;
    if (cVar9 == '\x03') {
      uStack_84._0_2_ = 0;
      uStack_84._2_2_ = 0;
      uStack_88 = 0;
      uStack_86 = 0;
      local_8c = 
      L"ႋ勿剨赐҅\xfffb\xe8ff웞ﺷ떍ﬄ\xffff붍ﷄ\xffffꖥꖥ趍ﷄ\xffff䖋謈\xf840邋Ø"
      ;
      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                    L"BLSTKODU");
      local_8c = (wchar_t *)0x18bdcf1;
      local_90 = (**(code **)(*piVar13 + 0x68))();
      local_94 = 0xdcfe;
      uStack_92 = 0x18b;
      Variants__VarFromInt64(&local_500);
      local_240 = local_500;
      *(undefined4 *)(local_23c + (uint)bVar21 * -8) = auStack_4fc[(uint)bVar21 * -2];
      (&local_238)[(uint)bVar21 * -2 + (uint)bVar21 * -2] =
           auStack_4fc[(uint)bVar21 * -2 + (uint)bVar21 * -2 + 1];
      (&local_238 + (uint)bVar21 * -2 + (uint)bVar21 * -2)[(uint)bVar21 * -2 + 1] =
           (auStack_4fc + (uint)bVar21 * -2 + (uint)bVar21 * -2 + 1)[(uint)bVar21 * -2 + 1];
      local_8c = (wchar_t *)0x18bdd2e;
      TAsGenelCmp_DataSetAcIntA(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),
                   *(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xd8),&local_240);
      local_8c = L"閍ﬀ\xffff䃨ß謀\x95\xfffb诿梅\xffff׿¸";
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                            L"EFATURA_TESLIM_ULKE");
      local_8c = L"開ﬀ\xffff薋ｨ\xffff렅";
      TMyField_GetAsString(uVar11,&local_504);
      local_8c = (wchar_t *)0x18bdd62;
      System__UStrAsg((int)local_9c + 0xb8,local_504);
      local_8c = L"閍﫼\xffff೨ß謀ﲕ\xfffa诿梅\xffff׿¼";
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                            L"EFATURA_TESLIM_IL");
      local_8c = L"開﫼\xffff薋ｨ\xffff밅";
      TMyField_GetAsString(uVar11,&local_508);
      local_8c = (wchar_t *)0x18bdd96;
      System__UStrAsg((int)local_9c + 0xbc,local_508);
      local_8c = (wchar_t *)0x18bdda9;
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                            L"EFATURA_TESLIM_ILCE");
      local_8c = L"開﫸\xffff薋ｨ\xffff쀅";
      TMyField_GetAsString(uVar11,&local_50c);
      local_8c = (wchar_t *)0x18bddca;
      System__UStrAsg((int)local_9c + 0xc0,local_50c);
      local_8c = L"閍﫴\xffffꓨÞ謀\xf495\xfffa诿梅\xffff׿Ä";
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                            L"EFATURA_TESLIM_SARTI");
      local_8c = L"開﫴\xffff薋ｨ\xffff쐅";
      TMyField_GetAsString(uVar11,&local_510);
      local_8c = L"䖋謈\xf840肋Ø";
      System__UStrAsg((int)local_9c + 0xc4,local_510);
      local_8c = L"閍﫰\xffffࢋ凿譴\xf095\xfffa诿梅\xffff׿È";
      piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xd8),
                                    L"GTIP_NO");
      local_8c = L"開﫰\xffff薋ｨ\xffff젅";
      (**(code **)(*piVar13 + 0x74))(piVar13,&local_514);
      local_8c = (wchar_t *)0x18bde35;
      System__UStrAsg((int)local_9c + 200,local_514);
      local_8c = L"閍﫬\xffff㧨Þ謀\xec95\xfffa诿梅\xffff׿Ì";
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                            L"EFATURA_TASIMA_SEKLI");
      local_8c = L"開﫬\xffff薋ｨ\xffff찅";
      TMyField_GetAsString(uVar11,&local_518);
      local_8c = (wchar_t *)0x18bde69;
      System__UStrAsg((int)local_9c + 0xcc,local_518);
      local_8c = L"閍﫨\xffffרÞ謀\xe895\xfffa诿梅\xffff׿Ð";
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                            L"EFATURA_TASIMA_KAP_NOSU");
      local_8c = L"開﫨\xffff薋ｨ\xffff퀅";
      TMyField_GetAsString(uVar11,&local_51c);
      local_8c = (wchar_t *)0x18bde9d;
      System__UStrAsg((int)local_9c + 0xd0,local_51c);
      local_8c = L"閍﫤\xffff퇨Ý謀\xe495\xfffa诿梅\xffff׿Ô";
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                            L"EFATURA_TASIMA_KAP_CINSI");
      local_8c = L"開﫤\xffff薋ｨ\xffff퐅";
      TMyField_GetAsString(uVar11,&local_520);
      local_8c = L"䖋謈\xf840䂋멜尐ƌ铨Ý謀０屒薋ｨ\xffff룛Ø";
      System__UStrAsg((int)local_9c + 0xd4,local_520);
      local_8c = (wchar_t *)0x18bdee4;
      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                    L"EFATURA_TASIMA_KAP_ADEDI");
      local_8c = L"薋ｨ\xffff룛Ø";
      fVar32 = fVar26;
      fVar26 = fVar29;
      fVar29 = fVar22;
      fVar22 = fVar23;
      fVar23 = fVar28;
      fVar28 = in_ST6;
      in_ST6 = fVar30;
      (**(code **)(*piVar13 + 0x5c))();
      *(float10 *)((int)local_9c + 0xd8) = fVar31;
      fVar30 = in_ST6;
    }
    uVar5 = uStack_a2;
    uVar3 = uStack_a4;
    uStack_a4 = (undefined2)unaff_ESI;
    uVar4 = uStack_a4;
    uStack_a2 = (undefined2)((uint)unaff_ESI >> 0x10);
    uVar6 = uStack_a2;
    uStack_a4 = uVar3;
    uStack_a2 = uVar5;
    if (*(char *)(*(int *)(in_stack_00000004 + -8) + 0x84) == '\0') {
      uStack_88 = 0xe9e1;
      uStack_86 = 0x18b;
      local_8c = (wchar_t *)*in_FS_OFFSET;
      *in_FS_OFFSET = &local_8c;
      local_90 = 0x18bdf24;
      uStack_84 = &stack0xfffffffc;
      System__UStrLAsg(in_stack_00000004 + -0x5c,0);
      local_90 = 0;
      local_94 = 0;
      uStack_92 = 0;
      uStack_98 = (undefined *)0x18bdf39;
      uVar11 = TADRdbmsDataSet_GetConnection(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc));
      uStack_98 = (undefined *)0x18bdf4e;
      uVar11 = TAsGenelCmp_QueryCreate(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),uVar11,
                            L"SELECT * FROM EFATURA_OPSALAN WHERE MODUL_KODU=\'FATURAHR\'");
      local_70._0_2_ = (undefined2)uVar11;
      local_70._2_2_ = (undefined2)((uint)uVar11 >> 0x10);
      uStack_98 = (undefined *)0x0;
      local_9c = (undefined1 *)0x0;
      uStack_a0 = 0xdf68;
      uStack_9e = 0x18b;
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),L"BLKODU");
      uStack_a0 = 0xdf73;
      uStack_9e = 0x18b;
      TMyField_GetAsString(uVar11,&local_528);
      uStack_a0 = 0xdf89;
      uStack_9e = 0x18b;
      System__UStrCat3(local_524,L"SELECT * FROM FATURAHR WHERE BLKODU=",local_528);
      uStack_a0 = local_524._0_2_;
      uStack_9e = local_524._2_2_;
      uStack_a4 = 0xdfa1;
      uStack_a2 = 0x18b;
      uVar14 = TADRdbmsDataSet_GetConnection(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc));
      uVar11 = CONCAT22(uStack_9e,uStack_a0);
      uStack_a0 = 0xdfb2;
      uStack_9e = 0x18b;
      uVar11 = TAsGenelCmp_QueryCreate(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),uVar14,uVar11);
      local_74._0_2_ = (undefined2)uVar11;
      local_74._2_2_ = (undefined2)((uint)uVar11 >> 0x10);
      uStack_a0 = 0xdfbd;
      uStack_9e = 0x18b;
      TDataSet_First(CONCAT22(local_70._2_2_,(undefined2)local_70));
      bVar20 = true;
      goto LAB_018be18e;
    }
    uStack_84._0_2_ = 0xe9fb;
    uStack_84._2_2_ = 0x18b;
    piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                  L"KDV_ORANI");
    uStack_84._0_2_ = 0xea00;
    uStack_84._2_2_ = 0x18b;
    (**(code **)(*piVar13 + 0x5c))();
    fVar25 = fVar30;
    if (fVar32 == (float10)0.0) {
      uStack_84._0_2_ = 0xea1f;
      uStack_84._2_2_ = 0x18b;
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),L"ISTISNA_KODU"
                           );
      uStack_84._0_2_ = 0xea2a;
      uStack_84._2_2_ = 0x18b;
      TMyField_GetAsString(uVar11,&local_5d4);
      uVar10 = local_5d4 == 0;
      if (!(bool)uVar10) {
        uStack_84._0_2_ = 0xea46;
        uStack_84._2_2_ = 0x18b;
        uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                              L"ISTISNA_KODU");
        uStack_84._0_2_ = 0xea51;
        uStack_84._2_2_ = 0x18b;
        TMyField_GetAsString(uVar11,auStack_5e8 + 4);
        uStack_84._0_2_ = 0xea61;
        uStack_84._2_2_ = 0x18b;
        System__UStrEqual(local_5d8,&DAT_018c6164);
        if (!(bool)uVar10) {
          *(undefined1 *)((int)local_9c + 0xb5) = 1;
        }
      }
    }
    uStack_84._0_2_ = 0xea7b;
    uStack_84._2_2_ = 0x18b;
    cVar9 = TAsEFatura_Wolvox_IsExchange(*(undefined4 *)(in_stack_00000004 + -8));
    if (cVar9 == '\0') {
      uStack_84._0_2_ = 0xec12;
      uStack_84._2_2_ = 0x18b;
      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                    L"OTV_TUTARI");
      uStack_84._0_2_ = 0xec17;
      uStack_84._2_2_ = 0x18b;
      (**(code **)(*piVar13 + 0x5c))();
      fVar32 = fVar22;
      if ((float10)0.0 < fVar26) {
        uStack_84._0_2_ = 0xec36;
        uStack_84._2_2_ = 0x18b;
        fVar26 = fVar25;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                      L"KPB_IND_TUTAR");
        uStack_84._0_2_ = 0xec3b;
        uStack_84._2_2_ = 0x18b;
        fVar32 = fVar28;
        fVar28 = fVar30;
        fVar30 = fVar26;
        (**(code **)(*piVar13 + 0x5c))();
        local_74._0_2_ = SUB102(fVar29,0);
        local_74._2_2_ = (undefined2)((unkuint10)fVar29 >> 0x10);
        local_70._0_2_ = (undefined2)((unkuint10)fVar29 >> 0x20);
        local_70._2_2_ = (undefined2)((unkuint10)fVar29 >> 0x30);
        local_6c._0_2_ = (undefined2)((unkuint10)fVar29 >> 0x40);
        local_78._0_2_ = 0x4000;
        local_78._2_2_ = 0;
        local_7c = 0;
        uStack_7a = 0x8000;
        uStack_80 = 0;
        uStack_7e = 0;
        uStack_84._0_2_ = 0xec5e;
        uStack_84._2_2_ = 0x18b;
        fVar29 = fVar23;
        fVar23 = in_ST6;
        in_ST6 = fVar25;
        TAsGenelCmp_SayiYuvarla(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),0);
        *(float10 *)(*(int *)(in_stack_00000004 + -8) + 0x90) =
             *(float10 *)(*(int *)(in_stack_00000004 + -8) + 0x90) + fVar22;
        fVar25 = fVar30;
      }
      uStack_84._0_2_ = 0xec8c;
      uStack_84._2_2_ = 0x18b;
      fVar31 = fVar25;
      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                    L"OIV_TUTARI");
      uStack_84._0_2_ = 0xec91;
      uStack_84._2_2_ = 0x18b;
      (**(code **)(*piVar13 + 0x5c))();
      fVar22 = fVar28;
      if ((float10)0.0 < fVar29) {
        uStack_84._0_2_ = 0xecb4;
        uStack_84._2_2_ = 0x18b;
        fVar26 = fVar31;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                      L"OTVLI_TOPLAM");
        uStack_84._0_2_ = 0xecb9;
        uStack_84._2_2_ = 0x18b;
        fVar22 = fVar25;
        (**(code **)(*piVar13 + 0x5c))();
        fVar25 = fVar26;
        if (fVar32 <= (float10)0.0) {
          uStack_84._0_2_ = 0xed30;
          uStack_84._2_2_ = 0x18b;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"KPB_IND_TUTAR");
          uStack_84._0_2_ = 0xed35;
          uStack_84._2_2_ = 0x18b;
          fVar32 = in_ST6;
          in_ST6 = fVar31;
          (**(code **)(*piVar13 + 0x5c))();
          local_74._0_2_ = SUB102(fVar23,0);
          local_74._2_2_ = (undefined2)((unkuint10)fVar23 >> 0x10);
          local_70._0_2_ = (undefined2)((unkuint10)fVar23 >> 0x20);
          local_70._2_2_ = (undefined2)((unkuint10)fVar23 >> 0x30);
          local_6c._0_2_ = (undefined2)((unkuint10)fVar23 >> 0x40);
          local_78._0_2_ = 0x4000;
          local_78._2_2_ = 0;
          local_7c = 0;
          uStack_7a = 0x8000;
          uStack_80 = 0;
          uStack_7e = 0;
          uStack_84._0_2_ = 0xed58;
          uStack_84._2_2_ = 0x18b;
          fVar23 = fVar30;
          fVar30 = fVar26;
          TAsGenelCmp_SayiYuvarla(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),0);
          *(float10 *)(*(int *)(in_stack_00000004 + -8) + 0xa0) =
               *(float10 *)(*(int *)(in_stack_00000004 + -8) + 0xa0) + fVar28;
          fVar31 = fVar25;
        }
        else {
          uStack_84._0_2_ = 0xecd8;
          uStack_84._2_2_ = 0x18b;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"OTVLI_TOPLAM");
          uStack_84._0_2_ = 0xecdd;
          uStack_84._2_2_ = 0x18b;
          fVar32 = in_ST6;
          in_ST6 = fVar31;
          (**(code **)(*piVar13 + 0x5c))();
          local_74._0_2_ = SUB102(fVar23,0);
          local_74._2_2_ = (undefined2)((unkuint10)fVar23 >> 0x10);
          local_70._0_2_ = (undefined2)((unkuint10)fVar23 >> 0x20);
          local_70._2_2_ = (undefined2)((unkuint10)fVar23 >> 0x30);
          local_6c._0_2_ = (undefined2)((unkuint10)fVar23 >> 0x40);
          local_78._0_2_ = 0x4000;
          local_78._2_2_ = 0;
          local_7c = 0;
          uStack_7a = 0x8000;
          uStack_80 = 0;
          uStack_7e = 0;
          uStack_84._0_2_ = 0xed00;
          uStack_84._2_2_ = 0x18b;
          fVar23 = fVar30;
          fVar30 = fVar26;
          TAsGenelCmp_SayiYuvarla(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),0);
          *(float10 *)(*(int *)(in_stack_00000004 + -8) + 0xa0) =
               *(float10 *)(*(int *)(in_stack_00000004 + -8) + 0xa0) + fVar28;
          fVar31 = fVar25;
        }
      }
    }
    else {
      uStack_84._0_2_ = 0xea96;
      uStack_84._2_2_ = 0x18b;
      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                    L"OTV_TUTARI_DVZ");
      uStack_84._0_2_ = 0xea9b;
      uStack_84._2_2_ = 0x18b;
      (**(code **)(*piVar13 + 0x5c))();
      fVar32 = fVar22;
      fVar27 = fVar25;
      if ((float10)0.0 < fVar26) {
        uStack_84._0_2_ = 0xeaba;
        uStack_84._2_2_ = 0x18b;
        fVar26 = fVar25;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                      L"DVZ_IND_TUTAR");
        uStack_84._0_2_ = 0xeabf;
        uStack_84._2_2_ = 0x18b;
        fVar32 = fVar28;
        fVar28 = fVar30;
        fVar30 = fVar26;
        (**(code **)(*piVar13 + 0x5c))();
        local_74._0_2_ = SUB102(fVar29,0);
        local_74._2_2_ = (undefined2)((unkuint10)fVar29 >> 0x10);
        local_70._0_2_ = (undefined2)((unkuint10)fVar29 >> 0x20);
        local_70._2_2_ = (undefined2)((unkuint10)fVar29 >> 0x30);
        local_6c._0_2_ = (undefined2)((unkuint10)fVar29 >> 0x40);
        local_78._0_2_ = 0x4000;
        local_78._2_2_ = 0;
        local_7c = 0;
        uStack_7a = 0x8000;
        uStack_80 = 0;
        uStack_7e = 0;
        uStack_84._0_2_ = 0xeae2;
        uStack_84._2_2_ = 0x18b;
        fVar29 = fVar23;
        fVar23 = in_ST6;
        in_ST6 = fVar25;
        TAsGenelCmp_SayiYuvarla(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),0);
        *(float10 *)(*(int *)(in_stack_00000004 + -8) + 0x90) =
             *(float10 *)(*(int *)(in_stack_00000004 + -8) + 0x90) + fVar22;
        fVar27 = fVar30;
      }
      uStack_84._0_2_ = 0xeb10;
      uStack_84._2_2_ = 0x18b;
      fVar31 = fVar27;
      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                    L"OIV_TUTARI_DVZ");
      uStack_84._0_2_ = 0xeb15;
      uStack_84._2_2_ = 0x18b;
      (**(code **)(*piVar13 + 0x5c))();
      fVar22 = fVar28;
      fVar25 = fVar27;
      if ((float10)0.0 < fVar29) {
        uStack_84._0_2_ = 0xeb38;
        uStack_84._2_2_ = 0x18b;
        fVar26 = fVar31;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                      L"OTVLI_TOPLAM_DVZ");
        uStack_84._0_2_ = 0xeb3d;
        uStack_84._2_2_ = 0x18b;
        (**(code **)(*piVar13 + 0x5c))();
        fVar25 = fVar26;
        if (fVar32 <= (float10)0.0) {
          uStack_84._0_2_ = 0xebb7;
          uStack_84._2_2_ = 0x18b;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"DVZ_IND_TUTAR");
          uStack_84._0_2_ = 0xebbc;
          uStack_84._2_2_ = 0x18b;
          fVar32 = in_ST6;
          in_ST6 = fVar31;
          (**(code **)(*piVar13 + 0x5c))();
          local_74._0_2_ = SUB102(fVar23,0);
          local_74._2_2_ = (undefined2)((unkuint10)fVar23 >> 0x10);
          local_70._0_2_ = (undefined2)((unkuint10)fVar23 >> 0x20);
          local_70._2_2_ = (undefined2)((unkuint10)fVar23 >> 0x30);
          local_6c._0_2_ = (undefined2)((unkuint10)fVar23 >> 0x40);
          local_78._0_2_ = 0x4000;
          local_78._2_2_ = 0;
          local_7c = 0;
          uStack_7a = 0x8000;
          uStack_80 = 0;
          uStack_7e = 0;
          uStack_84._0_2_ = 0xebdf;
          uStack_84._2_2_ = 0x18b;
          fVar23 = fVar30;
          fVar30 = fVar26;
          TAsGenelCmp_SayiYuvarla(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),0);
          *(float10 *)(*(int *)(in_stack_00000004 + -8) + 0xa0) =
               *(float10 *)(*(int *)(in_stack_00000004 + -8) + 0xa0) + fVar28;
          fVar22 = fVar27;
          fVar31 = fVar25;
        }
        else {
          uStack_84._0_2_ = 0xeb5c;
          uStack_84._2_2_ = 0x18b;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                        L"OTVLI_TOPLAM_DVZ");
          uStack_84._0_2_ = 0xeb61;
          uStack_84._2_2_ = 0x18b;
          fVar32 = in_ST6;
          in_ST6 = fVar31;
          (**(code **)(*piVar13 + 0x5c))();
          local_74._0_2_ = SUB102(fVar23,0);
          local_74._2_2_ = (undefined2)((unkuint10)fVar23 >> 0x10);
          local_70._0_2_ = (undefined2)((unkuint10)fVar23 >> 0x20);
          local_70._2_2_ = (undefined2)((unkuint10)fVar23 >> 0x30);
          local_6c._0_2_ = (undefined2)((unkuint10)fVar23 >> 0x40);
          local_78._0_2_ = 0x4000;
          local_78._2_2_ = 0;
          local_7c = 0;
          uStack_7a = 0x8000;
          uStack_80 = 0;
          uStack_7e = 0;
          uStack_84._0_2_ = 0xeb84;
          uStack_84._2_2_ = 0x18b;
          fVar23 = fVar30;
          fVar30 = fVar26;
          TAsGenelCmp_SayiYuvarla(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),0);
          *(float10 *)(*(int *)(in_stack_00000004 + -8) + 0xa0) =
               *(float10 *)(*(int *)(in_stack_00000004 + -8) + 0xa0) + fVar28;
          fVar22 = fVar27;
          fVar31 = fVar25;
        }
      }
    }
    uStack_84._0_2_ = 0xed86;
    uStack_84._2_2_ = 0x18b;
    fVar26 = fVar31;
    piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                  L"OTV_ORANI");
    uStack_84._0_2_ = 0xed8b;
    uStack_84._2_2_ = 0x18b;
    (**(code **)(*piVar13 + 0x5c))();
    fVar28 = fVar23;
    if ((float10)0.0 < fVar32) {
      if (*(float10 *)(*(int *)(in_stack_00000004 + -8) + 0xb0) == (float10)0.0) {
        uStack_84._0_2_ = 0xedc6;
        uStack_84._2_2_ = 0x18b;
        fVar29 = fVar26;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                      L"OTV_ORANI");
        uStack_84._0_2_ = 0xedcb;
        uStack_84._2_2_ = 0x18b;
        fVar28 = fVar22;
        fVar22 = in_ST6;
        in_ST6 = fVar30;
        fVar30 = fVar25;
        fVar25 = fVar31;
        fVar31 = fVar26;
        (**(code **)(*piVar13 + 0x5c))();
        *(float10 *)(*(int *)(in_stack_00000004 + -8) + 0xb0) = fVar23;
        fVar26 = fVar29;
      }
      else {
        uStack_84._0_2_ = 0xeded;
        uStack_84._2_2_ = 0x18b;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                      L"OTV_ORANI");
        uStack_84._0_2_ = 0xedf2;
        uStack_84._2_2_ = 0x18b;
        fVar28 = fVar22;
        fVar22 = in_ST6;
        in_ST6 = fVar30;
        fVar30 = fVar25;
        fVar25 = fVar31;
        fVar31 = fVar26;
        (**(code **)(*piVar13 + 0x5c))();
        fVar26 = fVar31;
        if (*(float10 *)(*(int *)(in_stack_00000004 + -8) + 0xb0) != fVar23) {
          iVar12 = *(int *)(in_stack_00000004 + -8);
          *(undefined4 *)(iVar12 + 0xb0) = 0;
          *(undefined4 *)(iVar12 + 0xb4) = 0x80000000;
          *(undefined2 *)(iVar12 + 0xb8) = 0xbfff;
        }
      }
    }
    uStack_84._0_2_ = 0xee3a;
    uStack_84._2_2_ = 0x18b;
    fVar29 = fVar26;
    piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                  L"OIV_ORANI");
    uStack_84._0_2_ = 0xee3f;
    uStack_84._2_2_ = 0x18b;
    (**(code **)(*piVar13 + 0x5c))();
    in_ST5 = fVar22;
    if ((float10)0.0 < fVar28) {
      if (*(float10 *)(*(int *)(in_stack_00000004 + -8) + 0xc0) == (float10)0.0) {
        local_54._0_2_ = 0xee7a;
        local_54._2_2_ = 0x18b;
        fVar23 = fVar29;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                      L"OIV_ORANI");
        local_54._0_2_ = 0xee7f;
        local_54._2_2_ = 0x18b;
        in_ST5 = in_ST6;
        in_ST6 = fVar30;
        fVar30 = fVar25;
        fVar25 = fVar31;
        fVar31 = fVar26;
        fVar26 = fVar29;
        (**(code **)(*piVar13 + 0x5c))();
        *(float10 *)(*(int *)(in_stack_00000004 + -8) + 0xc0) = fVar22;
        fVar29 = fVar23;
      }
      else {
        local_54._0_2_ = 0xeea1;
        local_54._2_2_ = 0x18b;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                      L"OIV_ORANI");
        local_54._0_2_ = 0xeea6;
        local_54._2_2_ = 0x18b;
        in_ST5 = in_ST6;
        in_ST6 = fVar30;
        fVar30 = fVar25;
        fVar25 = fVar31;
        fVar31 = fVar26;
        fVar26 = fVar29;
        (**(code **)(*piVar13 + 0x5c))();
        fVar29 = fVar26;
        if (*(float10 *)(*(int *)(in_stack_00000004 + -8) + 0xc0) != fVar22) {
          iVar12 = *(int *)(in_stack_00000004 + -8);
          *(undefined4 *)(iVar12 + 0xc0) = 0;
          *(undefined4 *)(iVar12 + 0xc4) = 0x80000000;
          *(undefined2 *)(iVar12 + 200) = 0xbfff;
        }
      }
    }
    local_54._0_2_ = 0xeee6;
    local_54._2_2_ = 0x18b;
    fVar22 = fVar29;
    cVar9 = TAsEFatura_Wolvox_GetSenaryo(*(undefined4 *)(in_stack_00000004 + -8));
    if (((byte)(cVar9 - 1U) < 2) && (uVar10 = *(char *)(iVar16 + 0x61) == '\x03', (bool)uVar10)) {
      local_54._0_2_ = 0xef0f;
      local_54._2_2_ = 0x18b;
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),L"ISTISNA_KODU"
                           );
      local_54._0_2_ = 0xef1a;
      local_54._2_2_ = 0x18b;
      TMyField_GetAsString(uVar11,auStack_5e8 + 3);
      local_54._0_2_ = 0xef2a;
      local_54._2_2_ = 0x18b;
      System__UStrEqual(auStack_5e8[3],&DAT_018c6178);
      if ((bool)uVar10) {
        local_54._0_2_ = 0;
        local_54._2_2_ = 0;
        local_58._0_2_ = 0;
        local_58._2_2_ = 0;
        local_5c._0_2_ = 0xef47;
        local_5c._2_2_ = 0x18b;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                      L"BLSTKODU");
        local_5c._0_2_ = 0xef4c;
        local_5c._2_2_ = 0x18b;
        uVar11 = (**(code **)(*piVar13 + 0x68))();
        local_5c._0_2_ = (undefined2)extraout_EDX_07;
        local_5c._2_2_ = (short)((uint)extraout_EDX_07 >> 0x10);
        local_60._0_2_ = (undefined2)uVar11;
        local_60._2_2_ = (undefined2)((uint)uVar11 >> 0x10);
        local_64._0_2_ = 0xef59;
        local_64._2_2_ = 0x18b;
        Variants__VarFromInt64(&local_5ec);
        local_240 = local_5ec;
        *(undefined4 *)(local_23c + (uint)bVar21 * -8) = auStack_5e8[(uint)bVar21 * -2];
        (&local_238)[(uint)bVar21 * -2 + (uint)bVar21 * -2] =
             auStack_5e8[(uint)bVar21 * -2 + (uint)bVar21 * -2 + 1];
        (&local_238 + (uint)bVar21 * -2 + (uint)bVar21 * -2)[(uint)bVar21 * -2 + 1] =
             (auStack_5e8 + (uint)bVar21 * -2 + (uint)bVar21 * -2 + 1)[(uint)bVar21 * -2 + 1];
        local_5c._0_2_ = 0xef89;
        local_5c._2_2_ = 0x18b;
        TAsGenelCmp_DataSetAcIntA(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),
                     *(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xd8),&local_240);
        local_5c._0_2_ = 0xef9f;
        local_5c._2_2_ = 0x18b;
        piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xd8),
                                      L"GTIP_NO");
        local_5c._0_2_ = 0xefaa;
        local_5c._2_2_ = 0x18b;
        (**(code **)(*piVar13 + 0x74))(piVar13,&local_5f0);
        local_54._0_2_ = 0xefc0;
        local_54._2_2_ = 0x18b;
        System__UStrAsg((int)local_9c + 200,local_5f0);
        local_54._0_2_ = 0xefd3;
        local_54._2_2_ = 0x18b;
        uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                              L"EFATURA_SATIR_KODU");
        local_54._0_2_ = 0xefde;
        local_54._2_2_ = 0x18b;
        TMyField_GetAsString(uVar11,&local_5f4);
        local_54._0_2_ = 0xeff4;
        local_54._2_2_ = 0x18b;
        System__UStrAsg((int)local_9c + 0xe4,local_5f4);
        local_54._0_2_ = 0xf007;
        local_54._2_2_ = 0x18b;
        iVar12 = TDataSet_FindField(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                              L"EFATURA_SATIR_KODU_SATICI");
        *(bool *)((int)local_9c + 0xec) = iVar12 != 0;
        if (*(char *)((int)local_9c + 0xec) != '\0') {
          local_54._0_2_ = 0xf03a;
          local_54._2_2_ = 0x18b;
          uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                L"EFATURA_SATIR_KODU_SATICI");
          local_54._0_2_ = 0xf045;
          local_54._2_2_ = 0x18b;
          TMyField_GetAsString(uVar11,&local_5f8);
          local_54._0_2_ = 0xf05b;
          local_54._2_2_ = 0x18b;
          System__UStrAsg((int)local_9c + 0xe8,local_5f8);
        }
      }
    }
    if ((*(char *)(iVar16 + 0x88) == '\x02') && (*(char *)(iVar16 + 0x61) == '\b')) {
      local_54._0_2_ = 0xf08b;
      local_54._2_2_ = 0x18b;
      iVar12 = TDataSet_FindField(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                            L"EFATURA_TEKNOLOJIK_CIHAZTURU");
      if (iVar12 != 0) {
        local_54._0_2_ = 0xf0a6;
        local_54._2_2_ = 0x18b;
        uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                              L"EFATURA_TEKNOLOJIK_CIHAZTURU");
        local_54._0_2_ = 0xf0b1;
        local_54._2_2_ = 0x18b;
        TMyField_GetAsString(uVar11,&local_5fc);
        local_54._0_2_ = 0xf0c7;
        local_54._2_2_ = 0x18b;
        System__UStrAsg((int)local_9c + 0xf0,local_5fc);
        uVar10 = 1;
        local_54._0_2_ = 0xf0d9;
        local_54._2_2_ = 0x18b;
        System__UStrAsg((int)local_9c + 0xf4);
        local_54._0_2_ = 0xf0ef;
        local_54._2_2_ = 0x18b;
        System__UStrEqual(*(undefined4 *)((int)local_9c + 0xf0),L"TELEFON");
        if ((bool)uVar10) {
          local_54._0_2_ = 0xf10b;
          local_54._2_2_ = 0x18b;
          piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                                        L"EARS_TEKNOLOJIK_SERI");
          local_54._0_2_ = 0xf110;
          local_54._2_2_ = 0x18b;
          iVar16 = (**(code **)(*piVar13 + 100))();
          if (iVar16 == 0) {
            uVar11 = *(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x7c);
            local_7c = (undefined2)uVar11;
            uStack_7a = (undefined2)((uint)uVar11 >> 0x10);
          }
          else {
            uVar11 = *(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x78);
            local_7c = (undefined2)uVar11;
            uStack_7a = (undefined2)((uint)uVar11 >> 0x10);
          }
          if (*(char *)(*(int *)(in_stack_00000004 + -8) + 0x84) == '\0') {
            local_54._0_2_ = 0xf14a;
            local_54._2_2_ = 0x18b;
            (**(code **)(*(int *)CONCAT22(uStack_7a,local_7c) + 0x1c0))
                      ((int *)CONCAT22(uStack_7a,local_7c),0);
            local_54 = (wchar_t **)&local_600;
            local_58._0_2_ = 0xf164;
            local_58._2_2_ = 0x18b;
            piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                          L"BLKODU");
            local_58._0_2_ = 0xf169;
            local_58._2_2_ = 0x18b;
            uVar11 = (**(code **)(*piVar13 + 0x68))();
            local_2a0 = (double)CONCAT44(extraout_EDX_08,uVar11);
            local_198._0_5_ = CONCAT14(0x10,&local_2a0);
            local_58._0_2_ = 0xf19a;
            local_58._2_2_ = 0x18b;
            SysUtils_Format(L"BLFHKODU=%d",&local_198,0);
            local_54._0_2_ = 0xf1ab;
            local_54._2_2_ = 0x18b;
            (**(code **)(*(int *)CONCAT22(uStack_7a,local_7c) + 0x1c8))
                      ((int *)CONCAT22(uStack_7a,local_7c),local_600);
            local_54._0_2_ = 0xf1b8;
            local_54._2_2_ = 0x18b;
            (**(code **)(*(int *)CONCAT22(uStack_7a,local_7c) + 0x1c0))
                      ((int *)CONCAT22(uStack_7a,local_7c),1);
          }
          local_54._0_2_ = 0xf1c0;
          local_54._2_2_ = 0x18b;
          TDataSet_DisableControls(CONCAT22(uStack_7a,local_7c));
          local_58._0_2_ = 0xf2d9;
          local_58._2_2_ = 0x18b;
          local_5c._0_2_ = (undefined2)*in_FS_OFFSET;
          local_5c._2_2_ = (short)((uint)*in_FS_OFFSET >> 0x10);
          *in_FS_OFFSET = &local_5c;
          local_60._0_2_ = 0xf1d6;
          local_60._2_2_ = 0x18b;
          local_54 = (wchar_t **)&stack0xfffffffc;
          TDataSet_First(CONCAT22(uStack_7a,local_7c));
          puVar2 = (undefined1 *)local_54;
          while (*(char *)(CONCAT22(uStack_7a,local_7c) + 0xa5) == '\0') {
            local_60._0_2_ = 0xf1f1;
            local_60._2_2_ = 0x18b;
            local_54 = (wchar_t **)puVar2;
            piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                                          L"EARS_TEKNOLOJIK_SERI");
            local_60._0_2_ = 0xf1f6;
            local_60._2_2_ = 0x18b;
            iVar16 = (**(code **)(*piVar13 + 100))();
            if (iVar16 == 0) {
              local_60._0_2_ = 0xf207;
              local_60._2_2_ = 0x18b;
              piVar13 = (int *)TDataSet_FieldByName(CONCAT22(uStack_7a,local_7c),L"IMEI");
              local_60._0_2_ = 0xf212;
              local_60._2_2_ = 0x18b;
              (**(code **)(*piVar13 + 0x74))(piVar13,auStack_614 + 4);
              local_60._0_2_ = 0xf220;
              local_60._2_2_ = 0x18b;
              SysUtils_Trim(local_604,&stack0xffffffec);
            }
            else {
              local_60._0_2_ = 61999;
              local_60._2_2_ = 0x18b;
              piVar13 = (int *)TDataSet_FieldByName(CONCAT22(uStack_7a,local_7c),L"SERINO");
              local_60._0_2_ = 0xf23a;
              local_60._2_2_ = 0x18b;
              (**(code **)(*piVar13 + 0x74))(piVar13,auStack_614 + 3);
              local_60._0_2_ = 0xf248;
              local_60._2_2_ = 0x18b;
              SysUtils_Trim(auStack_614[3],&stack0xffffffec);
            }
            if (unaff_ESI != 0) {
              local_60._0_2_ = 0xf25e;
              local_60._2_2_ = 0x18b;
              System__UStrCat3(&stack0xffffffec,L"(IMEI)",unaff_ESI);
              if (*(int *)((int)local_9c + 0xf4) == 0) {
                local_60._0_2_ = 0xf280;
                local_60._2_2_ = 0x18b;
                System__UStrAsg((int)local_9c + 0xf4,unaff_ESI);
              }
              else {
                local_60._0_2_ = (undefined2)*(undefined4 *)((int)local_9c + 0xf4);
                local_60._2_2_ = (undefined2)((uint)*(undefined4 *)((int)local_9c + 0xf4) >> 0x10);
                local_64._0_2_ = 0x62f4;
                local_64._2_2_ = 0x18c;
                local_6c._0_2_ = 0xf2ab;
                local_6c._2_2_ = 0x18b;
                local_5c._0_2_ = uVar4;
                local_5c._2_2_ = uVar6;
                System__UStrCatN((int)local_9c + 0xf4,3);
              }
            }
            local_60._0_2_ = 0xf2b3;
            local_60._2_2_ = 0x18b;
            TDataSet_Next(CONCAT22(uStack_7a,local_7c));
            puVar2 = (undefined1 *)local_54;
          }
          *in_FS_OFFSET = CONCAT22(local_5c._2_2_,(undefined2)local_5c);
          local_54._0_2_ = 0xf2e0;
          local_54._2_2_ = 0x18b;
          local_58._0_2_ = 0xf2d8;
          local_58._2_2_ = 0x18b;
          TDataSet_EnableControls(CONCAT22(uStack_7a,local_7c),CONCAT22(local_5c._2_2_,(undefined2)local_5c),
                       puVar2);
          return;
        }
      }
    }
    if (*(char *)(iVar16 + 0x60) == '\x05') {
      local_54._0_2_ = 0xf303;
      local_54._2_2_ = 0x18b;
      iVar12 = TDataSet_FindField(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                            L"EFAT_TIBBICIHAZ_SERI");
      if (iVar12 != 0) {
        local_54._0_2_ = 0xf31d;
        local_54._2_2_ = 0x18b;
        System__UStrAsg((int)local_9c + 0xf8,0);
        local_54._0_2_ = 0xf32f;
        local_54._2_2_ = 0x18b;
        System__UStrAsg((int)local_9c + 0xfc,0);
        local_54._0_2_ = 0xf342;
        local_54._2_2_ = 0x18b;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                      L"BLSTKODU");
        local_54._0_2_ = 0xf347;
        local_54._2_2_ = 0x18b;
        iVar12 = (**(code **)(*piVar13 + 0x68))();
        if (extraout_EDX_09 == 0) {
          if (iVar12 != 0) {
LAB_018bf35d:
            local_54._0_2_ = 0;
            local_54._2_2_ = 0;
            local_58._0_2_ = 0;
            local_58._2_2_ = 0;
            local_5c._0_2_ = 0xf374;
            local_5c._2_2_ = 0x18b;
            piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                                          L"BLSTKODU");
            local_5c._0_2_ = 0xf379;
            local_5c._2_2_ = 0x18b;
            uVar11 = (**(code **)(*piVar13 + 0x68))();
            local_5c._0_2_ = (undefined2)extraout_EDX_10;
            local_5c._2_2_ = (short)((uint)extraout_EDX_10 >> 0x10);
            local_60._0_2_ = (undefined2)uVar11;
            local_60._2_2_ = (undefined2)((uint)uVar11 >> 0x10);
            local_64._0_2_ = 0xf386;
            local_64._2_2_ = 0x18b;
            Variants__VarFromInt64(&local_618);
            local_240 = local_618;
            *(undefined4 *)(local_23c + (uint)bVar21 * -8) = auStack_614[(uint)bVar21 * -2];
            (&local_238)[(uint)bVar21 * -2 + (uint)bVar21 * -2] =
                 auStack_614[(uint)bVar21 * -2 + (uint)bVar21 * -2 + 1];
            (&local_238 + (uint)bVar21 * -2 + (uint)bVar21 * -2)[(uint)bVar21 * -2 + 1] =
                 (auStack_614 + (uint)bVar21 * -2 + (uint)bVar21 * -2 + 1)[(uint)bVar21 * -2 + 1];
            local_5c._0_2_ = 0xf3b6;
            local_5c._2_2_ = 0x18b;
            TAsGenelCmp_DataSetAcIntA(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),
                         *(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xd8),&local_240);
            local_5c._0_2_ = 0xf3ca;
            local_5c._2_2_ = 0x18b;
            iVar12 = (**(code **)(**(int **)(*(int *)(in_stack_00000004 + -8) + 0xd8) + 0x17c))();
            if (0 < iVar12) {
              local_54._0_2_ = 0xf3e8;
              local_54._2_2_ = 0x18b;
              iVar12 = TDataSet_FindField(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xd8),
                                    L"GTIN_NO");
              if (iVar12 != 0) {
                local_54._0_2_ = 0xf406;
                local_54._2_2_ = 0x18b;
                piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)
                                               (*(int *)(in_stack_00000004 + -8) + 0xd8),L"GTIN_NO")
                ;
                local_54._0_2_ = 0xf411;
                local_54._2_2_ = 0x18b;
                (**(code **)(*piVar13 + 0x74))(piVar13,&local_620);
                local_54._0_2_ = 0xf422;
                local_54._2_2_ = 0x18b;
                SysUtils_Trim(local_620,&local_61c);
                local_54._0_2_ = 0xf438;
                local_54._2_2_ = 0x18b;
                System__UStrAsg((int)local_9c + 0xf8,local_61c);
                local_54._0_2_ = 0xf44e;
                local_54._2_2_ = 0x18b;
                piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)
                                               (*(int *)(in_stack_00000004 + -8) + 0xd8),
                                              L"TIBBI_CIHAZ_TURU");
                local_54._0_2_ = 0xf459;
                local_54._2_2_ = 0x18b;
                (**(code **)(*piVar13 + 0x74))(piVar13,&local_628);
                local_54._0_2_ = 0xf46a;
                local_54._2_2_ = 0x18b;
                SysUtils_Trim(local_628,&local_624);
                local_54._0_2_ = 0xf480;
                local_54._2_2_ = 0x18b;
                System__UStrAsg((int)local_9c + 0xfc,local_624);
              }
            }
          }
        }
        else if (0 < extraout_EDX_09) goto LAB_018bf35d;
        if (*(int *)((int)local_9c + 0xf8) != 0) {
          local_50._0_2_ = 1;
          local_50._2_2_ = 0;
          local_198 = 3.3118213024776927e-301;
          local_58._0_2_ = 0xf4cb;
          local_58._2_2_ = 0x18b;
          cVar9 = TAsGenelCmp_AsIn(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),
                               *(undefined4 *)((int)local_9c + 0xfc),&local_198);
          if (cVar9 != '\0') {
            local_58._0_2_ = 0xf4e9;
            local_58._2_2_ = 0x18b;
            piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                                          L"EFAT_TIBBICIHAZ_SERI");
            local_58._0_2_ = 0xf4ee;
            local_58._2_2_ = 0x18b;
            iVar16 = (**(code **)(*piVar13 + 100))();
            if (iVar16 == 0) {
              if (*(char *)(*(int *)(in_stack_00000004 + -8) + 0x84) == '\0') {
                piVar13 = *(int **)(*(int *)(in_stack_00000004 + -8) + 0x80);
                local_58._0_2_ = 0xf51f;
                local_58._2_2_ = 0x18b;
                (**(code **)(*piVar13 + 0x1c0))(piVar13,0);
                local_58 = &local_62c;
                local_5c._0_2_ = 0xf539;
                local_5c._2_2_ = 0x18b;
                piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)
                                               (*(int *)(in_stack_00000004 + -8) + 0x5c),L"BLKODU");
                local_5c._0_2_ = 0xf53e;
                local_5c._2_2_ = 0x18b;
                uVar11 = (**(code **)(*piVar13 + 0x68))();
                local_2a0 = (double)CONCAT44(extraout_EDX_11,uVar11);
                local_198._0_5_ = CONCAT14(0x10,&local_2a0);
                local_5c._0_2_ = 0xf56f;
                local_5c._2_2_ = 0x18b;
                SysUtils_Format(L"BLFHKODU=%d",&local_198,0);
                piVar13 = *(int **)(*(int *)(in_stack_00000004 + -8) + 0x80);
                local_58._0_2_ = 0xf589;
                local_58._2_2_ = 0x18b;
                (**(code **)(*piVar13 + 0x1c8))(piVar13,local_62c);
                piVar13 = *(int **)(*(int *)(in_stack_00000004 + -8) + 0x80);
                local_58._0_2_ = 0xf59f;
                local_58._2_2_ = 0x18b;
                (**(code **)(*piVar13 + 0x1c0))(piVar13,1);
              }
              local_58._0_2_ = 0xf5b0;
              local_58._2_2_ = 0x18b;
              TDataSet_DisableControls(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x80));
              local_5c._0_2_ = 0xf87d;
              local_5c._2_2_ = 0x18b;
              local_60._0_2_ = (undefined2)*in_FS_OFFSET;
              local_60._2_2_ = (undefined2)((uint)*in_FS_OFFSET >> 0x10);
              *in_FS_OFFSET = &local_60;
              local_64._0_2_ = 0xf5cf;
              local_64._2_2_ = 0x18b;
              local_58 = (undefined4 *)&stack0xfffffffc;
              TDataSet_First(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x80));
              puVar2 = (undefined1 *)local_58;
              while (*(char *)(*(int *)(*(int *)(in_stack_00000004 + -8) + 0x80) + 0xa5) == '\0') {
                local_68 = (wchar_t *)0x1;
                uVar10 = false;
                local_f8 = 1;
                fVar23 = in_ST6;
                fVar28 = fVar30;
                fVar32 = fVar25;
                fVar27 = fVar31;
                fVar24 = fVar26;
                fVar33 = fVar29;
                local_58 = (undefined4 *)puVar2;
                do {
                  local_64._0_2_ = 0xf5f8;
                  local_64._2_2_ = 0x18b;
                  iVar16 = TTibbiCihaz_Create(&DAT_01304330,1);
                  local_64._0_2_ = 0xf610;
                  local_64._2_2_ = 0x18b;
                  System__UStrEqual(*(undefined4 *)((int)local_9c + 0xfc),L"ILAC");
                  if ((bool)uVar10) {
                    local_64._0_2_ = 0xf62c;
                    local_64._2_2_ = 0x18b;
                    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x80),
                                          L"PARTI_NO");
                    local_64._0_2_ = 0xf637;
                    local_64._2_2_ = 0x18b;
                    TMyField_GetAsString(uVar11,&local_634);
                    local_64._0_2_ = 0xf648;
                    local_64._2_2_ = 0x18b;
                    SysUtils_Trim(local_634,&local_630);
                    local_64._0_2_ = 0xf656;
                    local_64._2_2_ = 0x18b;
                    System__UStrAsg(iVar16 + 4,local_630);
                    local_64._0_2_ = 0xf66c;
                    local_64._2_2_ = 0x18b;
                    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x80),
                                          L"SERI_NO");
                    local_64._0_2_ = 0xf677;
                    local_64._2_2_ = 0x18b;
                    TMyField_GetAsString(uVar11,&local_63c);
                    local_64._0_2_ = 0xf688;
                    local_64._2_2_ = 0x18b;
                    SysUtils_Trim(local_63c,&local_638);
                    local_64._0_2_ = 0xf696;
                    local_64._2_2_ = 0x18b;
                    System__UStrAsg(iVar16 + 8,local_638);
                    local_64._0_2_ = 0xf6ac;
                    local_64._2_2_ = 0x18b;
                    piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)
                                                   (*(int *)(in_stack_00000004 + -8) + 0x80),
                                                  L"SKTARIHI");
                    local_64._0_2_ = 0xf6b1;
                    local_64._2_2_ = 0x18b;
                    (**(code **)(*piVar13 + 0x54))();
                    bVar20 = (float10)0.0 < in_ST5;
                    in_ST5 = fVar23;
                    in_ST6 = fVar28;
                    fVar30 = fVar32;
                    fVar25 = fVar27;
                    fVar31 = fVar24;
                    fVar26 = fVar33;
                    fVar29 = fVar22;
                    if (bVar20) {
                      local_64._0_2_ = 0xf6d7;
                      local_64._2_2_ = 0x18b;
                      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)
                                                     (*(int *)(in_stack_00000004 + -8) + 0x80),
                                                    L"SKTARIHI");
                      local_64._0_2_ = 0xf6dc;
                      local_64._2_2_ = 0x18b;
                      (**(code **)(*piVar13 + 0x54))();
                      local_15c = (double)fVar23;
                      local_64._0_2_ = (undefined2)((ulonglong)local_15c >> 0x20);
                      local_64._2_2_ = (undefined2)((ulonglong)local_15c >> 0x30);
                      local_68 = local_15c._0_4_;
                      local_6c._0_2_ = 0xf6fc;
                      local_6c._2_2_ = 0x18b;
                      fVar23 = fVar29;
                      SysUtils_DateTimeToString(&local_50,L"yymmdd");
                      local_64._0_2_ = 0xf707;
                      local_64._2_2_ = 0x18b;
                      System__UStrAsg(iVar16 + 0xc,CONCAT22(local_50._2_2_,(short)local_50));
                      in_ST5 = fVar28;
                      in_ST6 = fVar32;
                      fVar30 = fVar27;
                      fVar25 = fVar24;
                      fVar31 = fVar33;
                      fVar26 = fVar22;
                      fVar22 = fVar23;
                    }
                  }
                  else {
                    local_64._0_2_ = 0xf722;
                    local_64._2_2_ = 0x18b;
                    System__UStrEqual(*(undefined4 *)((int)local_9c + 0xfc),L"TIBBICIHAZ");
                    in_ST6 = fVar23;
                    fVar30 = fVar28;
                    fVar25 = fVar32;
                    fVar31 = fVar27;
                    fVar26 = fVar24;
                    fVar29 = fVar33;
                    if ((bool)uVar10) {
                      local_64._0_2_ = 0xf73e;
                      local_64._2_2_ = 0x18b;
                      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x80)
                                            ,L"PARTI_NO");
                      local_64._0_2_ = 0xf749;
                      local_64._2_2_ = 0x18b;
                      TMyField_GetAsString(uVar11,&local_644);
                      local_64._0_2_ = 0xf75a;
                      local_64._2_2_ = 0x18b;
                      SysUtils_Trim(local_644,&local_640);
                      local_64._0_2_ = 0xf768;
                      local_64._2_2_ = 0x18b;
                      System__UStrAsg(iVar16 + 0x10,local_640);
                      local_64._0_2_ = 0xf77e;
                      local_64._2_2_ = 0x18b;
                      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x80)
                                            ,L"SERI_NO");
                      local_64._0_2_ = 0xf789;
                      local_64._2_2_ = 0x18b;
                      TMyField_GetAsString(uVar11,&local_64c);
                      local_64._0_2_ = 0xf79a;
                      local_64._2_2_ = 0x18b;
                      SysUtils_Trim(local_64c,&local_648);
                      local_64._0_2_ = 0xf7a8;
                      local_64._2_2_ = 0x18b;
                      System__UStrAsg(iVar16 + 0x14,local_648);
                      local_64._0_2_ = 0xf7be;
                      local_64._2_2_ = 0x18b;
                      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)
                                                     (*(int *)(in_stack_00000004 + -8) + 0x80),
                                                    L"SKTARIHI");
                      local_64._0_2_ = 0xf7c3;
                      local_64._2_2_ = 0x18b;
                      in_ST6 = fVar28;
                      fVar30 = fVar32;
                      fVar25 = fVar27;
                      fVar31 = fVar24;
                      fVar26 = fVar33;
                      fVar29 = fVar22;
                      (**(code **)(*piVar13 + 0x54))();
                      bVar20 = (float10)0.0 < in_ST5;
                      in_ST5 = fVar23;
                      fVar22 = fVar29;
                      if (bVar20) {
                        local_64._0_2_ = 0xf7e5;
                        local_64._2_2_ = 0x18b;
                        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)
                                                       (*(int *)(in_stack_00000004 + -8) + 0x80),
                                                      L"SKTARIHI");
                        local_64._0_2_ = 0xf7ea;
                        local_64._2_2_ = 0x18b;
                        in_ST5 = in_ST6;
                        in_ST6 = fVar30;
                        fVar30 = fVar25;
                        fVar25 = fVar31;
                        fVar31 = fVar26;
                        fVar26 = fVar29;
                        fVar29 = fVar22;
                        (**(code **)(*piVar13 + 0x54))();
                        local_164 = (double)fVar23;
                        local_64._0_2_ = (undefined2)((ulonglong)local_164 >> 0x20);
                        local_64._2_2_ = (undefined2)((ulonglong)local_164 >> 0x30);
                        local_68 = local_164._0_4_;
                        local_6c._0_2_ = 0xf80a;
                        local_6c._2_2_ = 0x18b;
                        fVar22 = fVar29;
                        SysUtils_DateTimeToString(&local_54,L"yymmdd");
                        local_64._0_2_ = 0xf815;
                        local_64._2_2_ = 0x18b;
                        System__UStrAsg(iVar16 + 0x18,CONCAT22(local_54._2_2_,(undefined2)local_54));
                      }
                    }
                  }
                  local_64._0_2_ = 0xf828;
                  local_64._2_2_ = 0x18b;
                  TTibbiCihaz__Add(*(undefined4 *)((int)local_9c + 0x100),iVar16);
                  local_f8 = local_f8 + -1;
                  uVar10 = local_f8 == 0;
                  fVar23 = in_ST6;
                  fVar28 = fVar30;
                  fVar32 = fVar25;
                  fVar27 = fVar31;
                  fVar24 = fVar26;
                  fVar33 = fVar29;
                } while (!(bool)uVar10);
                local_64._0_2_ = 0xf845;
                local_64._2_2_ = 0x18b;
                TDataSet_Next(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x80));
                puVar2 = (undefined1 *)local_58;
              }
              *in_FS_OFFSET = CONCAT22(local_60._2_2_,(undefined2)local_60);
              local_58._0_2_ = 0x3aa;
              local_58._2_2_ = 0x18c;
              local_5c._0_2_ = 0xf87c;
              local_5c._2_2_ = 0x18b;
              TDataSet_EnableControls(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x80),
                           CONCAT22(local_60._2_2_,(undefined2)local_60),puVar2);
              return;
            }
            if (*(char *)(*(int *)(in_stack_00000004 + -8) + 0x84) == '\0') {
              piVar13 = *(int **)(*(int *)(in_stack_00000004 + -8) + 0x78);
              local_58._0_2_ = 0xf8aa;
              local_58._2_2_ = 0x18b;
              (**(code **)(*piVar13 + 0x1c0))(piVar13,0);
              local_58 = &local_650;
              local_5c._0_2_ = 0xf8c4;
              local_5c._2_2_ = 0x18b;
              piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c)
                                            ,L"BLKODU");
              local_5c._0_2_ = 0xf8c9;
              local_5c._2_2_ = 0x18b;
              uVar11 = (**(code **)(*piVar13 + 0x68))();
              local_2a0 = (double)CONCAT44(extraout_EDX_12,uVar11);
              local_198._0_5_ = CONCAT14(0x10,&local_2a0);
              local_5c._0_2_ = 0xf8fa;
              local_5c._2_2_ = 0x18b;
              SysUtils_Format(L"BLFHKODU=%d",&local_198,0);
              piVar13 = *(int **)(*(int *)(in_stack_00000004 + -8) + 0x78);
              local_58._0_2_ = 0xf911;
              local_58._2_2_ = 0x18b;
              (**(code **)(*piVar13 + 0x1c8))(piVar13,local_650);
              piVar13 = *(int **)(*(int *)(in_stack_00000004 + -8) + 0x78);
              local_58._0_2_ = 0xf924;
              local_58._2_2_ = 0x18b;
              (**(code **)(*piVar13 + 0x1c0))(piVar13,1);
            }
            local_58._0_2_ = 0;
            local_58._2_2_ = 0;
            local_5c._0_2_ = 0;
            local_5c._2_2_ = 0;
            local_60._0_2_ = 0xf939;
            local_60._2_2_ = 0x18b;
            uVar11 = TADRdbmsDataSet_GetConnection(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc));
            local_60._0_2_ = 0xf94e;
            local_60._2_2_ = 0x18b;
            piVar13 = (int *)TAsGenelCmp_QueryCreate(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),
                                          uVar11,
                                          L"SELECT * FROM EFATURA_OPSALAN WHERE MODUL_KODU=\'TIBBICIHAZ\'"
                                         );
            local_78._0_2_ = SUB42(piVar13,0);
            local_78._2_2_ = (undefined2)((uint)piVar13 >> 0x10);
            local_64._0_2_ = 0x3a3;
            local_64._2_2_ = 0x18c;
            local_68 = (wchar_t *)*in_FS_OFFSET;
            *in_FS_OFFSET = &local_68;
            local_6c._0_2_ = 0xf96a;
            local_6c._2_2_ = 0x18b;
            local_60 = (undefined1 **)&stack0xfffffffc;
            iVar16 = (**(code **)(*piVar13 + 0x17c))();
            bVar20 = 0 < iVar16;
            bVar19 = !bVar20;
            uStack_98._3_1_ = bVar20;
            if (!bVar19) {
              local_6c._0_2_ = 0xf996;
              local_6c._2_2_ = 0x18b;
              System__UStrEqual(*(undefined4 *)((int)local_9c + 0xfc),L"ILAC");
              if (bVar19) {
                if (uStack_98._3_1_ == '\0') {
LAB_018bfa4e:
                  cVar9 = '\0';
                }
                else {
                  local_6c._0_2_ = 0;
                  local_6c._2_2_ = 0;
                  local_70._0_2_ = 0xf9c1;
                  local_70._2_2_ = 0x18b;
                  Variants__VarFromUStr(local_660,L"ILAC_PARTI_NO");
                  local_70._0_2_ = 0xf9d7;
                  local_70._2_2_ = 0x18b;
                  cVar9 = (**(code **)(*(int *)CONCAT22(local_78._2_2_,(undefined2)local_78) + 0x298
                                      ))((int *)CONCAT22(local_78._2_2_,(undefined2)local_78),
                                         L"ALAN_ADI_XML",local_660);
                  if (cVar9 == '\0') goto LAB_018bfa4e;
                  local_6c._0_2_ = 0xf9e8;
                  local_6c._2_2_ = 0x18b;
                  piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_78._2_2_,(undefined2)local_78),
                                                L"ALAN_ADI");
                  local_6c._0_2_ = 0xf9f3;
                  local_6c._2_2_ = 0x18b;
                  (**(code **)(*piVar13 + 0x74))(piVar13,&local_668);
                  local_6c._0_2_ = 0xfa04;
                  local_6c._2_2_ = 0x18b;
                  SysUtils_Trim(local_668,&local_664);
                  if (local_664 == 0) goto LAB_018bfa4e;
                  local_6c._0_2_ = 0xfa1a;
                  local_6c._2_2_ = 0x18b;
                  piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_78._2_2_,(undefined2)local_78),
                                                L"ALAN_ADI");
                  local_6c._0_2_ = 0xfa25;
                  local_6c._2_2_ = 0x18b;
                  (**(code **)(*piVar13 + 0x74))(piVar13,&local_670);
                  local_6c._0_2_ = 0xfa36;
                  local_6c._2_2_ = 0x18b;
                  SysUtils_Trim(local_670,&local_66c);
                  local_6c._0_2_ = 0xfa4a;
                  local_6c._2_2_ = 0x18b;
                  iVar16 = TDataSet_FindField(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x78),
                                        local_66c);
                  if (iVar16 == 0) goto LAB_018bfa4e;
                  cVar9 = '\x01';
                }
                uStack_98 = (undefined *)CONCAT13(cVar9,(undefined3)uStack_98);
                if (cVar9 == '\0') {
LAB_018bfb0c:
                  cVar9 = '\0';
                }
                else {
                  local_6c._0_2_ = 0;
                  local_6c._2_2_ = 0;
                  local_70._0_2_ = 0xfa7f;
                  local_70._2_2_ = 0x18b;
                  Variants__VarFromUStr(local_680,L"ILAC_SERI_NO");
                  local_70._0_2_ = 0xfa95;
                  local_70._2_2_ = 0x18b;
                  cVar9 = (**(code **)(*(int *)CONCAT22(local_78._2_2_,(undefined2)local_78) + 0x298
                                      ))((int *)CONCAT22(local_78._2_2_,(undefined2)local_78),
                                         L"ALAN_ADI_XML",local_680);
                  if (cVar9 == '\0') goto LAB_018bfb0c;
                  local_6c._0_2_ = 0xfaa6;
                  local_6c._2_2_ = 0x18b;
                  piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_78._2_2_,(undefined2)local_78),
                                                L"ALAN_ADI");
                  local_6c._0_2_ = 0xfab1;
                  local_6c._2_2_ = 0x18b;
                  (**(code **)(*piVar13 + 0x74))(piVar13,&local_688);
                  local_6c._0_2_ = 0xfac2;
                  local_6c._2_2_ = 0x18b;
                  SysUtils_Trim(local_688,&local_684);
                  if (local_684 == 0) goto LAB_018bfb0c;
                  local_6c._0_2_ = 0xfad8;
                  local_6c._2_2_ = 0x18b;
                  piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_78._2_2_,(undefined2)local_78),
                                                L"ALAN_ADI");
                  local_6c._0_2_ = 0xfae3;
                  local_6c._2_2_ = 0x18b;
                  (**(code **)(*piVar13 + 0x74))(piVar13,&local_690);
                  local_6c._0_2_ = 0xfaf4;
                  local_6c._2_2_ = 0x18b;
                  SysUtils_Trim(local_690,&local_68c);
                  local_6c._0_2_ = 0xfb08;
                  local_6c._2_2_ = 0x18b;
                  iVar16 = TDataSet_FindField(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x78),
                                        local_68c);
                  if (iVar16 == 0) goto LAB_018bfb0c;
                  cVar9 = '\x01';
                }
                uStack_98 = (undefined *)CONCAT13(cVar9,(undefined3)uStack_98);
                if (cVar9 == '\0') {
LAB_018bfbca:
                  cVar9 = '\0';
                }
                else {
                  local_6c._0_2_ = 0;
                  local_6c._2_2_ = 0;
                  local_70._0_2_ = 0xfb3d;
                  local_70._2_2_ = 0x18b;
                  Variants__VarFromUStr(local_6a0,L"ILAC_SKTARIHI");
                  local_70._0_2_ = 0xfb53;
                  local_70._2_2_ = 0x18b;
                  cVar9 = (**(code **)(*(int *)CONCAT22(local_78._2_2_,(undefined2)local_78) + 0x298
                                      ))((int *)CONCAT22(local_78._2_2_,(undefined2)local_78),
                                         L"ALAN_ADI_XML",local_6a0);
                  if (cVar9 == '\0') goto LAB_018bfbca;
                  local_6c._0_2_ = 0xfb64;
                  local_6c._2_2_ = 0x18b;
                  piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_78._2_2_,(undefined2)local_78),
                                                L"ALAN_ADI");
                  local_6c._0_2_ = 0xfb6f;
                  local_6c._2_2_ = 0x18b;
                  (**(code **)(*piVar13 + 0x74))(piVar13,&local_6a8);
                  local_6c._0_2_ = 0xfb80;
                  local_6c._2_2_ = 0x18b;
                  SysUtils_Trim(local_6a8,&local_6a4);
                  if (local_6a4 == 0) goto LAB_018bfbca;
                  local_6c._0_2_ = 0xfb96;
                  local_6c._2_2_ = 0x18b;
                  piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_78._2_2_,(undefined2)local_78),
                                                L"ALAN_ADI");
                  local_6c._0_2_ = 0xfba1;
                  local_6c._2_2_ = 0x18b;
                  (**(code **)(*piVar13 + 0x74))(piVar13,&local_6b0);
                  local_6c._0_2_ = 0xfbb2;
                  local_6c._2_2_ = 0x18b;
                  SysUtils_Trim(local_6b0,&local_6ac);
                  local_6c._0_2_ = 0xfbc6;
                  local_6c._2_2_ = 0x18b;
                  iVar16 = TDataSet_FindField(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x78),
                                        local_6ac);
                  if (iVar16 == 0) goto LAB_018bfbca;
                  cVar9 = '\x01';
                }
                uStack_98._3_1_ = cVar9;
                puVar2 = (undefined1 *)local_60;
                goto LAB_018bfe3e;
              }
            }
            bVar20 = uStack_98._3_1_ == '\0';
            puVar2 = (undefined1 *)local_60;
            if (bVar20) goto LAB_018bfe3e;
            local_6c._0_2_ = 0xfbfe;
            local_6c._2_2_ = 0x18b;
            System__UStrEqual(*(undefined4 *)((int)local_9c + 0xfc),L"TIBBICIHAZ");
            puVar2 = (undefined1 *)local_60;
            if (!bVar20) goto LAB_018bfe3e;
            if (uStack_98._3_1_ == '\0') {
LAB_018bfcb6:
              cVar9 = '\0';
            }
            else {
              local_6c._0_2_ = 0;
              local_6c._2_2_ = 0;
              local_70._0_2_ = 0xfc29;
              local_70._2_2_ = 0x18b;
              Variants__VarFromUStr(local_6c0,L"CIHAZ_PARTI_NO");
              local_70._0_2_ = 0xfc3f;
              local_70._2_2_ = 0x18b;
              cVar9 = (**(code **)(*(int *)CONCAT22(local_78._2_2_,(undefined2)local_78) + 0x298))
                                ((int *)CONCAT22(local_78._2_2_,(undefined2)local_78),
                                 L"ALAN_ADI_XML",local_6c0);
              if (cVar9 == '\0') goto LAB_018bfcb6;
              local_6c._0_2_ = 0xfc50;
              local_6c._2_2_ = 0x18b;
              piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_78._2_2_,(undefined2)local_78),
                                            L"ALAN_ADI");
              local_6c._0_2_ = 0xfc5b;
              local_6c._2_2_ = 0x18b;
              (**(code **)(*piVar13 + 0x74))(piVar13,&local_6c8);
              local_6c._0_2_ = 0xfc6c;
              local_6c._2_2_ = 0x18b;
              SysUtils_Trim(local_6c8,&local_6c4);
              if (local_6c4 == 0) goto LAB_018bfcb6;
              local_6c._0_2_ = 0xfc82;
              local_6c._2_2_ = 0x18b;
              piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_78._2_2_,(undefined2)local_78),
                                            L"ALAN_ADI");
              local_6c._0_2_ = 0xfc8d;
              local_6c._2_2_ = 0x18b;
              (**(code **)(*piVar13 + 0x74))(piVar13,&local_6d0);
              local_6c._0_2_ = 0xfc9e;
              local_6c._2_2_ = 0x18b;
              SysUtils_Trim(local_6d0,&local_6cc);
              local_6c._0_2_ = 0xfcb2;
              local_6c._2_2_ = 0x18b;
              iVar16 = TDataSet_FindField(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x78),
                                    local_6cc);
              if (iVar16 == 0) goto LAB_018bfcb6;
              cVar9 = '\x01';
            }
            uStack_98 = (undefined *)CONCAT13(cVar9,(undefined3)uStack_98);
            if (cVar9 == '\0') {
LAB_018bfd74:
              cVar9 = '\0';
            }
            else {
              local_6c._0_2_ = 0;
              local_6c._2_2_ = 0;
              local_70._0_2_ = 0xfce7;
              local_70._2_2_ = 0x18b;
              Variants__VarFromUStr(local_6e0,L"CIHAZ_SERI_NO");
              local_70._0_2_ = 0xfcfd;
              local_70._2_2_ = 0x18b;
              cVar9 = (**(code **)(*(int *)CONCAT22(local_78._2_2_,(undefined2)local_78) + 0x298))
                                ((int *)CONCAT22(local_78._2_2_,(undefined2)local_78),
                                 L"ALAN_ADI_XML",local_6e0);
              if (cVar9 == '\0') goto LAB_018bfd74;
              local_6c._0_2_ = 0xfd0e;
              local_6c._2_2_ = 0x18b;
              piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_78._2_2_,(undefined2)local_78),
                                            L"ALAN_ADI");
              local_6c._0_2_ = 0xfd19;
              local_6c._2_2_ = 0x18b;
              (**(code **)(*piVar13 + 0x74))(piVar13,&local_6e8);
              local_6c._0_2_ = 0xfd2a;
              local_6c._2_2_ = 0x18b;
              SysUtils_Trim(local_6e8,&local_6e4);
              if (local_6e4 == 0) goto LAB_018bfd74;
              local_6c._0_2_ = 0xfd40;
              local_6c._2_2_ = 0x18b;
              piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_78._2_2_,(undefined2)local_78),
                                            L"ALAN_ADI");
              local_6c._0_2_ = 0xfd4b;
              local_6c._2_2_ = 0x18b;
              (**(code **)(*piVar13 + 0x74))(piVar13,&local_6f0);
              local_6c._0_2_ = 0xfd5c;
              local_6c._2_2_ = 0x18b;
              SysUtils_Trim(local_6f0,&local_6ec);
              local_6c._0_2_ = 0xfd70;
              local_6c._2_2_ = 0x18b;
              iVar16 = TDataSet_FindField(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x78),
                                    local_6ec);
              if (iVar16 == 0) goto LAB_018bfd74;
              cVar9 = '\x01';
            }
            uStack_98 = (undefined *)CONCAT13(cVar9,(undefined3)uStack_98);
            if (cVar9 == '\0') {
LAB_018bfe32:
              cVar9 = '\0';
              puVar2 = (undefined1 *)local_60;
            }
            else {
              local_6c._0_2_ = 0;
              local_6c._2_2_ = 0;
              local_70._0_2_ = 0xfda5;
              local_70._2_2_ = 0x18b;
              Variants__VarFromUStr(local_700,L"CIHAZ_URTARIHI");
              local_70._0_2_ = 0xfdbb;
              local_70._2_2_ = 0x18b;
              cVar9 = (**(code **)(*(int *)CONCAT22(local_78._2_2_,(undefined2)local_78) + 0x298))
                                ((int *)CONCAT22(local_78._2_2_,(undefined2)local_78),
                                 L"ALAN_ADI_XML",local_700);
              if (cVar9 == '\0') goto LAB_018bfe32;
              local_6c._0_2_ = 0xfdcc;
              local_6c._2_2_ = 0x18b;
              piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_78._2_2_,(undefined2)local_78),
                                            L"ALAN_ADI");
              local_6c._0_2_ = 0xfdd7;
              local_6c._2_2_ = 0x18b;
              (**(code **)(*piVar13 + 0x74))(piVar13,&local_708);
              local_6c._0_2_ = 65000;
              local_6c._2_2_ = 0x18b;
              SysUtils_Trim(local_708,&local_704);
              if (local_704 == 0) goto LAB_018bfe32;
              local_6c._0_2_ = 0xfdfe;
              local_6c._2_2_ = 0x18b;
              piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_78._2_2_,(undefined2)local_78),
                                            L"ALAN_ADI");
              local_6c._0_2_ = 0xfe09;
              local_6c._2_2_ = 0x18b;
              (**(code **)(*piVar13 + 0x74))(piVar13,&local_710);
              local_6c._0_2_ = 0xfe1a;
              local_6c._2_2_ = 0x18b;
              SysUtils_Trim(local_710,&local_70c);
              local_6c._0_2_ = 0xfe2e;
              local_6c._2_2_ = 0x18b;
              iVar16 = TDataSet_FindField(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x78),
                                    local_70c);
              if (iVar16 == 0) goto LAB_018bfe32;
              cVar9 = '\x01';
              puVar2 = (undefined1 *)local_60;
            }
            uStack_98._3_1_ = cVar9;
LAB_018bfe3e:
            if (uStack_98._3_1_ != '\0') {
              local_6c._0_2_ = 0xfe59;
              local_6c._2_2_ = 0x18b;
              local_60 = (undefined1 **)puVar2;
              TDataSet_DisableControls(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x78));
              local_70._0_2_ = 0x386;
              local_70._2_2_ = 0x18c;
              local_74._0_2_ = (undefined2)*in_FS_OFFSET;
              local_74._2_2_ = (undefined2)((uint)*in_FS_OFFSET >> 0x10);
              *in_FS_OFFSET = &local_74;
              local_78._0_2_ = 0xfe75;
              local_78._2_2_ = 0x18b;
              local_6c = &stack0xfffffffc;
              TDataSet_First(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x78));
              puVar2 = local_6c;
              while (*(char *)(*(int *)(*(int *)(in_stack_00000004 + -8) + 0x78) + 0xa5) == '\0') {
                local_68 = (wchar_t *)0x1;
                uVar10 = false;
                local_f8 = 1;
                fVar23 = in_ST6;
                local_6c = puVar2;
                do {
                  local_78._0_2_ = 0xfe9e;
                  local_78._2_2_ = 0x18b;
                  iVar16 = TTibbiCihaz_Create(&DAT_01304330,1);
                  local_78._0_2_ = 0xfeb6;
                  local_78._2_2_ = 0x18b;
                  System__UStrEqual(*(undefined4 *)((int)local_9c + 0xfc),L"ILAC");
                  if ((bool)uVar10) {
                    local_78._0_2_ = 0;
                    local_78._2_2_ = 0;
                    local_7c = 0xfed4;
                    uStack_7a = 0x18b;
                    Variants__VarFromUStr(local_720,L"ILAC_PARTI_NO");
                    local_7c = 0xfeea;
                    uStack_7a = 0x18b;
                    cVar9 = (**(code **)(*(int *)CONCAT22(local_78._2_2_,(undefined2)local_78) +
                                        0x298))((int *)CONCAT22(local_78._2_2_,(undefined2)local_78)
                                                ,L"ALAN_ADI_XML",local_720);
                    fVar28 = fVar30;
                    fVar32 = fVar25;
                    if (cVar9 != '\0') {
                      local_7c = 0xfefb;
                      uStack_7a = 0x18b;
                      piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_78._2_2_,(undefined2)local_78),
                                                    L"ALAN_ADI");
                      local_7c = 0xff06;
                      uStack_7a = 0x18b;
                      (**(code **)(*piVar13 + 0x74))(piVar13,&local_730);
                      local_7c = 0xff17;
                      uStack_7a = 0x18b;
                      SysUtils_Trim(local_730,&local_72c);
                      local_7c = 0xff2b;
                      uStack_7a = 0x18b;
                      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x78)
                                            ,local_72c);
                      local_7c = 0xff36;
                      uStack_7a = 0x18b;
                      TMyField_GetAsString(uVar11,&local_728);
                      local_7c = 0xff47;
                      uStack_7a = 0x18b;
                      SysUtils_Trim(local_728,&local_724);
                      local_7c = 0xff55;
                      uStack_7a = 0x18b;
                      System__UStrAsg(iVar16 + 4,local_724);
                      fVar28 = fVar30;
                      fVar32 = fVar25;
                    }
                    local_7c = 0;
                    uStack_7a = 0;
                    uStack_80 = 0xff6d;
                    uStack_7e = 0x18b;
                    Variants__VarFromUStr(local_740,L"ILAC_SERI_NO");
                    uStack_80 = 0xff83;
                    uStack_7e = 0x18b;
                    cVar9 = (**(code **)(*(int *)CONCAT22(local_78._2_2_,(undefined2)local_78) +
                                        0x298))((int *)CONCAT22(local_78._2_2_,(undefined2)local_78)
                                                ,L"ALAN_ADI_XML",local_740);
                    if (cVar9 != '\0') {
                      uStack_80 = 0xff94;
                      uStack_7e = 0x18b;
                      piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_78._2_2_,(undefined2)local_78),
                                                    L"ALAN_ADI");
                      uStack_80 = 0xff9f;
                      uStack_7e = 0x18b;
                      (**(code **)(*piVar13 + 0x74))(piVar13,&local_750);
                      uStack_80 = 0xffb0;
                      uStack_7e = 0x18b;
                      SysUtils_Trim(local_750,&local_74c);
                      uStack_80 = 0xffc4;
                      uStack_7e = 0x18b;
                      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x78)
                                            ,local_74c);
                      uStack_80 = 0xffcf;
                      uStack_7e = 0x18b;
                      TMyField_GetAsString(uVar11,&local_748);
                      uStack_80 = 0xffe0;
                      uStack_7e = 0x18b;
                      SysUtils_Trim(local_748,&local_744);
                      uStack_80 = 0xffee;
                      uStack_7e = 0x18b;
                      System__UStrAsg(iVar16 + 8,local_744);
                    }
                    uStack_80 = 0;
                    uStack_7e = 0;
                    uStack_84._0_2_ = 6;
                    uStack_84._2_2_ = 0x18c;
                    Variants__VarFromUStr(local_760,L"ILAC_SKTARIHI");
                    uStack_84._0_2_ = 0x1c;
                    uStack_84._2_2_ = 0x18c;
                    cVar9 = (**(code **)(*(int *)CONCAT22(local_78._2_2_,(undefined2)local_78) +
                                        0x298))((int *)CONCAT22(local_78._2_2_,(undefined2)local_78)
                                                ,L"ALAN_ADI_XML",local_760);
                    in_ST6 = fVar23;
                    fVar30 = fVar28;
                    fVar25 = fVar32;
                    if (cVar9 != '\0') {
                      uVar11 = CONCAT22(local_78._2_2_,(undefined2)local_78);
                      local_78._0_2_ = 0x31;
                      local_78._2_2_ = 0x18c;
                      piVar13 = (int *)TDataSet_FieldByName(uVar11,L"ALAN_ADI");
                      local_78._0_2_ = 0x3c;
                      local_78._2_2_ = 0x18c;
                      (**(code **)(*piVar13 + 0x74))(piVar13,&local_768);
                      local_78._0_2_ = 0x4d;
                      local_78._2_2_ = 0x18c;
                      SysUtils_Trim(local_768,&local_764);
                      local_78._0_2_ = 0x61;
                      local_78._2_2_ = 0x18c;
                      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)
                                                     (*(int *)(in_stack_00000004 + -8) + 0x78),
                                                    local_764);
                      local_78._0_2_ = 0x66;
                      local_78._2_2_ = 0x18c;
                      fVar25 = fVar31;
                      fVar31 = fVar26;
                      fVar26 = fVar29;
                      fVar29 = fVar22;
                      (**(code **)(*piVar13 + 0x54))();
                      bVar20 = (float10)0.0 < in_ST5;
                      in_ST5 = fVar23;
                      in_ST6 = fVar28;
                      fVar30 = fVar32;
                      fVar22 = fVar29;
                      if (bVar20) {
                        uVar11 = CONCAT22(local_78._2_2_,(undefined2)local_78);
                        local_78._0_2_ = 0x83;
                        local_78._2_2_ = 0x18c;
                        piVar13 = (int *)TDataSet_FieldByName(uVar11,L"ALAN_ADI");
                        local_78._0_2_ = 0x8e;
                        local_78._2_2_ = 0x18c;
                        (**(code **)(*piVar13 + 0x74))(piVar13,&local_770);
                        local_78._0_2_ = 0x9f;
                        local_78._2_2_ = 0x18c;
                        SysUtils_Trim(local_770,&local_76c);
                        local_78._0_2_ = 0xb3;
                        local_78._2_2_ = 0x18c;
                        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)
                                                       (*(int *)(in_stack_00000004 + -8) + 0x78),
                                                      local_76c);
                        local_78._0_2_ = 0xb8;
                        local_78._2_2_ = 0x18c;
                        fVar30 = fVar25;
                        fVar25 = fVar31;
                        fVar31 = fVar26;
                        fVar26 = fVar29;
                        fVar29 = fVar22;
                        (**(code **)(*piVar13 + 0x54))();
                        local_16c = (double)fVar23;
                        local_78._0_2_ = (undefined2)((ulonglong)local_16c >> 0x20);
                        local_78._2_2_ = (undefined2)((ulonglong)local_16c >> 0x30);
                        local_7c = SUB82(local_16c,0);
                        uStack_7a = (undefined2)((ulonglong)local_16c >> 0x10);
                        uStack_80 = 0xd8;
                        uStack_7e = 0x18c;
                        fVar22 = fVar29;
                        SysUtils_DateTimeToString(&local_58,L"yymmdd");
                        local_78._0_2_ = 0xe3;
                        local_78._2_2_ = 0x18c;
                        System__UStrAsg(iVar16 + 0xc,CONCAT22(local_58._2_2_,(short)local_58));
                        in_ST5 = fVar28;
                        in_ST6 = fVar32;
                      }
                    }
                  }
                  else {
                    local_78._0_2_ = 0xfe;
                    local_78._2_2_ = 0x18c;
                    System__UStrEqual(*(undefined4 *)((int)local_9c + 0xfc),L"TIBBICIHAZ");
                    in_ST6 = fVar23;
                    if ((bool)uVar10) {
                      local_78._0_2_ = 0;
                      local_78._2_2_ = 0;
                      local_7c = 0x11c;
                      uStack_7a = 0x18c;
                      Variants__VarFromUStr(local_780,L"CIHAZ_PARTI_NO");
                      local_7c = 0x132;
                      uStack_7a = 0x18c;
                      cVar9 = (**(code **)(*(int *)CONCAT22(local_78._2_2_,(undefined2)local_78) +
                                          0x298))((int *)CONCAT22(local_78._2_2_,
                                                                  (undefined2)local_78),
                                                  L"ALAN_ADI_XML",local_780);
                      if (cVar9 != '\0') {
                        local_7c = 0x143;
                        uStack_7a = 0x18c;
                        piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_78._2_2_,(undefined2)local_78),
                                                      L"ALAN_ADI");
                        local_7c = 0x14e;
                        uStack_7a = 0x18c;
                        (**(code **)(*piVar13 + 0x74))(piVar13,&local_790);
                        local_7c = 0x15f;
                        uStack_7a = 0x18c;
                        SysUtils_Trim(local_790,&local_78c);
                        local_7c = 0x173;
                        uStack_7a = 0x18c;
                        uVar11 = TMyDataSet_FieldByName(*(undefined4 *)
                                               (*(int *)(in_stack_00000004 + -8) + 0x78),local_78c);
                        local_7c = 0x17e;
                        uStack_7a = 0x18c;
                        TMyField_GetAsString(uVar11,&local_788);
                        local_7c = 399;
                        uStack_7a = 0x18c;
                        SysUtils_Trim(local_788,&local_784);
                        local_7c = 0x19d;
                        uStack_7a = 0x18c;
                        System__UStrAsg(iVar16 + 0x10,local_784);
                      }
                      local_7c = 0;
                      uStack_7a = 0;
                      uStack_80 = 0x1b5;
                      uStack_7e = 0x18c;
                      Variants__VarFromUStr(local_7a0,L"CIHAZ_SERI_NO");
                      uStack_80 = 0x1cb;
                      uStack_7e = 0x18c;
                      cVar9 = (**(code **)(*(int *)CONCAT22(local_78._2_2_,(undefined2)local_78) +
                                          0x298))((int *)CONCAT22(local_78._2_2_,
                                                                  (undefined2)local_78),
                                                  L"ALAN_ADI_XML",local_7a0);
                      if (cVar9 != '\0') {
                        uStack_80 = 0x1dc;
                        uStack_7e = 0x18c;
                        piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_78._2_2_,(undefined2)local_78),
                                                      L"ALAN_ADI");
                        uStack_80 = 0x1e7;
                        uStack_7e = 0x18c;
                        (**(code **)(*piVar13 + 0x74))(piVar13,&local_7b0);
                        uStack_80 = 0x1f8;
                        uStack_7e = 0x18c;
                        SysUtils_Trim(local_7b0,&local_7ac);
                        uStack_80 = 0x20c;
                        uStack_7e = 0x18c;
                        uVar11 = TMyDataSet_FieldByName(*(undefined4 *)
                                               (*(int *)(in_stack_00000004 + -8) + 0x78),local_7ac);
                        uStack_80 = 0x217;
                        uStack_7e = 0x18c;
                        TMyField_GetAsString(uVar11,&local_7a8);
                        uStack_80 = 0x228;
                        uStack_7e = 0x18c;
                        SysUtils_Trim(local_7a8,&local_7a4);
                        uStack_80 = 0x236;
                        uStack_7e = 0x18c;
                        System__UStrAsg(iVar16 + 0x14,local_7a4);
                      }
                      uStack_80 = 0;
                      uStack_7e = 0;
                      uStack_84._0_2_ = 0x24e;
                      uStack_84._2_2_ = 0x18c;
                      Variants__VarFromUStr(local_7c0,L"CIHAZ_URTARIHI");
                      uStack_84._0_2_ = 0x264;
                      uStack_84._2_2_ = 0x18c;
                      cVar9 = (**(code **)(*(int *)CONCAT22(local_78._2_2_,(undefined2)local_78) +
                                          0x298))((int *)CONCAT22(local_78._2_2_,
                                                                  (undefined2)local_78),
                                                  L"ALAN_ADI_XML",local_7c0);
                      in_ST6 = fVar23;
                      if (cVar9 != '\0') {
                        uVar11 = CONCAT22(local_78._2_2_,(undefined2)local_78);
                        local_78._0_2_ = 0x279;
                        local_78._2_2_ = 0x18c;
                        piVar13 = (int *)TDataSet_FieldByName(uVar11,L"ALAN_ADI");
                        local_78._0_2_ = 0x284;
                        local_78._2_2_ = 0x18c;
                        (**(code **)(*piVar13 + 0x74))(piVar13,&local_7c8);
                        local_78._0_2_ = 0x295;
                        local_78._2_2_ = 0x18c;
                        SysUtils_Trim(local_7c8,&local_7c4);
                        local_78._0_2_ = 0x2a9;
                        local_78._2_2_ = 0x18c;
                        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)
                                                       (*(int *)(in_stack_00000004 + -8) + 0x78),
                                                      local_7c4);
                        local_78._0_2_ = 0x2ae;
                        local_78._2_2_ = 0x18c;
                        in_ST6 = fVar30;
                        fVar30 = fVar25;
                        fVar25 = fVar31;
                        fVar31 = fVar26;
                        fVar26 = fVar29;
                        fVar29 = fVar22;
                        (**(code **)(*piVar13 + 0x54))();
                        bVar20 = (float10)0.0 < in_ST5;
                        in_ST5 = fVar23;
                        fVar22 = fVar29;
                        if (bVar20) {
                          uVar11 = CONCAT22(local_78._2_2_,(undefined2)local_78);
                          local_78._0_2_ = 0x2c7;
                          local_78._2_2_ = 0x18c;
                          piVar13 = (int *)TDataSet_FieldByName(uVar11,L"ALAN_ADI");
                          local_78._0_2_ = 0x2d2;
                          local_78._2_2_ = 0x18c;
                          (**(code **)(*piVar13 + 0x74))(piVar13,&local_7d0);
                          local_78._0_2_ = 0x2e3;
                          local_78._2_2_ = 0x18c;
                          SysUtils_Trim(local_7d0,&local_7cc);
                          local_78._0_2_ = 0x2f7;
                          local_78._2_2_ = 0x18c;
                          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)
                                                         (*(int *)(in_stack_00000004 + -8) + 0x78),
                                                        local_7cc);
                          local_78._0_2_ = 0x2fc;
                          local_78._2_2_ = 0x18c;
                          in_ST5 = in_ST6;
                          in_ST6 = fVar30;
                          fVar30 = fVar25;
                          fVar25 = fVar31;
                          fVar31 = fVar26;
                          fVar26 = fVar29;
                          fVar29 = fVar22;
                          (**(code **)(*piVar13 + 0x54))();
                          local_174 = (double)fVar23;
                          local_78._0_2_ = (undefined2)((ulonglong)local_174 >> 0x20);
                          local_78._2_2_ = (undefined2)((ulonglong)local_174 >> 0x30);
                          local_7c = SUB82(local_174,0);
                          uStack_7a = (undefined2)((ulonglong)local_174 >> 0x10);
                          uStack_80 = 0x31c;
                          uStack_7e = 0x18c;
                          fVar22 = fVar29;
                          SysUtils_DateTimeToString(&local_5c,L"yymmdd");
                          local_78._0_2_ = 0x327;
                          local_78._2_2_ = 0x18c;
                          System__UStrAsg(iVar16 + 0x18,CONCAT22(local_5c._2_2_,(undefined2)local_5c));
                        }
                      }
                    }
                  }
                  local_78._0_2_ = 0x33a;
                  local_78._2_2_ = 0x18c;
                  TTibbiCihaz__Add(*(undefined4 *)((int)local_9c + 0x100),iVar16);
                  local_f8 = local_f8 + -1;
                  uVar10 = local_f8 == 0;
                  fVar23 = in_ST6;
                } while (!(bool)uVar10);
                local_78._0_2_ = 0x354;
                local_78._2_2_ = 0x18c;
                TDataSet_Next(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x78));
                puVar2 = local_6c;
              }
              *in_FS_OFFSET = CONCAT22(local_74._2_2_,(undefined2)local_74);
              local_6c._0_2_ = 0x38d;
              local_6c._2_2_ = 0x18c;
              local_70._0_2_ = 0x385;
              local_70._2_2_ = 0x18c;
              TDataSet_EnableControls(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x78),
                           CONCAT22(local_74._2_2_,(undefined2)local_74),puVar2);
              return;
            }
            *in_FS_OFFSET = local_68;
            local_60._0_2_ = 0x3aa;
            local_60._2_2_ = 0x18c;
            local_64._0_2_ = 0x3a2;
            local_64._2_2_ = 0x18c;
            TObject_Free(CONCAT22(local_78._2_2_,(undefined2)local_78),local_68,puVar2);
            return;
          }
        }
      }
    }
    if (*(char *)(iVar16 + 0x61) == '\n') {
      local_54._0_2_ = 0x3c6;
      local_54._2_2_ = 0x18c;
      iVar12 = TDataSet_FindField(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                            L"EFATURA_SARJ_UNITESERIAL");
      if (iVar12 != 0) {
        local_54._0_2_ = 0x3dd;
        local_54._2_2_ = 0x18c;
        uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                              L"EFATURA_SARJ_UNITESERIAL");
        local_54._0_2_ = 1000;
        local_54._2_2_ = 0x18c;
        TMyField_GetAsString(uVar11,&local_7d8);
        local_54._0_2_ = 0x3f9;
        local_54._2_2_ = 0x18c;
        SysUtils_Trim(local_7d8,&local_7d4);
        local_54._0_2_ = 0x40f;
        local_54._2_2_ = 0x18c;
        System__UStrAsg((int)local_9c + 0x104,local_7d4);
      }
    }
    local_54._0_2_ = 0x422;
    local_54._2_2_ = 0x18c;
    iVar12 = TDataSet_FindField(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                          L"EFATURA_YTB_HARCAMA_TIPI");
    if ((iVar12 != 0) &&
       ((*(char *)(iVar16 + 0x60) == '\a' || ((byte)(*(char *)(iVar16 + 0x61) - 0xbU) < 5)))) {
      local_54._0_2_ = 0x457;
      local_54._2_2_ = 0x18c;
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                            L"EFATURA_YTB_HARCAMA_TIPI");
      local_54._0_2_ = 0x462;
      local_54._2_2_ = 0x18c;
      TMyField_GetAsString(uVar11,&local_7e0);
      local_54._0_2_ = 0x473;
      local_54._2_2_ = 0x18c;
      SysUtils_Trim(local_7e0,&local_7dc);
      local_54._0_2_ = 0x489;
      local_54._2_2_ = 0x18c;
      System__UStrAsg((int)local_9c + 0x108,local_7dc);
      local_54._0_2_ = 0x49c;
      local_54._2_2_ = 0x18c;
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                            L"EFATURA_YTB_MAKINE_ID");
      local_54._0_2_ = 0x4a7;
      local_54._2_2_ = 0x18c;
      TMyField_GetAsString(uVar11,&local_7e8);
      local_54._0_2_ = 0x4b8;
      local_54._2_2_ = 0x18c;
      SysUtils_Trim(local_7e8,&local_7e4);
      local_54._0_2_ = 0x4ce;
      local_54._2_2_ = 0x18c;
      System__UStrAsg((int)local_9c + 0x10c,local_7e4);
      local_54._0_2_ = 0x4e1;
      local_54._2_2_ = 0x18c;
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                            L"EFATURA_YTB_MAKINE_TECSNO");
      local_54._0_2_ = 0x4ec;
      local_54._2_2_ = 0x18c;
      TMyField_GetAsString(uVar11,&local_7f0);
      local_54._0_2_ = 0x4fd;
      local_54._2_2_ = 0x18c;
      SysUtils_Trim(local_7f0,&local_7ec);
      local_54._0_2_ = 0x513;
      local_54._2_2_ = 0x18c;
      System__UStrAsg((int)local_9c + 0x110,local_7ec);
      local_54._0_2_ = 0x526;
      local_54._2_2_ = 0x18c;
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                            L"EFATURA_YTB_MAKINEADI");
      local_54._0_2_ = 0x531;
      local_54._2_2_ = 0x18c;
      TMyField_GetAsString(uVar11,&local_7f8);
      local_54._0_2_ = 0x542;
      local_54._2_2_ = 0x18c;
      SysUtils_Trim(local_7f8,&local_7f4);
      local_54._0_2_ = 0x558;
      local_54._2_2_ = 0x18c;
      System__UStrAsg((int)local_9c + 0x114,local_7f4);
    }
    local_54._0_2_ = 0x56b;
    local_54._2_2_ = 0x18c;
    iVar12 = TDataSet_FindField(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                          L"EFATURA_IDIS_ETIKETNO");
    if ((iVar12 != 0) && (*(char *)(iVar16 + 0x60) == '\b')) {
      local_54._0_2_ = 0x58b;
      local_54._2_2_ = 0x18c;
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                            L"EFATURA_IDIS_ETIKETNO");
      local_54._0_2_ = 0x596;
      local_54._2_2_ = 0x18c;
      TMyField_GetAsString(uVar11,&local_800);
      local_54._0_2_ = 0x5a7;
      local_54._2_2_ = 0x18c;
      SysUtils_Trim(local_800,&local_7fc);
      local_54._0_2_ = 0x5bd;
      local_54._2_2_ = 0x18c;
      System__UStrAsg((int)local_9c + 0x118,local_7fc);
    }
    local_54._0_2_ = 0x5d0;
    local_54._2_2_ = 0x18c;
    iVar12 = TDataSet_FindField(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                          L"EFATURA_DIGER_ISLEM_KODU");
    if (iVar12 != 0) {
      *(undefined1 *)(iVar16 + 300) = 1;
      local_54._0_2_ = 0x5f1;
      local_54._2_2_ = 0x18c;
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),
                            L"EFATURA_DIGER_ISLEM_KODU");
      local_54._0_2_ = 0x5fc;
      local_54._2_2_ = 0x18c;
      TMyField_GetAsString(uVar11,&local_808);
      local_54._0_2_ = 0x60d;
      local_54._2_2_ = 0x18c;
      SysUtils_Trim(local_808,&local_804);
      local_54._0_2_ = 0x623;
      local_54._2_2_ = 0x18c;
      System__UStrAsg((int)local_9c + 0x11c,local_804);
    }
    local_54._0_2_ = 0x631;
    local_54._2_2_ = 0x18c;
    TDataSet_Next(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c));
  }
  if (*(char *)(iVar16 + 0x88) == '\x03') {
    fVar23 = in_ST6;
    fVar28 = fVar25;
    fVar32 = fVar26;
    fVar27 = fVar22;
    if (*(char *)(iVar16 + 0x88) == '\x03') {
      local_54._0_2_ = 0x1426;
      local_54._2_2_ = 0x18c;
      cVar9 = TAsEFatura_Wolvox_IsExchange(*(undefined4 *)(in_stack_00000004 + -8));
      if (cVar9 == '\0') {
        local_54._0_2_ = 0x1481;
        local_54._2_2_ = 0x18c;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                      L"KPB_EKKESINTILER");
        local_54._0_2_ = 0x1486;
        local_54._2_2_ = 0x18c;
        fVar23 = fVar25;
        fVar28 = fVar26;
        fVar32 = fVar22;
        (**(code **)(*piVar13 + 0x5c))();
        local_44 = SUB104(in_ST5,0);
        local_40 = (undefined4 *)((unkuint10)in_ST5 >> 0x20);
        local_3c = (undefined2)((unkuint10)in_ST5 >> 0x40);
        local_48 = (undefined4 *)0x4000;
        local_4c = 0;
        uStack_4a = 0x8000;
        local_50._0_2_ = 0;
        local_50._2_2_ = 0;
        local_54._0_2_ = 0x14a9;
        local_54._2_2_ = 0x18c;
        in_ST5 = fVar30;
        fVar30 = fVar31;
        fVar31 = fVar29;
        fVar29 = fVar32;
        TAsGenelCmp_SayiYuvarla(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),0);
        *(float10 *)(iVar16 + 0x40) = in_ST6;
        fVar27 = fVar29;
      }
      else {
        local_54._0_2_ = 0x143d;
        local_54._2_2_ = 0x18c;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                      L"DVZ_EKKESINTILER");
        local_54._0_2_ = 0x1442;
        local_54._2_2_ = 0x18c;
        fVar23 = fVar25;
        fVar28 = fVar26;
        fVar32 = fVar22;
        (**(code **)(*piVar13 + 0x5c))();
        local_44 = SUB104(in_ST5,0);
        local_40 = (undefined4 *)((unkuint10)in_ST5 >> 0x20);
        local_3c = (undefined2)((unkuint10)in_ST5 >> 0x40);
        local_48 = (undefined4 *)0x4000;
        local_4c = 0;
        uStack_4a = 0x8000;
        local_50._0_2_ = 0;
        local_50._2_2_ = 0;
        local_54._0_2_ = 0x1465;
        local_54._2_2_ = 0x18c;
        in_ST5 = fVar30;
        fVar30 = fVar31;
        fVar31 = fVar29;
        fVar29 = fVar32;
        TAsGenelCmp_SayiYuvarla(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),0);
        *(float10 *)(iVar16 + 0x40) = in_ST6;
        fVar27 = fVar29;
      }
    }
  }
  else {
    if (uStack_e8._3_1_ == '\0') {
      local_54._0_2_ = 0x7f7;
      local_54._2_2_ = 0x18c;
      cVar9 = TAsEFatura_Wolvox_IsExchange(*(undefined4 *)(in_stack_00000004 + -8));
      if (cVar9 == '\0') {
        local_54._0_2_ = 0x87b;
        local_54._2_2_ = 0x18c;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                      L"TOPLAM_OTV_KPB");
        local_54._0_2_ = 0x880;
        local_54._2_2_ = 0x18c;
        (**(code **)(*piVar13 + 0x5c))();
        local_198 = (double)in_ST5;
        local_54._0_2_ = 0x89a;
        local_54._2_2_ = 0x18c;
        fVar23 = fVar22;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                      L"TOPLAM_OIV_KPB");
        local_54._0_2_ = 0x89f;
        local_54._2_2_ = 0x18c;
        (**(code **)(*piVar13 + 0x5c))();
        local_37c = in_ST6 + (float10)local_198;
        local_54._0_2_ = 0x8bf;
        local_54._2_2_ = 0x18c;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                      L"TOPLAM_KDV_KPB");
        local_54._0_2_ = 0x8c4;
        local_54._2_2_ = 0x18c;
        (**(code **)(*piVar13 + 0x5c))();
        fVar30 = local_37c + fVar30;
        local_8c = SUB104(fVar30,0);
        uStack_88 = (undefined2)((unkuint10)fVar30 >> 0x20);
        uStack_86 = (undefined2)((unkuint10)fVar30 >> 0x30);
        uStack_84._0_2_ = (undefined2)((unkuint10)fVar30 >> 0x40);
      }
      else {
        local_54._0_2_ = 0x80e;
        local_54._2_2_ = 0x18c;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                      L"TOPLAM_OTV_DVZ");
        local_54._0_2_ = 0x813;
        local_54._2_2_ = 0x18c;
        (**(code **)(*piVar13 + 0x5c))();
        local_198 = (double)in_ST5;
        local_54._0_2_ = 0x82d;
        local_54._2_2_ = 0x18c;
        fVar23 = fVar22;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                      L"TOPLAM_OIV_DVZ");
        local_54._0_2_ = 0x832;
        local_54._2_2_ = 0x18c;
        (**(code **)(*piVar13 + 0x5c))();
        local_37c = in_ST6 + (float10)local_198;
        local_54._0_2_ = 0x852;
        local_54._2_2_ = 0x18c;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                      L"TOPLAM_KDV_DVZ");
        local_54._0_2_ = 0x857;
        local_54._2_2_ = 0x18c;
        (**(code **)(*piVar13 + 0x5c))();
        fVar30 = local_37c + fVar30;
        local_8c = SUB104(fVar30,0);
        uStack_88 = (undefined2)((unkuint10)fVar30 >> 0x20);
        uStack_86 = (undefined2)((unkuint10)fVar30 >> 0x30);
        uStack_84._0_2_ = (undefined2)((unkuint10)fVar30 >> 0x40);
      }
      local_54._0_2_ = (undefined2)uStack_84;
      local_54._2_2_ = 0;
      local_58._0_2_ = uStack_88;
      local_58._2_2_ = uStack_86;
      local_5c._0_2_ = SUB42(local_8c,0);
      local_5c._2_2_ = (short)((uint)local_8c >> 0x10);
      local_60._0_2_ = 0x4000;
      local_60._2_2_ = 0;
      local_64._0_2_ = 0;
      local_64._2_2_ = 0x8000;
      local_68 = (wchar_t *)0x0;
      local_6c._0_2_ = 0x900;
      local_6c._2_2_ = 0x18c;
      fVar28 = fVar23;
      fVar32 = fVar23;
      TAsGenelCmp_SayiYuvarla(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),0);
      *(float10 *)(iVar16 + 0x40) = fVar25;
      local_6c._0_2_ = 0x91a;
      local_6c._2_2_ = 0x18c;
      fVar27 = fVar32;
      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                    L"TOPLAM_OTV_KPB");
      local_6c._0_2_ = 0x91f;
      local_6c._2_2_ = 0x18c;
      (**(code **)(*piVar13 + 0x5c))();
      in_ST6 = fVar27;
      if ((float10)0.0 < fVar31) {
        local_6c._0_2_ = 0x941;
        local_6c._2_2_ = 0x18c;
        piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                                      L"VERGIKODU_OTV");
        local_6c._0_2_ = 0x94c;
        local_6c._2_2_ = 0x18c;
        (**(code **)(*piVar13 + 0x74))(piVar13,&local_810);
        local_6c._0_2_ = 0x95d;
        local_6c._2_2_ = 0x18c;
        SysUtils_Trim(local_810,&local_80c);
        if ((local_80c == 0) && (*(char *)(*(int *)(in_stack_00000004 + -8) + 0x84) == '\0')) {
          local_6c._0_2_ = 0x980;
          local_6c._2_2_ = 0x18c;
          piVar13 = (int *)TAsEFatura_Wolvox_GetErrorList(*(undefined4 *)(in_stack_00000004 + -8));
          local_6c._0_2_ = 0x98a;
          local_6c._2_2_ = 0x18c;
          (**(code **)(*piVar13 + 0x38))(piVar13,&DAT_018c67e8);
        }
      }
      local_6c._0_2_ = 0x995;
      local_6c._2_2_ = 0x18c;
      cVar9 = TAsEFatura_Wolvox_IsExchange(*(undefined4 *)(in_stack_00000004 + -8));
      if (cVar9 == '\0') {
        iVar12 = *(int *)(in_stack_00000004 + -8);
        local_70._0_2_ = *(undefined2 *)(iVar12 + 0x98);
        local_70._2_2_ = 0;
        local_74._0_2_ = (undefined2)*(undefined4 *)(iVar12 + 0x94);
        local_74._2_2_ = (undefined2)((uint)*(undefined4 *)(iVar12 + 0x94) >> 0x10);
        local_78._0_2_ = (undefined2)*(undefined4 *)(iVar12 + 0x90);
        local_78._2_2_ = (undefined2)((uint)*(undefined4 *)(iVar12 + 0x90) >> 0x10);
        local_7c = 0xa84;
        uStack_7a = 0x18c;
        local_6c._0_2_ = uVar4;
        local_6c._2_2_ = uVar6;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                      L"TOPLAM_OTV_KPB");
        local_7c = 0xa89;
        uStack_7a = 0x18c;
        (**(code **)(*piVar13 + 0x5c))();
        uStack_84._0_2_ = SUB102(fVar26,0);
        uStack_84._2_2_ = (undefined2)((unkuint10)fVar26 >> 0x10);
        uStack_80 = (undefined2)((unkuint10)fVar26 >> 0x20);
        uStack_7e = (undefined2)((unkuint10)fVar26 >> 0x30);
        local_7c = (undefined2)((unkuint10)fVar26 >> 0x40);
        uStack_88 = 0;
        uStack_86 = 0;
        local_8c = (wchar_t *)0x0;
        dVar1 = (double)*(float10 *)(*(int *)(in_stack_00000004 + -8) + 0xb0);
        local_94 = SUB82(dVar1,0);
        uStack_92 = (undefined2)((ulonglong)dVar1 >> 0x10);
        local_90 = (int)((ulonglong)dVar1 >> 0x20);
        fVar26 = *(float10 *)(*(int *)(in_stack_00000004 + -8) + 0xb0);
        fVar25 = (float10)-1.0;
        uStack_98 = (undefined *)0x18c0ac5;
        fVar30 = in_ST6;
        Math_IfThen(CONCAT31((int3)(CONCAT22((short)((uint)*(int *)(in_stack_00000004 + -8) >> 0x10
                                                     ),(ushort)(fVar26 < fVar25) << 8 |
                                                       (ushort)(NAN(fVar26) || NAN(fVar25)) << 10 |
                                                       (ushort)(fVar26 == fVar25) << 0xe) >> 8),
                              (fVar26 == fVar25) != 0));
        local_90 = SUB104(fVar29,0);
        local_8c = (wchar_t *)((unkuint10)fVar29 >> 0x20);
        uStack_88 = (undefined2)((unkuint10)fVar29 >> 0x40);
        local_94 = 0;
        uStack_92 = 0;
        uStack_98 = (undefined *)0x0;
        local_9c = (undefined1 *)0x18c0ae6;
        fVar25 = fVar30;
        piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                                      L"VERGIKODU_OTV");
        local_9c = (undefined1 *)0x18c0af1;
        (**(code **)(*piVar13 + 0x74))(piVar13,&local_818);
        local_9c = (undefined1 *)0x18c0b03;
        AsEFatura_WolvoxU_AddTaxTotal(0,&DAT_018c5900,local_818);
      }
      else {
        iVar12 = *(int *)(in_stack_00000004 + -8);
        local_70._0_2_ = *(undefined2 *)(iVar12 + 0x98);
        local_70._2_2_ = 0;
        local_74._0_2_ = (undefined2)*(undefined4 *)(iVar12 + 0x94);
        local_74._2_2_ = (undefined2)((uint)*(undefined4 *)(iVar12 + 0x94) >> 0x10);
        local_78._0_2_ = (undefined2)*(undefined4 *)(iVar12 + 0x90);
        local_78._2_2_ = (undefined2)((uint)*(undefined4 *)(iVar12 + 0x90) >> 0x10);
        local_7c = 0x9ce;
        uStack_7a = 0x18c;
        local_6c._0_2_ = uVar4;
        local_6c._2_2_ = uVar6;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                      L"TOPLAM_OTV_DVZ");
        local_7c = 0x9d3;
        uStack_7a = 0x18c;
        (**(code **)(*piVar13 + 0x5c))();
        uStack_84._0_2_ = SUB102(fVar26,0);
        uStack_84._2_2_ = (undefined2)((unkuint10)fVar26 >> 0x10);
        uStack_80 = (undefined2)((unkuint10)fVar26 >> 0x20);
        uStack_7e = (undefined2)((unkuint10)fVar26 >> 0x30);
        local_7c = (undefined2)((unkuint10)fVar26 >> 0x40);
        uStack_88 = 0;
        uStack_86 = 0;
        local_8c = (wchar_t *)0x0;
        dVar1 = (double)*(float10 *)(*(int *)(in_stack_00000004 + -8) + 0xb0);
        local_94 = SUB82(dVar1,0);
        uStack_92 = (undefined2)((ulonglong)dVar1 >> 0x10);
        local_90 = (int)((ulonglong)dVar1 >> 0x20);
        fVar26 = *(float10 *)(*(int *)(in_stack_00000004 + -8) + 0xb0);
        fVar25 = (float10)-1.0;
        uStack_98 = (undefined *)0x18c0a0f;
        fVar30 = in_ST6;
        Math_IfThen(CONCAT31((int3)(CONCAT22((short)((uint)*(int *)(in_stack_00000004 + -8) >> 0x10
                                                     ),(ushort)(fVar26 < fVar25) << 8 |
                                                       (ushort)(NAN(fVar26) || NAN(fVar25)) << 10 |
                                                       (ushort)(fVar26 == fVar25) << 0xe) >> 8),
                              (fVar26 == fVar25) != 0));
        local_90 = SUB104(fVar29,0);
        local_8c = (wchar_t *)((unkuint10)fVar29 >> 0x20);
        uStack_88 = (undefined2)((unkuint10)fVar29 >> 0x40);
        local_94 = 0;
        uStack_92 = 0;
        uStack_98 = (undefined *)0x0;
        local_9c = (undefined1 *)0x18c0a30;
        fVar25 = fVar30;
        piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                                      L"VERGIKODU_OTV");
        local_9c = (undefined1 *)0x18c0a3b;
        (**(code **)(*piVar13 + 0x74))(piVar13,&local_814);
        local_9c = (undefined1 *)0x18c0a4d;
        AsEFatura_WolvoxU_AddTaxTotal(0,&DAT_018c5900,local_814);
      }
      uStack_98 = (undefined *)0x18c0b0f;
      cVar9 = TAsEFatura_Wolvox_IsExchange(*(undefined4 *)(in_stack_00000004 + -8));
      if (cVar9 == '\0') {
        uStack_98 = (undefined *)in_stack_00000004;
        iVar12 = *(int *)(in_stack_00000004 + -8);
        local_9c = (undefined1 *)(uint)*(ushort *)(iVar12 + 0xa8);
        uStack_a0 = (undefined2)*(undefined4 *)(iVar12 + 0xa4);
        uStack_9e = (undefined2)((uint)*(undefined4 *)(iVar12 + 0xa4) >> 0x10);
        uStack_a4 = (undefined2)*(undefined4 *)(iVar12 + 0xa0);
        uStack_a2 = (undefined2)((uint)*(undefined4 *)(iVar12 + 0xa0) >> 0x10);
        uStack_a8._0_2_ = 0xbdc;
        uStack_a8._2_2_ = 0x18c;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                      L"TOPLAM_OIV_KPB");
        uStack_a8._0_2_ = 0xbe1;
        uStack_a8._2_2_ = 0x18c;
        (**(code **)(*piVar13 + 0x5c))();
        uStack_b0 = SUB104(fVar22,0);
        local_ac = (wchar_t *)((unkuint10)fVar22 >> 0x20);
        uStack_a8._0_2_ = (undefined2)((unkuint10)fVar22 >> 0x40);
        uStack_b4._0_2_ = 0;
        uStack_b4._2_2_ = 0;
        uStack_b8 = 0;
        uStack_b6 = 0;
        dVar1 = (double)*(float10 *)(*(int *)(in_stack_00000004 + -8) + 0xc0);
        local_c0 = SUB82(dVar1,0);
        uStack_be = (undefined2)((ulonglong)dVar1 >> 0x10);
        local_bc = (wchar_t *)((ulonglong)dVar1 >> 0x20);
        fVar26 = *(float10 *)(*(int *)(in_stack_00000004 + -8) + 0xc0);
        fVar29 = (float10)-1.0;
        local_c4._0_2_ = 0xc1d;
        local_c4._2_2_ = 0x18c;
        fVar31 = fVar25;
        Math_IfThen(CONCAT31((int3)(CONCAT22((short)((uint)*(int *)(in_stack_00000004 + -8) >> 0x10
                                                     ),(ushort)(fVar26 < fVar29) << 8 |
                                                       (ushort)(NAN(fVar26) || NAN(fVar29)) << 10 |
                                                       (ushort)(fVar26 == fVar29) << 0xe) >> 8),
                              (fVar26 == fVar29) != 0));
        local_bc = SUB104(fVar23,0);
        uStack_b8 = (undefined2)((unkuint10)fVar23 >> 0x20);
        uStack_b6 = (undefined2)((unkuint10)fVar23 >> 0x30);
        uStack_b4._0_2_ = (undefined2)((unkuint10)fVar23 >> 0x40);
        local_c0 = 0;
        uStack_be = 0;
        local_c4._0_2_ = 0;
        local_c4._2_2_ = 0;
        local_c8 = 0x18c0c39;
        fVar26 = fVar31;
        AsEFatura_WolvoxU_AddTaxTotal(0,&DAT_018c594c,L"4080");
        uVar11 = CONCAT22(local_c4._2_2_,(undefined2)local_c4);
      }
      else {
        uStack_98 = (undefined *)in_stack_00000004;
        iVar12 = *(int *)(in_stack_00000004 + -8);
        local_9c = (undefined1 *)(uint)*(ushort *)(iVar12 + 0xa8);
        uStack_a0 = (undefined2)*(undefined4 *)(iVar12 + 0xa4);
        uStack_9e = (undefined2)((uint)*(undefined4 *)(iVar12 + 0xa4) >> 0x10);
        uStack_a4 = (undefined2)*(undefined4 *)(iVar12 + 0xa0);
        uStack_a2 = (undefined2)((uint)*(undefined4 *)(iVar12 + 0xa0) >> 0x10);
        uStack_a8._0_2_ = 0xb48;
        uStack_a8._2_2_ = 0x18c;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                      L"TOPLAM_OIV_DVZ");
        uStack_a8._0_2_ = 0xb4d;
        uStack_a8._2_2_ = 0x18c;
        (**(code **)(*piVar13 + 0x5c))();
        uStack_b0 = SUB104(fVar22,0);
        local_ac = (wchar_t *)((unkuint10)fVar22 >> 0x20);
        uStack_a8._0_2_ = (undefined2)((unkuint10)fVar22 >> 0x40);
        uStack_b4._0_2_ = 0;
        uStack_b4._2_2_ = 0;
        uStack_b8 = 0;
        uStack_b6 = 0;
        dVar1 = (double)*(float10 *)(*(int *)(in_stack_00000004 + -8) + 0xc0);
        local_c0 = SUB82(dVar1,0);
        uStack_be = (undefined2)((ulonglong)dVar1 >> 0x10);
        local_bc = (wchar_t *)((ulonglong)dVar1 >> 0x20);
        fVar26 = *(float10 *)(*(int *)(in_stack_00000004 + -8) + 0xc0);
        fVar29 = (float10)-1.0;
        local_c4._0_2_ = 0xb89;
        local_c4._2_2_ = 0x18c;
        fVar31 = fVar25;
        Math_IfThen(CONCAT31((int3)(CONCAT22((short)((uint)*(int *)(in_stack_00000004 + -8) >> 0x10
                                                     ),(ushort)(fVar26 < fVar29) << 8 |
                                                       (ushort)(NAN(fVar26) || NAN(fVar29)) << 10 |
                                                       (ushort)(fVar26 == fVar29) << 0xe) >> 8),
                              (fVar26 == fVar29) != 0));
        local_bc = SUB104(fVar23,0);
        uStack_b8 = (undefined2)((unkuint10)fVar23 >> 0x20);
        uStack_b6 = (undefined2)((unkuint10)fVar23 >> 0x30);
        uStack_b4._0_2_ = (undefined2)((unkuint10)fVar23 >> 0x40);
        local_c0 = 0;
        uStack_be = 0;
        local_c4._0_2_ = 0;
        local_c4._2_2_ = 0;
        local_c8 = 0x18c0ba5;
        fVar26 = fVar31;
        AsEFatura_WolvoxU_AddTaxTotal(0,&DAT_018c594c,L"4080");
        uVar11 = CONCAT22(local_c4._2_2_,(undefined2)local_c4);
      }
      local_c4._0_2_ = 0xc49;
      local_c4._2_2_ = 0x18c;
      Variants__VarFromInt(local_838,0,CONCAT31((int3)((uint)uVar11 >> 8),1));
      local_c4 = local_838;
      local_c8 = 0;
      uStack_cc = 0;
      uStack_ca = 0;
      pwStack_d0 = local_828;
      local_d4 = 0x18c0c69;
      uVar11 = TADRdbmsDataSet_GetConnection(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58));
      local_d4 = 0x18c0c7e;
      TAsGenelCmp_SQLCalistir1(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),uVar11,
                   L"SELECT KONAKLAMA_VERGI_ORANI FROM OTEL_AYAR");
      local_d4 = 0x18c0c89;
      Variants__VarToReal(local_828);
      local_e4 = SUB102(fVar28,0);
      uStack_e2 = (undefined2)((unkuint10)fVar28 >> 0x10);
      pwStack_e0 = (wchar_t *)((unkuint10)fVar28 >> 0x20);
      uStack_dc = (undefined2)((unkuint10)fVar28 >> 0x40);
      local_d4 = 0x18c0c9b;
      fVar29 = fVar26;
      cVar9 = TAsEFatura_Wolvox_IsExchange(*(undefined4 *)(in_stack_00000004 + -8));
      if (cVar9 == '\0') {
        local_d4 = in_stack_00000004;
        uStack_d8 = 0xd24;
        uStack_d6 = 0x18c;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                      L"TOPLAM_ARA_KPB");
        uStack_d8 = 0xd29;
        uStack_d6 = 0x18c;
        (**(code **)(*piVar13 + 0x5c))();
        pwStack_e0 = SUB104(fVar32,0);
        uStack_dc = (undefined2)((unkuint10)fVar32 >> 0x20);
        uStack_da = (undefined2)((unkuint10)fVar32 >> 0x30);
        uStack_d8 = (undefined2)((unkuint10)fVar32 >> 0x40);
        local_e4 = 0xd43;
        uStack_e2 = 0x18c;
        fVar22 = fVar29;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                      L"TOPLAM_OTEL_KNKVR_KPB");
        local_e4 = 0xd48;
        uStack_e2 = 0x18c;
        (**(code **)(*piVar13 + 0x5c))();
        local_58._0_2_ = SUB102(fVar27,0);
        local_58._2_2_ = (short)((unkuint10)fVar27 >> 0x10);
        local_54._0_2_ = (undefined2)((unkuint10)fVar27 >> 0x20);
        local_54._2_2_ = (short)((unkuint10)fVar27 >> 0x30);
        local_50._0_2_ = (short)((unkuint10)fVar27 >> 0x40);
        local_5c._0_2_ = uStack_dc;
        local_5c._2_2_ = 0;
        local_60._0_2_ = SUB42(pwStack_e0,0);
        local_60._2_2_ = (undefined2)((uint)pwStack_e0 >> 0x10);
        local_64._0_2_ = local_e4;
        local_64._2_2_ = uStack_e2;
        local_68 = (wchar_t *)0x0;
        local_6c._0_2_ = 0;
        local_6c._2_2_ = 0;
        local_70._0_2_ = 0xd78;
        local_70._2_2_ = 0x18c;
        fVar23 = fVar22;
        AsEFatura_WolvoxU_AddTaxTotal(0,&DAT_018c6914,L"0059");
      }
      else {
        local_d4 = in_stack_00000004;
        uStack_d8 = 0xcb6;
        uStack_d6 = 0x18c;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                      L"TOPLAM_ARA_DVZ");
        uStack_d8 = 0xcbb;
        uStack_d6 = 0x18c;
        (**(code **)(*piVar13 + 0x5c))();
        pwStack_e0 = SUB104(fVar32,0);
        uStack_dc = (undefined2)((unkuint10)fVar32 >> 0x20);
        uStack_da = (undefined2)((unkuint10)fVar32 >> 0x30);
        uStack_d8 = (undefined2)((unkuint10)fVar32 >> 0x40);
        local_e4 = 0xcd5;
        uStack_e2 = 0x18c;
        fVar22 = fVar29;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                      L"TOPLAM_OTEL_KNKVR_DVZ");
        local_e4 = 0xcda;
        uStack_e2 = 0x18c;
        (**(code **)(*piVar13 + 0x5c))();
        local_58._0_2_ = SUB102(fVar27,0);
        local_58._2_2_ = (short)((unkuint10)fVar27 >> 0x10);
        local_54._0_2_ = (undefined2)((unkuint10)fVar27 >> 0x20);
        local_54._2_2_ = (short)((unkuint10)fVar27 >> 0x30);
        local_50._0_2_ = (short)((unkuint10)fVar27 >> 0x40);
        local_5c._0_2_ = uStack_dc;
        local_5c._2_2_ = 0;
        local_60._0_2_ = SUB42(pwStack_e0,0);
        local_60._2_2_ = (undefined2)((uint)pwStack_e0 >> 0x10);
        local_64._0_2_ = local_e4;
        local_64._2_2_ = uStack_e2;
        local_68 = (wchar_t *)0x0;
        local_6c._0_2_ = 0;
        local_6c._2_2_ = 0;
        local_70._0_2_ = 0xd0a;
        local_70._2_2_ = 0x18c;
        fVar23 = fVar22;
        AsEFatura_WolvoxU_AddTaxTotal(0,&DAT_018c6914,L"0059");
      }
      local_6c._0_2_ = 0xd87;
      local_6c._2_2_ = 0x18c;
      TDataSet_First(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x68));
      while (*(char *)(*(int *)(*(int *)(in_stack_00000004 + -8) + 0x68) + 0xa5) == '\0') {
        local_6c._0_2_ = 0xd96;
        local_6c._2_2_ = 0x18c;
        System__UStrLAsg(&local_30,0);
        local_6c._0_2_ = 0xda0;
        local_6c._2_2_ = 0x18c;
        System__UStrLAsg(&local_34,0);
        local_6c._0_2_ = 0;
        local_6c._2_2_ = 0;
        local_70._0_2_ = 0xdbb;
        local_70._2_2_ = 0x18c;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x68),
                                      L"KDV_ORANI");
        local_70._0_2_ = 0xdc0;
        local_70._2_2_ = 0x18c;
        (**(code **)(*piVar13 + 0x5c))();
        local_70._0_2_ = 0xdcb;
        local_70._2_2_ = 0x18c;
        Variants__VarFromReal(local_848);
        local_70 = local_848;
        local_74._0_2_ = 0xddd;
        local_74._2_2_ = 0x18c;
        piVar13 = (int *)TAsEFatura_Wolvox_FaturaHrQ(*(undefined4 *)(in_stack_00000004 + -8));
        puVar2 = local_70;
        local_70._0_2_ = 0xdeb;
        local_70._2_2_ = 0x18c;
        cVar9 = (**(code **)(*piVar13 + 0x298))(piVar13,L"KDV_ORANI",puVar2);
        fVar28 = fVar25;
        fVar32 = fVar26;
        if ((cVar9 != '\0') && (*(char *)(iVar16 + 0x61) == '\x06')) {
          local_70._0_2_ = 0xe03;
          local_70._2_2_ = 0x18c;
          uVar11 = TAsEFatura_Wolvox_FaturaHrQ(*(undefined4 *)(in_stack_00000004 + -8));
          local_70._0_2_ = 0xe0d;
          local_70._2_2_ = 0x18c;
          piVar13 = (int *)TDataSet_FieldByName(uVar11,L"EFATURA_OZEL_MATRAH_KODU");
          local_70._0_2_ = 0xe15;
          local_70._2_2_ = 0x18c;
          (**(code **)(*piVar13 + 0x74))(piVar13,&local_30);
          local_70._0_2_ = 0;
          local_70._2_2_ = 0;
          local_74._0_2_ = 0xe2b;
          local_74._2_2_ = 0x18c;
          Variants__VarFromUStr(local_858,local_30);
          piVar13 = *(int **)(*(int *)(in_stack_00000004 + -8) + 0xf0);
          local_74._0_2_ = 0xe4a;
          local_74._2_2_ = 0x18c;
          cVar9 = (**(code **)(*piVar13 + 0x298))(piVar13,L"kodu",local_858);
          fVar28 = fVar25;
          fVar32 = fVar26;
          if (cVar9 != '\0') {
            local_70._0_2_ = 0xe64;
            local_70._2_2_ = 0x18c;
            piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xf0),
                                          L"aciklama");
            local_70._0_2_ = 0xe6c;
            local_70._2_2_ = 0x18c;
            (**(code **)(*piVar13 + 0x74))(piVar13,&local_34);
            fVar28 = fVar25;
            fVar32 = fVar26;
          }
        }
        fVar26 = fVar23;
        fVar25 = fVar29;
        if (*(char *)(iVar16 + 0x61) == '\x03') {
          local_70._0_2_ = 0;
          local_70._2_2_ = 0;
          local_74._0_2_ = 0xe94;
          local_74._2_2_ = 0x18c;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x68),
                                        L"KDV_ORANI");
          local_74._0_2_ = 0xe99;
          local_74._2_2_ = 0x18c;
          (**(code **)(*piVar13 + 0x5c))();
          local_74._0_2_ = 0xea4;
          local_74._2_2_ = 0x18c;
          Variants__VarFromReal(local_868);
          local_74 = local_868;
          local_78._0_2_ = 0xeb6;
          local_78._2_2_ = 0x18c;
          piVar13 = (int *)TAsEFatura_Wolvox_FaturaHrQ(*(undefined4 *)(in_stack_00000004 + -8));
          puVar2 = local_74;
          local_74._0_2_ = 0xec4;
          local_74._2_2_ = 0x18c;
          cVar9 = (**(code **)(*piVar13 + 0x298))(piVar13,L"KDV_ORANI",puVar2);
          if (cVar9 != '\0') {
            local_70._0_2_ = 0xed3;
            local_70._2_2_ = 0x18c;
            uVar11 = TAsEFatura_Wolvox_FaturaHrQ(*(undefined4 *)(in_stack_00000004 + -8));
            local_70._0_2_ = 0xedd;
            local_70._2_2_ = 0x18c;
            piVar13 = (int *)TDataSet_FieldByName(uVar11,L"ISTISNA_KODU");
            local_70._0_2_ = 0xee5;
            local_70._2_2_ = 0x18c;
            (**(code **)(*piVar13 + 0x74))(piVar13,&local_30);
            local_70._0_2_ = 0;
            local_70._2_2_ = 0;
            local_74._0_2_ = 0xefb;
            local_74._2_2_ = 0x18c;
            Variants__VarFromUStr(local_878,local_30);
            local_74 = local_878;
            local_7c = 0xf08;
            uStack_7a = 0x18c;
            local_78 = &stack0xfffffffc;
            piVar13 = (int *)AsEFatura_WolvoxU_GetIstisnaT();
            puVar2 = local_74;
            local_74._0_2_ = 0xf17;
            local_74._2_2_ = 0x18c;
            cVar9 = (**(code **)(*piVar13 + 0x298))(piVar13,&DAT_018c56d4,puVar2);
            if (cVar9 != '\0') {
              local_74._0_2_ = 0xf21;
              local_74._2_2_ = 0x18c;
              local_70 = &stack0xfffffffc;
              uVar11 = AsEFatura_WolvoxU_GetIstisnaT();
              puVar2 = local_70;
              local_70._0_2_ = 0xf2c;
              local_70._2_2_ = 0x18c;
              piVar13 = (int *)TDataSet_FieldByName(uVar11,L"aciklama",puVar2);
              local_70._0_2_ = 0xf34;
              local_70._2_2_ = 0x18c;
              (**(code **)(*piVar13 + 0x74))(piVar13,&local_34);
            }
          }
        }
        if (*(char *)(iVar16 + 0x118) != '\0') {
          local_70._0_2_ = 0;
          local_70._2_2_ = 0;
          local_74._0_2_ = 0xf5f;
          local_74._2_2_ = 0x18c;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x68),
                                        L"KDV_ORANI");
          local_74._0_2_ = 0xf64;
          local_74._2_2_ = 0x18c;
          (**(code **)(*piVar13 + 0x5c))();
          local_74._0_2_ = 0xf6f;
          local_74._2_2_ = 0x18c;
          Variants__VarFromReal(local_888);
          local_74 = local_888;
          local_78._0_2_ = 0xf81;
          local_78._2_2_ = 0x18c;
          piVar13 = (int *)TAsEFatura_Wolvox_FaturaHrQ(*(undefined4 *)(in_stack_00000004 + -8));
          puVar2 = local_74;
          local_74._0_2_ = 0xf8f;
          local_74._2_2_ = 0x18c;
          cVar9 = (**(code **)(*piVar13 + 0x298))(piVar13,L"KDV_ORANI",puVar2);
          if (cVar9 != '\0') {
            local_70._0_2_ = 0xf9e;
            local_70._2_2_ = 0x18c;
            uVar11 = TAsEFatura_Wolvox_FaturaHrQ(*(undefined4 *)(in_stack_00000004 + -8));
            local_70._0_2_ = 0xfa8;
            local_70._2_2_ = 0x18c;
            piVar13 = (int *)TDataSet_FieldByName(uVar11,L"ISTISNA_KODU");
            local_70._0_2_ = 0xfb0;
            local_70._2_2_ = 0x18c;
            (**(code **)(*piVar13 + 0x74))(piVar13,&local_30);
            local_70._0_2_ = 0;
            local_70._2_2_ = 0;
            local_74._0_2_ = 0xfc6;
            local_74._2_2_ = 0x18c;
            Variants__VarFromUStr(local_898,local_30);
            local_74 = local_898;
            local_7c = 0xfd3;
            uStack_7a = 0x18c;
            local_78 = &stack0xfffffffc;
            piVar13 = (int *)AsEFatura_WolvoxU_GetIstisnaT();
            puVar2 = local_74;
            local_74._0_2_ = 0xfe2;
            local_74._2_2_ = 0x18c;
            cVar9 = (**(code **)(*piVar13 + 0x298))(piVar13,&DAT_018c56d4,puVar2);
            if (cVar9 != '\0') {
              local_74._0_2_ = 0xfec;
              local_74._2_2_ = 0x18c;
              local_70 = &stack0xfffffffc;
              uVar11 = AsEFatura_WolvoxU_GetIstisnaT();
              puVar2 = local_70;
              local_70._0_2_ = 0xff7;
              local_70._2_2_ = 0x18c;
              piVar13 = (int *)TDataSet_FieldByName(uVar11,L"aciklama",puVar2);
              local_70._0_2_ = 0xfff;
              local_70._2_2_ = 0x18c;
              (**(code **)(*piVar13 + 0x74))(piVar13,&local_34);
            }
          }
        }
        local_70._0_2_ = 0x100a;
        local_70._2_2_ = 0x18c;
        cVar9 = TAsEFatura_Wolvox_IsExchange(*(undefined4 *)(in_stack_00000004 + -8));
        if (cVar9 == '\0') {
          local_74._0_2_ = 0x10f0;
          local_74._2_2_ = 0x18c;
          local_70._0_2_ = uVar4;
          local_70._2_2_ = uVar6;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x68),
                                        L"KDV_MATRAHI");
          local_74._0_2_ = 0x10f5;
          local_74._2_2_ = 0x18c;
          (**(code **)(*piVar13 + 0x5c))();
          local_7c = SUB102(in_ST6,0);
          uStack_7a = (undefined2)((unkuint10)in_ST6 >> 0x10);
          local_78._0_2_ = (undefined2)((unkuint10)in_ST6 >> 0x20);
          local_78._2_2_ = (undefined2)((unkuint10)in_ST6 >> 0x30);
          local_74._0_2_ = (undefined2)((unkuint10)in_ST6 >> 0x40);
          uStack_80 = 0x110f;
          uStack_7e = 0x18c;
          fVar29 = fVar26;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x68),
                                        L"KDV_TUTARI");
          uStack_80 = 0x1114;
          uStack_7e = 0x18c;
          in_ST6 = fVar31;
          fVar31 = fVar22;
          (**(code **)(*piVar13 + 0x5c))();
          uStack_88 = SUB102(fVar30,0);
          uStack_86 = (undefined2)((unkuint10)fVar30 >> 0x10);
          uStack_84._0_2_ = (undefined2)((unkuint10)fVar30 >> 0x20);
          uStack_84._2_2_ = (undefined2)((unkuint10)fVar30 >> 0x30);
          uStack_80 = (undefined2)((unkuint10)fVar30 >> 0x40);
          local_8c = 
          L"ႋ勿荜\xf4c4㳛鬤䖋僔䖋僐꒹豖먁嚼ƌ쀳䗨ｿ姿䖋謈\xf840䂋\xe868檆ﻕ䖋謈\xf840䂋聨ꖸ"
          ;
          fVar22 = fVar29;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x68),
                                        L"KDV_ORANI");
          local_8c = (wchar_t *)0x18c1133;
          fVar30 = fVar32;
          (**(code **)(*piVar13 + 0x5c))();
          local_64._0_2_ = SUB102(fVar28,0);
          local_64._2_2_ = (undefined2)((unkuint10)fVar28 >> 0x10);
          local_60._0_2_ = (undefined2)((unkuint10)fVar28 >> 0x20);
          local_60._2_2_ = (undefined2)((unkuint10)fVar28 >> 0x30);
          local_5c._0_2_ = (undefined2)((unkuint10)fVar28 >> 0x40);
          local_68 = local_30;
          local_6c._0_2_ = (undefined2)local_34;
          local_6c._2_2_ = (undefined2)((uint)local_34 >> 0x10);
          local_70._0_2_ = 0x1153;
          local_70._2_2_ = 0x18c;
          fVar23 = fVar22;
          AsEFatura_WolvoxU_AddTaxTotal(0,&DAT_018c56bc,L"0015");
        }
        else {
          local_74._0_2_ = 0x1029;
          local_74._2_2_ = 0x18c;
          local_70._0_2_ = uVar4;
          local_70._2_2_ = uVar6;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x68),
                                        L"KDV_MATRAHI");
          local_74._0_2_ = 0x102e;
          local_74._2_2_ = 0x18c;
          (**(code **)(*piVar13 + 0x5c))();
          local_198 = (double)in_ST6;
          local_74._0_2_ = 0x1048;
          local_74._2_2_ = 0x18c;
          fVar23 = fVar26;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x70),
                                        L"DOVIZ_SATIS");
          local_74._0_2_ = 0x104d;
          local_74._2_2_ = 0x18c;
          in_ST6 = fVar25;
          fVar25 = fVar26;
          (**(code **)(*piVar13 + 0x5c))();
          fVar30 = (float10)local_198 / fVar30;
          local_7c = SUB102(fVar30,0);
          uStack_7a = (undefined2)((unkuint10)fVar30 >> 0x10);
          local_78._0_2_ = (undefined2)((unkuint10)fVar30 >> 0x20);
          local_78._2_2_ = (undefined2)((unkuint10)fVar30 >> 0x30);
          local_74._0_2_ = (undefined2)((unkuint10)fVar30 >> 0x40);
          uStack_80 = 0x106d;
          uStack_7e = 0x18c;
          fVar26 = fVar23;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x68),
                                        L"KDV_TUTARI");
          uStack_80 = 0x1072;
          uStack_7e = 0x18c;
          fVar30 = fVar22;
          (**(code **)(*piVar13 + 0x5c))();
          local_2a0 = (double)fVar28;
          uStack_80 = 0x108c;
          uStack_7e = 0x18c;
          fVar29 = fVar26;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x70),
                                        L"DOVIZ_SATIS");
          uStack_80 = 0x1091;
          uStack_7e = 0x18c;
          (**(code **)(*piVar13 + 0x5c))();
          fVar31 = (float10)local_2a0 / fVar31;
          uStack_88 = SUB102(fVar31,0);
          uStack_86 = (undefined2)((unkuint10)fVar31 >> 0x10);
          uStack_84._0_2_ = (undefined2)((unkuint10)fVar31 >> 0x20);
          uStack_84._2_2_ = (undefined2)((unkuint10)fVar31 >> 0x30);
          uStack_80 = (undefined2)((unkuint10)fVar31 >> 0x40);
          local_8c = (wchar_t *)0x18c10b1;
          fVar22 = fVar29;
          piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x68),
                                        L"KDV_ORANI");
          local_8c = (wchar_t *)0x18c10b6;
          fVar31 = fVar23;
          (**(code **)(*piVar13 + 0x5c))();
          local_64._0_2_ = SUB102(fVar32,0);
          local_64._2_2_ = (undefined2)((unkuint10)fVar32 >> 0x10);
          local_60._0_2_ = (undefined2)((unkuint10)fVar32 >> 0x20);
          local_60._2_2_ = (undefined2)((unkuint10)fVar32 >> 0x30);
          local_5c._0_2_ = (undefined2)((unkuint10)fVar32 >> 0x40);
          local_68 = local_30;
          local_6c._0_2_ = (undefined2)local_34;
          local_6c._2_2_ = (undefined2)((uint)local_34 >> 0x10);
          local_70._0_2_ = 0x10d6;
          local_70._2_2_ = 0x18c;
          fVar23 = fVar22;
          AsEFatura_WolvoxU_AddTaxTotal(0,&DAT_018c56bc,L"0015");
        }
        local_6c._0_2_ = 0x1162;
        local_6c._2_2_ = 0x18c;
        TDataSet_Next(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x68));
      }
    }
    else {
      local_8c = (wchar_t *)0x0;
      uStack_88 = 0;
      uStack_86 = 0;
      uStack_84._0_2_ = 0;
      iVar12 = *(int *)(*(int *)(*(int *)(*(int *)(in_stack_00000004 + -8) + 0x11c) + 0x34) + 8);
      if (-1 < iVar12 + -1) {
        iVar18 = 0;
        local_f8 = iVar12;
        do {
          local_54._0_2_ = 0x6b0;
          local_54._2_2_ = 0x18c;
          iVar12 = TFaturaHareket__GetItem(*(undefined4 *)
                                 (*(int *)(*(int *)(in_stack_00000004 + -8) + 0x11c) + 0x34),iVar18)
          ;
          iVar12 = *(int *)(*(int *)(iVar12 + 0xb0) + 8);
          if (-1 < iVar12 + -1) {
            iVar17 = 0;
            do {
              local_28 = in_stack_00000004;
              local_2c = L"肋°";
              iVar15 = TFaturaHareket__GetItem(*(undefined4 *)
                                     (*(int *)(*(int *)(in_stack_00000004 + -8) + 0x11c) + 0x34),
                                    iVar18);
              local_2c = L"뜏ၐｒ౰烿謈ࡅ䂋诸ᲀ\x01謀㑀횋\xefe8Á謀낀";
              iVar15 = TVergi__GetItem(*(undefined4 *)(iVar15 + 0xb0),iVar17);
              local_2c = (wchar_t *)(uint)*(ushort *)(iVar15 + 0x10);
              local_30 = *(wchar_t **)(iVar15 + 0xc);
              local_34 = *(int *)(iVar15 + 8);
              local_38 = L"肋°";
              iVar15 = TFaturaHareket__GetItem(*(undefined4 *)
                                     (*(int *)(*(int *)(in_stack_00000004 + -8) + 0x11c) + 0x34),
                                    iVar18);
              local_38 = L"뜏⁐ｒᱰ烿謘ࡅ䂋诸ᲀ\x01謀㑀횋쇨Á謀낀";
              iVar15 = TVergi__GetItem(*(undefined4 *)(iVar15 + 0xb0),iVar17);
              local_38 = (wchar_t *)(uint)*(ushort *)(iVar15 + 0x20);
              local_3c = (undefined2)*(undefined4 *)(iVar15 + 0x1c);
              uStack_3a = (undefined2)((uint)*(undefined4 *)(iVar15 + 0x1c) >> 0x10);
              local_40 = *(undefined4 **)(iVar15 + 0x18);
              local_44 = 0x18c073b;
              iVar15 = TFaturaHareket__GetItem(*(undefined4 *)
                                     (*(int *)(*(int *)(in_stack_00000004 + -8) + 0x11c) + 0x34),
                                    iVar18);
              local_44 = 0x18c0748;
              iVar15 = TVergi__GetItem(*(undefined4 *)(iVar15 + 0xb0),iVar17);
              local_44 = (uint)*(ushort *)(iVar15 + 0x30);
              local_48 = *(undefined4 **)(iVar15 + 0x2c);
              local_4c = (undefined2)*(undefined4 *)(iVar15 + 0x28);
              uStack_4a = (undefined2)((uint)*(undefined4 *)(iVar15 + 0x28) >> 0x10);
              local_50._0_2_ = 0;
              local_50._2_2_ = 0;
              local_54._0_2_ = 0;
              local_54._2_2_ = 0;
              local_58._0_2_ = 0x768;
              local_58._2_2_ = 0x18c;
              AsEFatura_WolvoxU_AddTaxTotal(0,&DAT_018c56bc,L"0015");
              uVar11 = CONCAT22(local_54._2_2_,(undefined2)local_54);
              local_54._0_2_ = 0x77f;
              local_54._2_2_ = 0x18c;
              iVar15 = TFaturaHareket__GetItem(*(undefined4 *)
                                     (*(int *)(*(int *)(in_stack_00000004 + -8) + 0x11c) + 0x34),
                                    iVar18,uVar11);
              local_54._0_2_ = 0x78c;
              local_54._2_2_ = 0x18c;
              iVar15 = TVergi__GetItem(*(undefined4 *)(iVar15 + 0xb0),iVar17);
              fVar29 = (float10)CONCAT28((undefined2)uStack_84,
                                         CONCAT26(uStack_86,CONCAT24(uStack_88,local_8c))) +
                       *(float10 *)(iVar15 + 0x18);
              local_8c = SUB104(fVar29,0);
              uStack_88 = (undefined2)((unkuint10)fVar29 >> 0x20);
              uStack_86 = (undefined2)((unkuint10)fVar29 >> 0x30);
              uStack_84._0_2_ = (undefined2)((unkuint10)fVar29 >> 0x40);
              iVar17 = iVar17 + 1;
              iVar12 = iVar12 + -1;
              fVar29 = fVar26;
              fVar22 = fVar26;
            } while (iVar12 != 0);
          }
          iVar18 = iVar18 + 1;
          local_f8 = local_f8 + -1;
        } while (local_f8 != 0);
      }
      local_54._0_2_ = (undefined2)uStack_84;
      local_54._2_2_ = 0;
      local_58._0_2_ = uStack_88;
      local_58._2_2_ = uStack_86;
      local_5c._0_2_ = SUB42(local_8c,0);
      local_5c._2_2_ = (short)((uint)local_8c >> 0x10);
      local_60._0_2_ = 0x4000;
      local_60._2_2_ = 0;
      local_64._0_2_ = 0;
      local_64._2_2_ = 0x8000;
      local_68 = (wchar_t *)0x0;
      local_6c._0_2_ = 0x7e0;
      local_6c._2_2_ = 0x18c;
      TAsGenelCmp_SayiYuvarla(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),0);
      *(float10 *)(iVar16 + 0x40) = in_ST5;
      fVar23 = fVar22;
    }
    in_ST5 = fVar30;
    fVar28 = fVar31;
    fVar32 = fVar29;
    if (*(char *)(iVar16 + 0x118) == '\0') {
      local_6c._0_2_ = 0x1199;
      local_6c._2_2_ = 0x18c;
      iVar12 = (**(code **)(**(int **)(*(int *)(in_stack_00000004 + -8) + 0x88) + 0x14))();
      in_ST5 = fVar30;
      fVar28 = fVar31;
      fVar32 = fVar29;
      if (-1 < iVar12 + -1) {
        local_90 = 0;
        fVar27 = in_ST6;
        fVar24 = fVar25;
        fVar33 = fVar26;
        fVar35 = fVar22;
        local_f8 = iVar12;
        do {
          fVar22 = fVar23;
          fVar26 = fVar29;
          fVar25 = fVar31;
          in_ST5 = fVar24;
          in_ST6 = fVar30;
          local_6c._0_2_ = 0;
          local_6c._2_2_ = 0;
          local_70._0_2_ = 0x11d8;
          local_70._2_2_ = 0x18c;
          TStrings_GetName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x88),local_90,&local_8ac)
          ;
          local_70._0_2_ = 0x11e9;
          local_70._2_2_ = 0x18c;
          Variants__VarFromUStr(local_8a8,local_8ac);
          local_70 = local_8a8;
          local_78._0_2_ = 0x11f6;
          local_78._2_2_ = 0x18c;
          local_74 = &stack0xfffffffc;
          piVar13 = (int *)AsEFatura_WolvoxU_GetIstisnaT();
          puVar2 = local_70;
          local_70._0_2_ = 0x1205;
          local_70._2_2_ = 0x18c;
          (**(code **)(*piVar13 + 0x298))(piVar13,&DAT_018c56d4,puVar2);
          local_74._0_2_ = 0x1226;
          local_74._2_2_ = 0x18c;
          local_70._0_2_ = uVar4;
          local_70._2_2_ = uVar6;
          TStrings_GetValueFromIndex(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x88),local_90,&local_8b0)
          ;
          local_74._0_2_ = 0x1231;
          local_74._2_2_ = 0x18c;
          SysUtils_StrToFloat(local_8b0);
          local_7c = SUB102(fVar27,0);
          uStack_7a = (undefined2)((unkuint10)fVar27 >> 0x10);
          local_78._0_2_ = (undefined2)((unkuint10)fVar27 >> 0x20);
          local_78._2_2_ = (undefined2)((unkuint10)fVar27 >> 0x30);
          local_74._0_2_ = (undefined2)((unkuint10)fVar27 >> 0x40);
          uStack_80 = 0;
          uStack_7e = 0;
          uStack_84._0_2_ = 0;
          uStack_84._2_2_ = 0;
          uStack_88 = 0;
          uStack_86 = 0;
          local_8c = (wchar_t *)0x0;
          local_90 = 0;
          local_94 = 0;
          uStack_92 = 0;
          uStack_98 = (undefined *)0x18c1261;
          fVar23 = fVar22;
          TStrings_GetName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x88),0,&local_8b4);
          uStack_98 = (undefined *)local_8b4;
          uStack_a0 = 0x126e;
          uStack_9e = 0x18c;
          local_9c = &stack0xfffffffc;
          uVar11 = AsEFatura_WolvoxU_GetIstisnaT();
          puVar2 = local_9c;
          local_9c = (undefined1 *)0x18c1279;
          piVar13 = (int *)TDataSet_FieldByName(uVar11,L"aciklama",puVar2);
          local_9c = (undefined1 *)0x18c1284;
          (**(code **)(*piVar13 + 0x74))(piVar13,local_8b8);
          local_6c._0_2_ = local_8b8._0_2_;
          local_6c._2_2_ = local_8b8._2_2_;
          local_70._0_2_ = 0x129c;
          local_70._2_2_ = 0x18c;
          AsEFatura_WolvoxU_AddTaxTotal(0,&DAT_018c56bc,L"0015");
          local_90 = local_90 + 1;
          local_f8 = local_f8 + -1;
          fVar27 = in_ST6;
          fVar30 = in_ST5;
          fVar24 = fVar25;
          fVar28 = fVar33;
          fVar31 = fVar33;
          fVar33 = fVar26;
          fVar32 = fVar35;
          fVar29 = fVar35;
          fVar35 = fVar22;
        } while (local_f8 != 0);
      }
    }
    fVar29 = fVar23;
    fVar31 = fVar32;
    fVar30 = fVar28;
    local_6c._0_2_ = 0x12c2;
    local_6c._2_2_ = 0x18c;
    piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                  L"TEVKIFAT_TUTARI_KPB");
    local_6c._0_2_ = 0x12c7;
    local_6c._2_2_ = 0x18c;
    (**(code **)(*piVar13 + 0x5c))();
    fVar23 = fVar25;
    fVar28 = fVar26;
    fVar32 = fVar22;
    fVar27 = fVar29;
    if ((float10)0.0 < in_ST6) {
      local_54._0_2_ = 0x12e2;
      local_54._2_2_ = 0x18c;
      fVar23 = fVar29;
      cVar9 = TAsEFatura_Wolvox_IsExchange(*(undefined4 *)(in_stack_00000004 + -8));
      if (cVar9 == '\0') {
        local_54._0_2_ = 0x131a;
        local_54._2_2_ = 0x18c;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                      L"TEVKIFAT_TUTARI_KPB");
        local_54._0_2_ = 0x131f;
        local_54._2_2_ = 0x18c;
        (**(code **)(*piVar13 + 0x5c))();
        local_8c = SUB104(in_ST5,0);
        uStack_88 = (undefined2)((unkuint10)in_ST5 >> 0x20);
        uStack_86 = (undefined2)((unkuint10)in_ST5 >> 0x30);
        uStack_84._0_2_ = (undefined2)((unkuint10)in_ST5 >> 0x40);
      }
      else {
        local_54._0_2_ = 0x12f9;
        local_54._2_2_ = 0x18c;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                      L"TEVKIFAT_TUTARI_DVZ");
        local_54._0_2_ = 0x12fe;
        local_54._2_2_ = 0x18c;
        (**(code **)(*piVar13 + 0x5c))();
        local_8c = SUB104(in_ST5,0);
        uStack_88 = (undefined2)((unkuint10)in_ST5 >> 0x20);
        uStack_86 = (undefined2)((unkuint10)in_ST5 >> 0x30);
        uStack_84._0_2_ = (undefined2)((unkuint10)in_ST5 >> 0x40);
      }
      *(wchar_t **)(iVar16 + 0x50) = local_8c;
      *(uint *)(iVar16 + 0x54) = CONCAT22(uStack_86,uStack_88);
      *(undefined2 *)(iVar16 + 0x58) = (undefined2)uStack_84;
      local_54._0_2_ = 0x1354;
      local_54._2_2_ = 0x18c;
      fVar28 = fVar23;
      local_fc = (int *)TEFaturaTev__GetEnumerator(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x8c));
      local_58._0_2_ = 0x1404;
      local_58._2_2_ = 0x18c;
      local_5c._0_2_ = (undefined2)*in_FS_OFFSET;
      local_5c._2_2_ = (short)((uint)*in_FS_OFFSET >> 0x10);
      *in_FS_OFFSET = &local_5c;
      local_54 = (wchar_t **)&stack0xfffffffc;
      while( true ) {
        local_60._0_2_ = 0x13dc;
        local_60._2_2_ = 0x18c;
        cVar9 = TEnumerator_MoveNext(local_fc);
        if (cVar9 == '\0') break;
        local_60._0_2_ = 0x1375;
        local_60._2_2_ = 0x18c;
        iVar16 = TEnumerator_GetCurrent(local_fc);
        local_64._0_2_ = *(undefined2 *)(iVar16 + 0x28);
        local_64._2_2_ = 0;
        local_68 = *(wchar_t **)(iVar16 + 0x24);
        local_6c._0_2_ = (undefined2)*(undefined4 *)(iVar16 + 0x20);
        local_6c._2_2_ = (undefined2)((uint)*(undefined4 *)(iVar16 + 0x20) >> 0x10);
        local_70._0_2_ = 0x4000;
        local_70._2_2_ = 0;
        local_74._0_2_ = 0;
        local_74._2_2_ = 0x8000;
        local_78._0_2_ = 0;
        local_78._2_2_ = 0;
        local_7c = 0x13a2;
        uStack_7a = 0x18c;
        local_60._0_2_ = uVar4;
        local_60._2_2_ = uVar6;
        TAsGenelCmp_SayiYuvarla(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),0);
        uStack_84._0_2_ = SUB102(fVar25,0);
        uStack_84._2_2_ = (undefined2)((unkuint10)fVar25 >> 0x10);
        uStack_80 = (undefined2)((unkuint10)fVar25 >> 0x20);
        uStack_7e = (undefined2)((unkuint10)fVar25 >> 0x30);
        local_7c = (undefined2)((unkuint10)fVar25 >> 0x40);
        uStack_88 = *(undefined2 *)(iVar16 + 0x38);
        uStack_86 = 0;
        local_8c = *(wchar_t **)(iVar16 + 0x34);
        local_90 = *(int *)(iVar16 + 0x30);
        local_94 = *(undefined2 *)(iVar16 + 0x18);
        uStack_92 = 0;
        uStack_98 = *(undefined **)(iVar16 + 0x14);
        local_9c = *(undefined1 **)(iVar16 + 0x10);
        uStack_a0 = 0;
        uStack_9e = 0;
        uStack_a4 = 0;
        uStack_a2 = 0;
        uStack_a8._0_2_ = 0x13d0;
        uStack_a8._2_2_ = 0x18c;
        fVar32 = fVar28;
        AsEFatura_WolvoxU_AddTaxTotal(CONCAT31((uint3)(byte)((ushort)local_94 >> 8),1),*(undefined4 *)(iVar16 + 8),
                     *(undefined4 *)(iVar16 + 4));
        fVar25 = fVar30;
        fVar30 = fVar26;
        fVar26 = fVar31;
        fVar31 = fVar22;
        fVar22 = fVar29;
        fVar29 = fVar23;
        fVar23 = fVar28;
        fVar28 = fVar32;
      }
      *in_FS_OFFSET = CONCAT22(local_5c._2_2_,(undefined2)local_5c);
      local_54._0_2_ = 0x14b0;
      local_54._2_2_ = 0x18c;
      if (local_fc != (int *)0x0) {
        local_58._0_2_ = 0x1403;
        local_58._2_2_ = 0x18c;
        (**(code **)(*local_fc + -4))
                  (local_fc,CONCAT31((int3)(CONCAT22(local_5c._2_2_,(undefined2)local_5c) >> 8),1));
      }
      return;
    }
  }
  local_54._0_2_ = 0x14c1;
  local_54._2_2_ = 0x18c;
  TDataSet_First(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xdc));
  while (iVar12 = *(int *)(*(int *)(in_stack_00000004 + -8) + 0xdc),
        *(char *)(iVar12 + 0xa5) == '\0') {
    local_54._0_2_ = 0x14d5;
    local_54._2_2_ = 0x18c;
    piVar13 = (int *)TDataSet_FieldByName(iVar12,L"INT_KESINTI_KODU");
    local_54._0_2_ = 0x14dd;
    local_54._2_2_ = 0x18c;
    (**(code **)(*piVar13 + 0x74))(piVar13,&local_20);
    local_54._0_2_ = 0x14f3;
    local_54._2_2_ = 0x18c;
    piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xdc),
                                  L"KAYNAK_FIYAT_FIELD_2");
    local_54._0_2_ = 0x14fe;
    local_54._2_2_ = 0x18c;
    (**(code **)(*piVar13 + 0x74))(piVar13,&local_8bc);
    local_54._0_2_ = 0x1512;
    local_54._2_2_ = 0x18c;
    piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),local_8bc
                                 );
    local_54._0_2_ = 0x1517;
    local_54._2_2_ = 0x18c;
    (**(code **)(*piVar13 + 0x5c))();
    local_ac = SUB104(in_ST5,0);
    uStack_a8._0_2_ = (undefined2)((unkuint10)in_ST5 >> 0x20);
    uStack_a8._2_2_ = (undefined2)((unkuint10)in_ST5 >> 0x30);
    uStack_a4 = (undefined2)((unkuint10)in_ST5 >> 0x40);
    local_54._0_2_ = 0x1534;
    local_54._2_2_ = 0x18c;
    fVar26 = fVar27;
    piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xdc),
                                  L"KAYNAK_FIYAT_FIELD_1");
    local_54._0_2_ = 0x153f;
    local_54._2_2_ = 0x18c;
    (**(code **)(*piVar13 + 0x74))(piVar13,&local_8c0);
    local_54._0_2_ = 0x1553;
    local_54._2_2_ = 0x18c;
    piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),local_8c0
                                 );
    local_54._0_2_ = 0x1558;
    local_54._2_2_ = 0x18c;
    in_ST5 = fVar30;
    fVar30 = fVar31;
    fVar31 = fVar29;
    fVar29 = fVar26;
    (**(code **)(*piVar13 + 0x5c))();
    local_bc = SUB104(fVar23,0);
    uStack_b8 = (undefined2)((unkuint10)fVar23 >> 0x20);
    uStack_b6 = (undefined2)((unkuint10)fVar23 >> 0x30);
    uStack_b4._0_2_ = (undefined2)((unkuint10)fVar23 >> 0x40);
    fVar26 = (float10)CONCAT28(uStack_a4,
                               CONCAT26(uStack_a8._2_2_,CONCAT24((undefined2)uStack_a8,local_ac)));
    bVar20 = fVar26 == (float10)0.0;
    if (fVar26 <= (float10)0.0) {
      local_54._0_2_ = 0x1626;
      local_54._2_2_ = 0x18c;
      fVar26 = fVar29;
      System__UStrEqual(local_20,L"0003");
      if (((bVar20) && (*(char *)(iVar16 + 0x88) == '\x03')) && (*(char *)(iVar16 + 0xec) != '\0'))
      {
        local_54._0_2_ = 0x1653;
        local_54._2_2_ = 0x18c;
        cVar9 = TAsEFatura_Wolvox_IsExchange(*(undefined4 *)(in_stack_00000004 + -8));
        if (cVar9 != '\0') {
          local_bc = (wchar_t *)0x0;
          uStack_b8 = 0;
          uStack_b6 = 0;
          uStack_b4._0_2_ = 0;
        }
        local_58._0_2_ = 0;
        local_58._2_2_ = 0;
        local_5c._0_2_ = 0;
        local_5c._2_2_ = 0;
        local_60._0_2_ = 0;
        local_60._2_2_ = 0;
        local_64._0_2_ = (undefined2)uStack_b4;
        local_64._2_2_ = 0;
        local_68 = (wchar_t *)CONCAT22(uStack_b6,uStack_b8);
        local_6c._0_2_ = SUB42(local_bc,0);
        local_6c._2_2_ = (undefined2)((uint)local_bc >> 0x10);
        local_70._0_2_ = uStack_a4;
        local_70._2_2_ = 0;
        local_74._0_2_ = (undefined2)uStack_a8;
        local_74._2_2_ = uStack_a8._2_2_;
        local_78._0_2_ = SUB42(local_ac,0);
        local_78._2_2_ = (undefined2)((uint)local_ac >> 0x10);
        local_7c = 0;
        uStack_7a = 0;
        uStack_80 = 0;
        uStack_7e = 0;
        uStack_84._0_2_ = 0x16b1;
        uStack_84._2_2_ = 0x18c;
        local_54._0_2_ = uVar4;
        local_54._2_2_ = uVar6;
        iVar12 = AsEFatura_WolvoxU_AddTaxTotal(0,&DAT_018c5900,local_20);
        if (iVar12 != 0) {
          *(undefined1 *)(iVar12 + 0x50) = 2;
        }
      }
    }
    else {
      local_54._0_2_ = 0x1580;
      local_54._2_2_ = 0x18c;
      cVar9 = TAsEFatura_Wolvox_IsExchange(*(undefined4 *)(in_stack_00000004 + -8));
      if (cVar9 != '\0') {
        local_54._0_2_ = 0x1597;
        local_54._2_2_ = 0x18c;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x70),
                                      L"DOVIZ_SATIS");
        local_54._0_2_ = 0x159c;
        local_54._2_2_ = 0x18c;
        (**(code **)(*piVar13 + 0x5c))();
        in_ST5 = (float10)CONCAT28((undefined2)uStack_b4,
                                   CONCAT26(uStack_b6,CONCAT24(uStack_b8,local_bc))) / in_ST5;
        local_bc = SUB104(in_ST5,0);
        uStack_b8 = (undefined2)((unkuint10)in_ST5 >> 0x20);
        uStack_b6 = (undefined2)((unkuint10)in_ST5 >> 0x30);
        uStack_b4._0_2_ = (undefined2)((unkuint10)in_ST5 >> 0x40);
        in_ST5 = fVar28;
        fVar28 = fVar30;
        fVar30 = fVar32;
        fVar32 = fVar31;
        fVar31 = fVar27;
        fVar27 = fVar29;
      }
      fVar26 = ((float10)CONCAT28((undefined2)uStack_b4,
                                  CONCAT26(uStack_b6,CONCAT24(uStack_b8,local_bc))) /
               (float10)CONCAT28(uStack_a4,
                                 CONCAT26(uStack_a8._2_2_,CONCAT24((undefined2)uStack_a8,local_ac)))
               ) * (float10)100.0;
      local_60._0_2_ = SUB102(fVar26,0);
      local_60._2_2_ = (undefined2)((unkuint10)fVar26 >> 0x10);
      local_5c._0_2_ = (undefined2)((unkuint10)fVar26 >> 0x20);
      local_5c._2_2_ = (short)((unkuint10)fVar26 >> 0x30);
      local_58._0_2_ = (short)((unkuint10)fVar26 >> 0x40);
      local_64._0_2_ = (undefined2)uStack_b4;
      local_64._2_2_ = 0;
      local_68 = (wchar_t *)CONCAT22(uStack_b6,uStack_b8);
      local_6c._0_2_ = SUB42(local_bc,0);
      local_6c._2_2_ = (undefined2)((uint)local_bc >> 0x10);
      local_70._0_2_ = uStack_a4;
      local_70._2_2_ = 0;
      local_74._0_2_ = (undefined2)uStack_a8;
      local_74._2_2_ = uStack_a8._2_2_;
      local_78._0_2_ = SUB42(local_ac,0);
      local_78._2_2_ = (undefined2)((uint)local_ac >> 0x10);
      local_7c = 0;
      uStack_7a = 0;
      uStack_80 = 0;
      uStack_7e = 0;
      uStack_84._0_2_ = 0x1605;
      uStack_84._2_2_ = 0x18c;
      fVar29 = fVar27;
      fVar26 = fVar27;
      local_54._0_2_ = uVar4;
      local_54._2_2_ = uVar6;
      iVar12 = AsEFatura_WolvoxU_AddTaxTotal(0,&DAT_018c5900,local_20);
      if (iVar12 != 0) {
        *(undefined1 *)(iVar12 + 0x50) = 2;
      }
    }
    local_54._0_2_ = 0x16cd;
    local_54._2_2_ = 0x18c;
    TDataSet_Next(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xdc));
    fVar23 = fVar28;
    fVar28 = fVar32;
    fVar32 = fVar27;
    fVar27 = fVar26;
  }
  iVar12 = *(int *)(iVar16 + 0xa8);
  local_54._0_2_ = 0x1702;
  local_54._2_2_ = 0x18c;
  uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x54),&DAT_018c6b3c);
  local_54._0_2_ = 0x170d;
  local_54._2_2_ = 0x18c;
  TMyField_GetAsString(uVar11,&local_8c4);
  local_54._0_2_ = 0x171b;
  local_54._2_2_ = 0x18c;
  System__UStrAsg(iVar12 + 100,local_8c4);
  local_54._0_2_ = 0x172e;
  local_54._2_2_ = 0x18c;
  uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x54),L"VERGI_NO");
  local_54._0_2_ = 0x1739;
  local_54._2_2_ = 0x18c;
  TMyField_GetAsString(uVar11,&local_8c8);
  local_54._0_2_ = 0x1747;
  local_54._2_2_ = 0x18c;
  System__UStrAsg(iVar12 + 0x5c,local_8c8);
  local_54._0_2_ = 0x175a;
  local_54._2_2_ = 0x18c;
  uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x54),L"VERGI_DAIRESI");
  local_54._0_2_ = 0x1765;
  local_54._2_2_ = 0x18c;
  TMyField_GetAsString(uVar11,&local_8cc);
  local_54._0_2_ = 0x1773;
  local_54._2_2_ = 0x18c;
  System__UStrAsg(iVar12 + 0x58,local_8cc);
  local_54._0_2_ = 0x1786;
  local_54._2_2_ = 0x18c;
  uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x54),L"TC_KIMLIK_NO");
  local_54._0_2_ = 0x1791;
  local_54._2_2_ = 0x18c;
  TMyField_GetAsString(uVar11,&local_8d0);
  local_54._0_2_ = 0x179f;
  local_54._2_2_ = 0x18c;
  System__UStrAsg(iVar12 + 0x60,local_8d0);
  local_54._0_2_ = 0x17b2;
  local_54._2_2_ = 0x18c;
  uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x54),L"TICARI_UNVANI");
  local_54._0_2_ = 0x17bd;
  local_54._2_2_ = 0x18c;
  TMyField_GetAsString(uVar11,&local_8d4);
  local_54._0_2_ = 0x17cb;
  local_54._2_2_ = 0x18c;
  System__UStrAsg(iVar12 + 0x10,local_8d4);
  local_54 = (wchar_t **)&local_8d8;
  local_58._0_2_ = 0x17e5;
  local_58._2_2_ = 0x18c;
  uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x54),L"YETKILISI");
  local_58._0_2_ = 0x17f0;
  local_58._2_2_ = 0x18c;
  TMyField_GetAsString(uVar11,&local_8dc);
  local_58._0_2_ = 0x1808;
  local_58._2_2_ = 0x18c;
  TAsGenelCmp_AdSoyadAyir(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),local_8dc,
               CONCAT22(extraout_var,1));
  local_58._0_2_ = 0x1816;
  local_58._2_2_ = 0x18c;
  System__UStrAsg(iVar12 + 8,local_8d8);
  local_58 = &local_8e0;
  local_5c._0_2_ = 0x1830;
  local_5c._2_2_ = 0x18c;
  uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x54),L"YETKILISI");
  local_5c._0_2_ = 0x183b;
  local_5c._2_2_ = 0x18c;
  TMyField_GetAsString(uVar11,&local_8e4);
  local_5c._0_2_ = 0x1853;
  local_5c._2_2_ = 0x18c;
  TAsGenelCmp_AdSoyadAyir(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),local_8e4,
               CONCAT22(extraout_var_00,2));
  local_5c._0_2_ = 0x1861;
  local_5c._2_2_ = 0x18c;
  System__UStrAsg(iVar12 + 0xc,local_8e0);
  local_5c._0_2_ = 0x1874;
  local_5c._2_2_ = 0x18c;
  uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x54),&DAT_018c6c08);
  local_5c._0_2_ = 0x187f;
  local_5c._2_2_ = 0x18c;
  TMyField_GetAsString(uVar11,&local_8e8);
  local_5c._0_2_ = 0x188d;
  local_5c._2_2_ = 0x18c;
  System__UStrAsg(iVar12 + 0x30,local_8e8);
  local_5c._0_2_ = 0x18a0;
  local_5c._2_2_ = 0x18c;
  uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x54),L"ILCESI");
  local_5c._0_2_ = 0x18ab;
  local_5c._2_2_ = 0x18c;
  TMyField_GetAsString(uVar11,&local_8ec);
  local_5c._0_2_ = 0x18b9;
  local_5c._2_2_ = 0x18c;
  System__UStrAsg(iVar12 + 0x34,local_8ec);
  local_5c._0_2_ = 0x18cc;
  local_5c._2_2_ = 0x18c;
  uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x54),L"TEL1");
  local_5c._0_2_ = 0x18d7;
  local_5c._2_2_ = 0x18c;
  TMyField_GetAsString(uVar11,&local_8f0);
  local_5c._0_2_ = 0x18e5;
  local_5c._2_2_ = 0x18c;
  System__UStrAsg(iVar12 + 0x68,local_8f0);
  local_5c._0_2_ = 0x18f8;
  local_5c._2_2_ = 0x18c;
  uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x54),&DAT_018c6c50);
  local_5c._0_2_ = 0x1903;
  local_5c._2_2_ = 0x18c;
  TMyField_GetAsString(uVar11,&local_8f4);
  local_5c._0_2_ = 0x1911;
  local_5c._2_2_ = 0x18c;
  System__UStrAsg(iVar12 + 0x6c,local_8f4);
  local_5c._0_2_ = 0x1924;
  local_5c._2_2_ = 0x18c;
  uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x54),L"EMAIL");
  local_5c._0_2_ = 0x192f;
  local_5c._2_2_ = 0x18c;
  TMyField_GetAsString(uVar11,&local_8f8);
  local_5c._0_2_ = 0x193d;
  local_5c._2_2_ = 0x18c;
  System__UStrAsg(iVar12 + 0x70,local_8f8);
  local_5c._0_2_ = 0x1950;
  local_5c._2_2_ = 0x18c;
  uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x54),L"ADR_CADDE");
  local_5c._0_2_ = 0x195b;
  local_5c._2_2_ = 0x18c;
  TMyField_GetAsString(uVar11,&local_8fc);
  local_5c._0_2_ = 0x1969;
  local_5c._2_2_ = 0x18c;
  System__UStrAsg(iVar12 + 0x3c,local_8fc);
  local_5c._0_2_ = 0x197c;
  local_5c._2_2_ = 0x18c;
  uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x54),L"ADR_KAPI_NO");
  local_5c._0_2_ = 0x1987;
  local_5c._2_2_ = 0x18c;
  TMyField_GetAsString(uVar11,&local_900);
  local_5c._0_2_ = 0x1995;
  local_5c._2_2_ = 0x18c;
  System__UStrAsg(iVar12 + 0x38,local_900);
  local_5c._0_2_ = 0x19a8;
  local_5c._2_2_ = 0x18c;
  uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x54),L"ADR_BINA_NO");
  local_5c._0_2_ = 0x19b3;
  local_5c._2_2_ = 0x18c;
  TMyField_GetAsString(uVar11,&local_904);
  local_5c._0_2_ = 0x19c1;
  local_5c._2_2_ = 0x18c;
  System__UStrAsg(iVar12 + 0x44,local_904);
  local_5c._0_2_ = 0x19d4;
  local_5c._2_2_ = 0x18c;
  uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x54),L"POSTA_KODU");
  local_5c._0_2_ = 0x19df;
  local_5c._2_2_ = 0x18c;
  TMyField_GetAsString(uVar11,&local_908);
  local_5c._0_2_ = 0x19ed;
  local_5c._2_2_ = 0x18c;
  System__UStrAsg(iVar12 + 0x48,local_908);
  local_5c._0_2_ = 0x1a00;
  local_5c._2_2_ = 0x18c;
  uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x54),L"ADR_BINA_ADI");
  local_5c._0_2_ = 0x1a0b;
  local_5c._2_2_ = 0x18c;
  TMyField_GetAsString(uVar11,&local_90c);
  local_5c._0_2_ = 0x1a19;
  local_5c._2_2_ = 0x18c;
  System__UStrAsg(iVar12 + 0x40,local_90c);
  local_5c._0_2_ = 0x1a2c;
  local_5c._2_2_ = 0x18c;
  uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x54),L"ADR_KOY");
  local_5c._0_2_ = 0x1a37;
  local_5c._2_2_ = 0x18c;
  TMyField_GetAsString(uVar11,&local_910);
  local_5c._0_2_ = 0x1a45;
  local_5c._2_2_ = 0x18c;
  System__UStrAsg(iVar12 + 0x4c,local_910);
  local_5c._0_2_ = 0x1a58;
  local_5c._2_2_ = 0x18c;
  uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x54),L"ADR_MAHALLE");
  local_5c._0_2_ = 0x1a63;
  local_5c._2_2_ = 0x18c;
  TMyField_GetAsString(uVar11,&local_914);
  local_5c._0_2_ = 0x1a71;
  local_5c._2_2_ = 0x18c;
  System__UStrAsg(iVar12 + 0x50,local_914);
  local_5c._0_2_ = 0x1a84;
  local_5c._2_2_ = 0x18c;
  uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x54),L"ADR_BLOK_ADI");
  local_5c._0_2_ = 0x1a8f;
  local_5c._2_2_ = 0x18c;
  TMyField_GetAsString(uVar11,&local_918);
  local_5c._0_2_ = 0x1a9d;
  local_5c._2_2_ = 0x18c;
  System__UStrAsg(iVar12 + 0x54,local_918);
  local_5c._0_2_ = 0x1ab0;
  local_5c._2_2_ = 0x18c;
  uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x54),L"MERSIS_NO");
  local_5c._0_2_ = 0x1abb;
  local_5c._2_2_ = 0x18c;
  TMyField_GetAsString(uVar11,&local_91c);
  local_5c._0_2_ = 0x1ac9;
  local_5c._2_2_ = 0x18c;
  System__UStrAsg(iVar12 + 0x74,local_91c);
  local_5c._0_2_ = 0x1adc;
  local_5c._2_2_ = 0x18c;
  uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x54),L"TICARI_SICIL_NO")
  ;
  local_5c._0_2_ = 0x1ae7;
  local_5c._2_2_ = 0x18c;
  TMyField_GetAsString(uVar11,&local_920);
  local_5c._0_2_ = 0x1af5;
  local_5c._2_2_ = 0x18c;
  System__UStrAsg(iVar12 + 0x78,local_920);
  local_5c._0_2_ = 0x1b00;
  local_5c._2_2_ = 0x18c;
  cVar9 = TAsEFatura_Wolvox_GetSenaryo(*(undefined4 *)(in_stack_00000004 + -8));
  if ((byte)(cVar9 - 3U) < 2) {
    iVar12 = *(int *)(iVar16 + 0xa0);
    local_5c._0_2_ = 0x1b20;
    local_5c._2_2_ = 0x18c;
    System__UStrAsg(iVar12 + 0x5c,L"1460415308");
    local_5c._0_2_ = 0x1b2d;
    local_5c._2_2_ = 0x18c;
    System__UStrAsg(iVar12 + 0x58,L"Ulus");
    local_5c._0_2_ = 0x1b3a;
    local_5c._2_2_ = 0x18c;
    System__UStrAsg(iVar12 + 0x10,&DAT_018c6e20);
    local_5c._0_2_ = 0x1b47;
    local_5c._2_2_ = 0x18c;
    System__UStrAsg(iVar12 + 0x2c,&DAT_018c6ea4);
    local_5c._0_2_ = 0x1b54;
    local_5c._2_2_ = 0x18c;
    System__UStrAsg(iVar12 + 0x30,L"Ankara");
    local_5c._0_2_ = 0x1b61;
    local_5c._2_2_ = 0x18c;
    System__UStrAsg(iVar12 + 0x34,&DAT_018c6edc);
    local_5c._0_2_ = 0x1b6e;
    local_5c._2_2_ = 0x18c;
    System__UStrAsg(iVar12 + 0x3c,&DAT_018c6ef8);
    local_5c._0_2_ = 0x1b7b;
    local_5c._2_2_ = 0x18c;
    System__UStrAsg(iVar12 + 0x40,&DAT_018c6f5c);
    iVar12 = *(int *)(iVar16 + 0xa4);
    local_5c._0_2_ = 0x1b97;
    local_5c._2_2_ = 0x18c;
    piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),
                                  L"EFATURA_GERCEK_KISI");
    local_5c._0_2_ = 0x1b9c;
    local_5c._2_2_ = 0x18c;
    iVar18 = (**(code **)(*piVar13 + 100))();
    *(bool *)(iVar12 + 0x28) = iVar18 == 1;
    local_5c = &local_924;
    local_60._0_2_ = 0x1bbd;
    local_60._2_2_ = 0x18c;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),L"ADI_SOYADI");
    local_60._0_2_ = 0x1bc8;
    local_60._2_2_ = 0x18c;
    TMyField_GetAsString(uVar11,&local_928);
    local_60._0_2_ = 0x1be0;
    local_60._2_2_ = 0x18c;
    TAsGenelCmp_AdSoyadAyir(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),local_928,
                 CONCAT22(extraout_var_01,1));
    local_60._0_2_ = 0x1bee;
    local_60._2_2_ = 0x18c;
    System__UStrAsg(iVar12 + 8,local_924);
    local_60 = (undefined1 **)&local_92c;
    local_64._0_2_ = 0x1c08;
    local_64._2_2_ = 0x18c;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),L"ADI_SOYADI");
    local_64._0_2_ = 0x1c13;
    local_64._2_2_ = 0x18c;
    TMyField_GetAsString(uVar11,&local_930);
    local_64._0_2_ = 0x1c2b;
    local_64._2_2_ = 0x18c;
    TAsGenelCmp_AdSoyadAyir(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),local_930,
                 CONCAT22(extraout_var_02,2));
    local_64._0_2_ = 0x1c39;
    local_64._2_2_ = 0x18c;
    System__UStrAsg(iVar12 + 0xc,local_92c);
    local_64._0_2_ = 0x1c4c;
    local_64._2_2_ = 0x18c;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),L"TICARI_UNVANI")
    ;
    local_64._0_2_ = 0x1c57;
    local_64._2_2_ = 0x18c;
    TMyField_GetAsString(uVar11,&local_934);
    local_64._0_2_ = 0x1c65;
    local_64._2_2_ = 0x18c;
    System__UStrAsg(iVar12 + 0x10,local_934);
    local_64._0_2_ = 0x1c78;
    local_64._2_2_ = 0x18c;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),L"EFATURA_UYRUK")
    ;
    local_64._0_2_ = 0x1c83;
    local_64._2_2_ = 0x18c;
    TMyField_GetAsString(uVar11,&local_938);
    local_64._0_2_ = 0x1c91;
    local_64._2_2_ = 0x18c;
    System__UStrAsg(iVar12 + 0x14,local_938);
    local_64._0_2_ = 0x1ca4;
    local_64._2_2_ = 0x18c;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                          L"EFATURA_PASAPORT_NO");
    local_64._0_2_ = 0x1caf;
    local_64._2_2_ = 0x18c;
    TMyField_GetAsString(uVar11,&local_93c);
    local_64._0_2_ = 0x1cbd;
    local_64._2_2_ = 0x18c;
    System__UStrAsg(iVar12 + 0x18,local_93c);
    local_64._0_2_ = 0x1cd0;
    local_64._2_2_ = 0x18c;
    piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                  L"EFATURA_PASAPORT_TARIHI");
    local_64._0_2_ = 0x1cd5;
    local_64._2_2_ = 0x18c;
    fVar26 = fVar23;
    fVar23 = fVar30;
    fVar30 = fVar28;
    fVar28 = fVar31;
    fVar31 = fVar32;
    fVar32 = fVar29;
    fVar29 = fVar27;
    (**(code **)(*piVar13 + 0x54))();
    *(double *)(iVar12 + 0x20) = (double)in_ST5;
    local_64._0_2_ = 0x1cec;
    local_64._2_2_ = 0x18c;
    fVar27 = fVar29;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),L"ULKESI_1");
    local_64._0_2_ = 0x1cf7;
    local_64._2_2_ = 0x18c;
    TMyField_GetAsString(uVar11,&local_940);
    local_64._0_2_ = 0x1d05;
    local_64._2_2_ = 0x18c;
    System__UStrAsg(iVar12 + 0x2c,local_940);
    local_64._0_2_ = 0x1d18;
    local_64._2_2_ = 0x18c;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),L"ILI_1");
    local_64._0_2_ = 0x1d23;
    local_64._2_2_ = 0x18c;
    TMyField_GetAsString(uVar11,&local_944);
    local_64._0_2_ = 0x1d31;
    local_64._2_2_ = 0x18c;
    System__UStrAsg(iVar12 + 0x30,local_944);
    local_64._0_2_ = 0x1d44;
    local_64._2_2_ = 0x18c;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),L"ILCESI_1");
    local_64._0_2_ = 0x1d4f;
    local_64._2_2_ = 0x18c;
    TMyField_GetAsString(uVar11,&local_948);
    local_64._0_2_ = 0x1d5d;
    local_64._2_2_ = 0x18c;
    System__UStrAsg(iVar12 + 0x34,local_948);
    local_64._0_2_ = 0x1d70;
    local_64._2_2_ = 0x18c;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),
                          L"EFATURA_ADR_ICNO");
    local_64._0_2_ = 0x1d7b;
    local_64._2_2_ = 0x18c;
    TMyField_GetAsString(uVar11,&local_94c);
    local_64._0_2_ = 0x1d89;
    local_64._2_2_ = 0x18c;
    System__UStrAsg(iVar12 + 0x38,local_94c);
    local_64._0_2_ = 0x1d9c;
    local_64._2_2_ = 0x18c;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),
                          L"EFATURA_ADR_BINAADI");
    local_64._0_2_ = 0x1da7;
    local_64._2_2_ = 0x18c;
    TMyField_GetAsString(uVar11,&local_950);
    local_64._0_2_ = 0x1db5;
    local_64._2_2_ = 0x18c;
    System__UStrAsg(iVar12 + 0x40,local_950);
    local_64._0_2_ = 0x1dc8;
    local_64._2_2_ = 0x18c;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),
                          L"EFATURA_ADR_DISNO");
    local_64._0_2_ = 0x1dd3;
    local_64._2_2_ = 0x18c;
    TMyField_GetAsString(uVar11,&local_954);
    local_64._0_2_ = 0x1de1;
    local_64._2_2_ = 0x18c;
    System__UStrAsg(iVar12 + 0x44,local_954);
    local_64._0_2_ = 0x1df4;
    local_64._2_2_ = 0x18c;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),
                          L"EFATURA_ADR_KOY");
    local_64._0_2_ = 0x1dff;
    local_64._2_2_ = 0x18c;
    TMyField_GetAsString(uVar11,&local_958);
    local_64._0_2_ = 0x1e0d;
    local_64._2_2_ = 0x18c;
    System__UStrAsg(iVar12 + 0x4c,local_958);
    local_64._0_2_ = 0x1e20;
    local_64._2_2_ = 0x18c;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),
                          L"EFATURA_ADR_PKODU");
    local_64._0_2_ = 0x1e2b;
    local_64._2_2_ = 0x18c;
    TMyField_GetAsString(uVar11,&local_95c);
    local_64._0_2_ = 0x1e39;
    local_64._2_2_ = 0x18c;
    System__UStrAsg(iVar12 + 0x48,local_95c);
    local_64._0_2_ = 0x1e4c;
    local_64._2_2_ = 0x18c;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),
                          L"EFATURA_ADR_MAHALLE");
    local_64._0_2_ = 0x1e57;
    local_64._2_2_ = 0x18c;
    TMyField_GetAsString(uVar11,&local_960);
    local_64._0_2_ = 0x1e65;
    local_64._2_2_ = 0x18c;
    System__UStrAsg(iVar12 + 0x50,local_960);
    local_64._0_2_ = 0x1e78;
    local_64._2_2_ = 0x18c;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),
                          L"EFATURA_ADR_BLOKADI");
    local_64._0_2_ = 0x1e83;
    local_64._2_2_ = 0x18c;
    TMyField_GetAsString(uVar11,&local_964);
    local_64._0_2_ = 0x1e91;
    local_64._2_2_ = 0x18c;
    System__UStrAsg(iVar12 + 0x54,local_964);
    local_64._0_2_ = 0x1ea4;
    local_64._2_2_ = 0x18c;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),L"EFATURA_ADR_ID"
                         );
    local_64._0_2_ = 0x1eaf;
    local_64._2_2_ = 0x18c;
    TMyField_GetAsString(uVar11,&local_968);
    local_64._0_2_ = 0x1ebd;
    local_64._2_2_ = 0x18c;
    System__UStrAsg(iVar12 + 4,local_968);
    local_64._0_2_ = 0x1ed3;
    local_64._2_2_ = 0x18c;
    piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                                  L"EKLE_ACIK_ADRES");
    local_64._0_2_ = 0x1ed8;
    local_64._2_2_ = 0x18c;
    iVar18 = (**(code **)(*piVar13 + 100))();
    if (iVar18 == 1) {
      local_64._0_2_ = 0x1f1c;
      local_64._2_2_ = 0x18c;
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),L"ADRESI_1");
      local_64._0_2_ = 0x1f27;
      local_64._2_2_ = 0x18c;
      TMyField_GetAsString(uVar11,&local_970);
      local_64._0_2_ = 0x1f35;
      local_64._2_2_ = 0x18c;
      System__UStrAsg(iVar12 + 0x3c,local_970);
    }
    else {
      local_64._0_2_ = 0x1eee;
      local_64._2_2_ = 0x18c;
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),
                            L"EFATURA_ADR_CADDE");
      local_64._0_2_ = 0x1ef9;
      local_64._2_2_ = 0x18c;
      TMyField_GetAsString(uVar11,&local_96c);
      local_64._0_2_ = 0x1f07;
      local_64._2_2_ = 0x18c;
      System__UStrAsg(iVar12 + 0x3c,local_96c);
    }
    local_64._0_2_ = 0x1f4b;
    local_64._2_2_ = 0x18c;
    piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                                  L"FATURADAN_BILGI_AL");
    local_64._0_2_ = 0x1f50;
    local_64._2_2_ = 0x18c;
    iVar18 = (**(code **)(*piVar13 + 100))();
    if (iVar18 == 1) {
      local_64._0_2_ = 0x1f66;
      local_64._2_2_ = 0x18c;
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),L"VERGI_NO");
      local_64._0_2_ = 0x1f71;
      local_64._2_2_ = 0x18c;
      TMyField_GetAsString(uVar11,&local_974);
      local_64._0_2_ = 0x1f7f;
      local_64._2_2_ = 0x18c;
      System__UStrAsg(iVar12 + 0x5c,local_974);
    }
    else {
      local_64._0_2_ = 0x1f94;
      local_64._2_2_ = 0x18c;
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),L"VERGI_NO");
      local_64._0_2_ = 0x1f9f;
      local_64._2_2_ = 0x18c;
      TMyField_GetAsString(uVar11,&local_978);
      local_64._0_2_ = 0x1fad;
      local_64._2_2_ = 0x18c;
      System__UStrAsg(iVar12 + 0x5c,local_978);
    }
    local_178 = *(int *)(iVar12 + 0x5c);
    if (local_178 != 0) {
      local_178 = *(int *)(local_178 + -4);
    }
    if (local_178 != 10) {
      local_64._0_2_ = 0x1fe3;
      local_64._2_2_ = 0x18c;
      System__UStrAsg(iVar12 + 0x5c,0);
    }
    local_94 = (undefined2)*(undefined4 *)(iVar16 + 0xac);
    uStack_92 = (undefined2)((uint)*(undefined4 *)(iVar16 + 0xac) >> 0x10);
    local_64._0_2_ = 0x2005;
    local_64._2_2_ = 0x18c;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                          L"EFATURA_ARCKRM_VERGINO");
    local_64._0_2_ = 0x2010;
    local_64._2_2_ = 0x18c;
    TMyField_GetAsString(uVar11,&local_97c);
    local_64._0_2_ = 0x2024;
    local_64._2_2_ = 0x18c;
    System__UStrAsg(CONCAT22(uStack_92,local_94) + 0x14,local_97c);
    local_64._0_2_ = 0x2037;
    local_64._2_2_ = 0x18c;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                          L"EFATURA_ARCKRM_UNVANI");
    local_64._0_2_ = 0x2042;
    local_64._2_2_ = 0x18c;
    TMyField_GetAsString(uVar11,&local_980);
    local_64._0_2_ = 0x2056;
    local_64._2_2_ = 0x18c;
    System__UStrAsg(CONCAT22(uStack_92,local_94) + 0x18,local_980);
    local_64._0_2_ = 0x2069;
    local_64._2_2_ = 0x18c;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),L"ULKESI_1");
    local_64._0_2_ = 0x2074;
    local_64._2_2_ = 0x18c;
    TMyField_GetAsString(uVar11,&local_984);
    local_64._0_2_ = 0x2088;
    local_64._2_2_ = 0x18c;
    System__UStrAsg(CONCAT22(uStack_92,local_94) + 0x1c,local_984);
    local_64._0_2_ = 0x209b;
    local_64._2_2_ = 0x18c;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),L"ILI_1");
    local_64._0_2_ = 0x20a6;
    local_64._2_2_ = 0x18c;
    TMyField_GetAsString(uVar11,&local_988);
    local_64._0_2_ = 0x20ba;
    local_64._2_2_ = 0x18c;
    System__UStrAsg(CONCAT22(uStack_92,local_94) + 0x20,local_988);
    local_64._0_2_ = 0x20cd;
    local_64._2_2_ = 0x18c;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),L"ILCESI_1");
    local_64._0_2_ = 0x20d8;
    local_64._2_2_ = 0x18c;
    TMyField_GetAsString(uVar11,&local_98c);
    local_64._0_2_ = 0x20ec;
    local_64._2_2_ = 0x18c;
    System__UStrAsg(CONCAT22(uStack_92,local_94) + 0x24,local_98c);
  }
  else {
    iVar12 = *(int *)(iVar16 + 0xa0);
    local_60._0_2_ = 0x2110;
    local_60._2_2_ = 0x18c;
    local_5c._0_2_ = uVar4;
    local_5c._2_2_ = uVar6;
    AsEFatura_WolvoxU_GetCariBilgi(L"VERGI_NO",L"VERGI_NO",&stack0xffffffec);
    uVar11 = CONCAT22(local_5c._2_2_,(undefined2)local_5c);
    local_5c._0_2_ = 0x211f;
    local_5c._2_2_ = 0x18c;
    SysUtils_Trim(unaff_ESI,&local_990,uVar11);
    uVar10 = local_990 == 0;
    fVar26 = in_ST5;
    if ((bool)uVar10) {
      local_60._0_2_ = 0x213e;
      local_60._2_2_ = 0x18c;
      local_5c._0_2_ = uVar4;
      local_5c._2_2_ = uVar6;
      AsEFatura_WolvoxU_GetCariBilgi(L"TC_KIMLIK_NO",L"VERGI_NO",&stack0xffffffec);
      fVar26 = in_ST5;
    }
    local_60._0_2_ = 0x2158;
    local_60._2_2_ = 0x18c;
    local_5c._0_2_ = uVar4;
    local_5c._2_2_ = uVar6;
    AsEFatura_WolvoxU_GetCariBilgi(L"ULKESI_1",L"ULKESI",&local_998);
    local_5c._0_2_ = 0x2170;
    local_5c._2_2_ = 0x18c;
    TAsEFatura_Wolvox_GetCountryCode(*(undefined4 *)(in_stack_00000004 + -8),local_998,&local_994);
    local_5c._0_2_ = 0x2180;
    local_5c._2_2_ = 0x18c;
    System__UStrEqual(local_994,&DAT_018c737c);
    if (!(bool)uVar10) {
      local_5c._0_2_ = 0x218f;
      local_5c._2_2_ = 0x18c;
      System__UStrEqual(unaff_ESI,L"2222222222");
      if (!(bool)uVar10) {
        local_5c._0_2_ = 0x219c;
        local_5c._2_2_ = 0x18c;
        piVar13 = (int *)TAsEFatura_Wolvox_GetErrorList(*(undefined4 *)(in_stack_00000004 + -8));
        local_5c._0_2_ = 0x21a6;
        local_5c._2_2_ = 0x18c;
        (**(code **)(*piVar13 + 0x38))(piVar13,&DAT_018c73b4);
      }
    }
    local_5c._0_2_ = 0x21b9;
    local_5c._2_2_ = 0x18c;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),L"EFATURA_TIPI");
    local_5c._0_2_ = 0x21c4;
    local_5c._2_2_ = 0x18c;
    TMyField_GetAsString(uVar11,&local_99c);
    local_5c._0_2_ = 0x21d4;
    local_5c._2_2_ = 0x18c;
    System__UStrEqual(local_99c,&DAT_018c747c);
    if ((bool)uVar10) {
      local_5c._0_2_ = 0x21e3;
      local_5c._2_2_ = 0x18c;
      System__UStrEqual(unaff_ESI,L"7750409379");
      if (!(bool)uVar10) {
        local_5c._0_2_ = 0x21f0;
        local_5c._2_2_ = 0x18c;
        piVar13 = (int *)TAsEFatura_Wolvox_GetErrorList(*(undefined4 *)(in_stack_00000004 + -8));
        local_5c._0_2_ = 0x21fa;
        local_5c._2_2_ = 0x18c;
        (**(code **)(*piVar13 + 0x38))(piVar13,&DAT_018c74b4);
      }
    }
    local_5c._0_2_ = 0x2210;
    local_5c._2_2_ = 0x18c;
    piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                                  L"FATURADAN_BILGI_AL");
    local_5c._0_2_ = 0x2215;
    local_5c._2_2_ = 0x18c;
    iVar18 = (**(code **)(*piVar13 + 100))();
    if (iVar18 == 1) {
      local_5c = (undefined4 *)&stack0xffffffe8;
      local_60._0_2_ = 0x2233;
      local_60._2_2_ = 0x18c;
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),L"ADI_SOYADI");
      local_60._0_2_ = 0x223e;
      local_60._2_2_ = 0x18c;
      TMyField_GetAsString(uVar11,&local_9a0);
      local_60._0_2_ = 0x2256;
      local_60._2_2_ = 0x18c;
      TAsGenelCmp_AdSoyadAyir(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),local_9a0,
                   CONCAT22(extraout_var_03,1));
      local_60 = &local_1c;
      local_64._0_2_ = 0x226d;
      local_64._2_2_ = 0x18c;
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),L"ADI_SOYADI");
      local_64._0_2_ = 0x2278;
      local_64._2_2_ = 0x18c;
      TMyField_GetAsString(uVar11,&local_9a4);
      local_64._0_2_ = 0x2290;
      local_64._2_2_ = 0x18c;
      TAsGenelCmp_AdSoyadAyir(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),local_9a4,
                   CONCAT22(extraout_var_04,2));
      local_64._0_2_ = 0x22a3;
      local_64._2_2_ = 0x18c;
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),L"VERGI_NO");
      local_64._0_2_ = 0x22ab;
      local_64._2_2_ = 0x18c;
      TMyField_GetAsString(uVar11,&stack0xffffffec);
      local_17c = unaff_ESI;
      if (unaff_ESI != 0) {
        local_17c = *(int *)(unaff_ESI + -4);
      }
      if (local_17c < 0xb) {
        local_64._0_2_ = 0x22f2;
        local_64._2_2_ = 0x18c;
        System__UStrAsg(iVar12 + 0x5c,unaff_ESI);
      }
      else {
        local_64._0_2_ = 0x22e2;
        local_64._2_2_ = 0x18c;
        System__UStrAsg(iVar12 + 0x60,unaff_ESI);
      }
    }
    else {
      local_5c._0_2_ = 0x230a;
      local_5c._2_2_ = 0x18c;
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),&DAT_018c754c);
      local_5c._0_2_ = 0x2312;
      local_5c._2_2_ = 0x18c;
      TMyField_GetAsString(uVar11,&stack0xffffffe8);
      local_5c._0_2_ = 0x2325;
      local_5c._2_2_ = 0x18c;
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),L"SOYADI");
      local_5c._0_2_ = 0x232d;
      local_5c._2_2_ = 0x18c;
      TMyField_GetAsString(uVar11,&local_1c);
      local_5c._0_2_ = 0x2340;
      local_5c._2_2_ = 0x18c;
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),L"VERGI_NO");
      local_5c._0_2_ = 0x234b;
      local_5c._2_2_ = 0x18c;
      TMyField_GetAsString(uVar11,&local_9a8);
      local_5c._0_2_ = 0x2359;
      local_5c._2_2_ = 0x18c;
      System__UStrAsg(iVar12 + 0x5c,local_9a8);
      local_5c._0_2_ = 0x236c;
      local_5c._2_2_ = 0x18c;
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),L"TC_KIMLIK_NO"
                           );
      local_5c._0_2_ = 0x2377;
      local_5c._2_2_ = 0x18c;
      TMyField_GetAsString(uVar11,&local_9ac);
      local_5c._0_2_ = 0x2385;
      local_5c._2_2_ = 0x18c;
      System__UStrAsg(iVar12 + 0x60,local_9ac);
      local_5c._0_2_ = 0x2398;
      local_5c._2_2_ = 0x18c;
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),&DAT_018c6b3c);
      local_5c._0_2_ = 0x23a3;
      local_5c._2_2_ = 0x18c;
      TMyField_GetAsString(uVar11,&local_9b0);
      local_5c._0_2_ = 0x23b1;
      local_5c._2_2_ = 0x18c;
      System__UStrAsg(iVar12 + 100,local_9b0);
      local_5c._0_2_ = 0x23c4;
      local_5c._2_2_ = 0x18c;
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),
                            L"EFATURA_ADR_BINAADI");
      local_5c._0_2_ = 0x23cf;
      local_5c._2_2_ = 0x18c;
      TMyField_GetAsString(uVar11,&local_9b4);
      local_5c._0_2_ = 0x23dd;
      local_5c._2_2_ = 0x18c;
      System__UStrAsg(iVar12 + 0x40,local_9b4);
      local_5c._0_2_ = 0x23f0;
      local_5c._2_2_ = 0x18c;
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),
                            L"EFATURA_ADR_PKODU");
      local_5c._0_2_ = 0x23fb;
      local_5c._2_2_ = 0x18c;
      TMyField_GetAsString(uVar11,&local_9b8);
      local_5c._0_2_ = 0x2409;
      local_5c._2_2_ = 0x18c;
      System__UStrAsg(iVar12 + 0x48,local_9b8);
      local_5c._0_2_ = 0x241c;
      local_5c._2_2_ = 0x18c;
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),
                            L"EFATURA_ADR_KOY");
      local_5c._0_2_ = 0x2427;
      local_5c._2_2_ = 0x18c;
      TMyField_GetAsString(uVar11,&local_9bc);
      local_5c._0_2_ = 0x2435;
      local_5c._2_2_ = 0x18c;
      System__UStrAsg(iVar12 + 0x4c,local_9bc);
      local_5c._0_2_ = 0x2448;
      local_5c._2_2_ = 0x18c;
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),
                            L"EFATURA_ADR_MAHALLE");
      local_5c._0_2_ = 0x2453;
      local_5c._2_2_ = 0x18c;
      TMyField_GetAsString(uVar11,&local_9c0);
      local_5c._0_2_ = 0x2461;
      local_5c._2_2_ = 0x18c;
      System__UStrAsg(iVar12 + 0x50,local_9c0);
      local_5c._0_2_ = 0x2474;
      local_5c._2_2_ = 0x18c;
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),
                            L"EFATURA_ADR_BLOKADI");
      local_5c._0_2_ = 0x247f;
      local_5c._2_2_ = 0x18c;
      TMyField_GetAsString(uVar11,&local_9c4);
      local_5c._0_2_ = 0x248d;
      local_5c._2_2_ = 0x18c;
      System__UStrAsg(iVar12 + 0x54,local_9c4);
      local_5c._0_2_ = 0x24a0;
      local_5c._2_2_ = 0x18c;
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),
                            L"EFATURA_ADR_ID");
      local_5c._0_2_ = 0x24ab;
      local_5c._2_2_ = 0x18c;
      TMyField_GetAsString(uVar11,&local_9c8);
      local_5c._0_2_ = 0x24b9;
      local_5c._2_2_ = 0x18c;
      System__UStrAsg(iVar12 + 4,local_9c8);
      local_5c._0_2_ = 0x24cc;
      local_5c._2_2_ = 0x18c;
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),
                            L"EFATURA_ADR_ICNO");
      local_5c._0_2_ = 0x24d7;
      local_5c._2_2_ = 0x18c;
      TMyField_GetAsString(uVar11,&local_9cc);
      local_5c._0_2_ = 0x24e5;
      local_5c._2_2_ = 0x18c;
      System__UStrAsg(iVar12 + 0x38,local_9cc);
    }
    local_60._0_2_ = 0x24fe;
    local_60._2_2_ = 0x18c;
    local_5c._0_2_ = uVar4;
    local_5c._2_2_ = uVar6;
    AsEFatura_WolvoxU_GetCariBilgi(L"VERGI_DAIRESI",L"VERGI_DAIRESI",&local_9d0);
    uVar11 = CONCAT22(local_5c._2_2_,(undefined2)local_5c);
    local_5c._0_2_ = 0x250d;
    local_5c._2_2_ = 0x18c;
    System__UStrAsg(iVar12 + 0x58,local_9d0,uVar11);
    local_60._0_2_ = 0x2526;
    local_60._2_2_ = 0x18c;
    local_5c._0_2_ = uVar4;
    local_5c._2_2_ = uVar6;
    AsEFatura_WolvoxU_GetCariBilgi(L"ULKESI_1",L"ULKESI",&local_9d4);
    uVar11 = CONCAT22(local_5c._2_2_,(undefined2)local_5c);
    local_5c._0_2_ = 0x2535;
    local_5c._2_2_ = 0x18c;
    System__UStrAsg(iVar12 + 0x2c,local_9d4,uVar11);
    local_60._0_2_ = 0x254e;
    local_60._2_2_ = 0x18c;
    local_5c._0_2_ = uVar4;
    local_5c._2_2_ = uVar6;
    AsEFatura_WolvoxU_GetCariBilgi(L"TICARI_UNVANI",L"TICARI_UNVANI",&local_9d8);
    uVar11 = CONCAT22(local_5c._2_2_,(undefined2)local_5c);
    local_5c._0_2_ = 0x255d;
    local_5c._2_2_ = 0x18c;
    System__UStrAsg(iVar12 + 0x10,local_9d8,uVar11);
    local_60._0_2_ = 0x2576;
    local_60._2_2_ = 0x18c;
    local_5c._0_2_ = uVar4;
    local_5c._2_2_ = uVar6;
    AsEFatura_WolvoxU_GetCariBilgi(L"TEL1",L"TEL1",&local_9dc);
    uVar11 = CONCAT22(local_5c._2_2_,(undefined2)local_5c);
    local_5c._0_2_ = 0x2585;
    local_5c._2_2_ = 0x18c;
    System__UStrAsg(iVar12 + 0x68,local_9dc,uVar11);
    local_60._0_2_ = 0x259e;
    local_60._2_2_ = 0x18c;
    local_5c._0_2_ = uVar4;
    local_5c._2_2_ = uVar6;
    AsEFatura_WolvoxU_GetCariBilgi(L"FAKS",L"FAKS",&local_9e0);
    uVar11 = CONCAT22(local_5c._2_2_,(undefined2)local_5c);
    local_5c._0_2_ = 0x25ad;
    local_5c._2_2_ = 0x18c;
    System__UStrAsg(iVar12 + 0x6c,local_9e0,uVar11);
    local_60._0_2_ = 0x25c6;
    local_60._2_2_ = 0x18c;
    local_5c._0_2_ = uVar4;
    local_5c._2_2_ = uVar6;
    AsEFatura_WolvoxU_GetCariBilgi(L"E_MAIL",L"E_MAIL",&local_9e4);
    uVar11 = CONCAT22(local_5c._2_2_,(undefined2)local_5c);
    local_5c._0_2_ = 0x25d5;
    local_5c._2_2_ = 0x18c;
    System__UStrAsg(iVar12 + 0x70,local_9e4,uVar11);
    local_60._0_2_ = 0x25ee;
    local_60._2_2_ = 0x18c;
    local_5c._0_2_ = uVar4;
    local_5c._2_2_ = uVar6;
    AsEFatura_WolvoxU_GetCariBilgi(L"ILI_1",&DAT_018c6c08,&local_9e8);
    uVar11 = CONCAT22(local_5c._2_2_,(undefined2)local_5c);
    local_5c._0_2_ = 0x25fd;
    local_5c._2_2_ = 0x18c;
    System__UStrAsg(iVar12 + 0x30,local_9e8,uVar11);
    local_60._0_2_ = 0x2616;
    local_60._2_2_ = 0x18c;
    local_5c._0_2_ = uVar4;
    local_5c._2_2_ = uVar6;
    AsEFatura_WolvoxU_GetCariBilgi(L"ILCESI_1",L"ILCESI",&local_9ec);
    uVar11 = CONCAT22(local_5c._2_2_,(undefined2)local_5c);
    local_5c._0_2_ = 0x2625;
    local_5c._2_2_ = 0x18c;
    System__UStrAsg(iVar12 + 0x34,local_9ec,uVar11);
    if (*(char *)(iVar16 + 0x88) == '\x03') {
      local_5c._0_2_ = 0x264b;
      local_5c._2_2_ = 0x18c;
      iVar18 = TDataSet_FindField(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                            L"EKLE_MUSTAHSIL_ADVEUNVAN");
      if (iVar18 == 0) goto LAB_018c2735;
      local_5c._0_2_ = 0x2669;
      local_5c._2_2_ = 0x18c;
      piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                                    L"EKLE_MUSTAHSIL_ADVEUNVAN");
      local_5c._0_2_ = 0x266e;
      local_5c._2_2_ = 0x18c;
      iVar18 = (**(code **)(*piVar13 + 100))();
      if (iVar18 != 1) goto LAB_018c2735;
      local_180 = *(int *)(iVar12 + 0x5c);
      if (local_180 != 0) {
        local_180 = *(int *)(local_180 + -4);
      }
      if (local_180 == 10) {
        local_5c._0_2_ = (undefined2)unaff_EDI;
        local_5c._2_2_ = (short)((uint)unaff_EDI >> 0x10);
        local_60._0_2_ = 0x3b0c;
        local_60._2_2_ = 0x18c;
        local_68 = L"ｙವ\xfff6跿ႅ\xfff6뫿\x03";
        local_64._0_2_ = uVar4;
        local_64._2_2_ = uVar6;
        AsEFatura_WolvoxU_GetCariBilgi(L"TICARI_UNVANI",L"TICARI_UNVANI",local_9f8);
        uVar11 = CONCAT22(local_64._2_2_,(undefined2)local_64);
        local_64._0_2_ = local_9f8._0_2_;
        local_64._2_2_ = local_9f8._2_2_;
        local_68 = L"薋\xf610\xffff閍\xf614\xffff훨떛课ᒕ\xfff6跿၃裨둫\xe9feĻ";
        System__UStrCatN(&local_9f4,3,uVar11);
        local_68 = 
        L"開\xf614\xffff䎍\xe810殈ﺴ㯩\x01贀ࡃ喋\xe8ec歸ﺴ䖋倈趍\xf608\xffff삺豫렁毀ƌᏨｰ姿開\xf608\xffff䎍\xe80c歐ﺴϩ\x01謀ࡅ䂋诸첀"
        ;
        SysUtils_Trim(local_9f4,&local_9f0);
        local_68 = 
        L"㯩\x01贀ࡃ喋\xe8ec歸ﺴ䖋倈趍\xf608\xffff삺豫렁毀ƌᏨｰ姿開\xf608\xffff䎍\xe80c歐ﺴϩ\x01謀ࡅ䂋诸첀"
        ;
        System__UStrAsg(iVar12 + 0x10,local_9f0);
      }
      else {
        local_5c._0_2_ = 0x2708;
        local_5c._2_2_ = 0x18c;
        System__UStrAsg(iVar12 + 8,unaff_EDI);
        local_60._0_2_ = 0x2721;
        local_60._2_2_ = 0x18c;
        local_5c._0_2_ = uVar4;
        local_5c._2_2_ = uVar6;
        AsEFatura_WolvoxU_GetCariBilgi(L"TICARI_UNVANI",L"TICARI_UNVANI",aiStack_1df4 + 0x4fe);
        uVar11 = CONCAT22(local_5c._2_2_,(undefined2)local_5c);
        local_5c._0_2_ = 0x2730;
        local_5c._2_2_ = 0x18c;
        System__UStrAsg(iVar12 + 0xc,aiStack_1df4[0x4fe],uVar11);
      }
    }
    else {
LAB_018c2735:
      local_5c._0_2_ = 0x274b;
      local_5c._2_2_ = 0x18c;
      piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                                    L"EKLE_SAHISFRM_UNVAN");
      local_5c._0_2_ = 0x2750;
      local_5c._2_2_ = 0x18c;
      iVar18 = (**(code **)(*piVar13 + 100))();
      if (iVar18 == 1) {
        local_5c = (undefined4 *)(iVar12 + 8);
        local_64._0_2_ = 0x278b;
        local_64._2_2_ = 0x18c;
        local_60._0_2_ = uVar4;
        local_60._2_2_ = uVar6;
        AsEFatura_WolvoxU_GetCariBilgi(L"TICARI_UNVANI",L"TICARI_UNVANI",aiStack_1df4 + 0x4fd);
        local_60._0_2_ = 0x27a1;
        local_60._2_2_ = 0x18c;
        System__UStrCopy(aiStack_1df4[0x4fd],1,0x32);
        local_64._0_2_ = 0x27ba;
        local_64._2_2_ = 0x18c;
        local_60._0_2_ = uVar4;
        local_60._2_2_ = uVar6;
        AsEFatura_WolvoxU_GetCariBilgi(L"TICARI_UNVANI",L"TICARI_UNVANI",aiStack_1df4 + 0x4fc);
        uVar11 = CONCAT22(local_60._2_2_,(undefined2)local_60);
        local_184 = aiStack_1df4[0x4fc];
        local_188 = aiStack_1df4[0x4fc];
        if (aiStack_1df4[0x4fc] != 0) {
          local_188 = *(int *)(aiStack_1df4[0x4fc] + -4);
        }
        if (local_188 < 0x33) {
          local_60._0_2_ = 0x2838;
          local_60._2_2_ = 0x18c;
          System__UStrAsg(iVar12 + 0xc,&DAT_018c7624,uVar11);
        }
        else {
          local_60 = (undefined1 **)(iVar12 + 0xc);
          local_68 = L"譙ﲅ\xfff5맿2";
          local_64._0_2_ = uVar4;
          local_64._2_2_ = uVar6;
          AsEFatura_WolvoxU_GetCariBilgi(L"TICARI_UNVANI",L"TICARI_UNVANI",aiStack_1df4 + 0x4fb);
          local_64._0_2_ = 0x2829;
          local_64._2_2_ = 0x18c;
          System__UStrCopy(aiStack_1df4[0x4fb],0x33,0x32);
        }
      }
      else {
        local_5c._0_2_ = 0x275e;
        local_5c._2_2_ = 0x18c;
        System__UStrAsg(iVar12 + 8,unaff_EDI);
        local_5c._0_2_ = 0x2769;
        local_5c._2_2_ = 0x18c;
        System__UStrAsg(iVar12 + 0xc,local_1c);
      }
    }
    local_5c._0_2_ = 0x284e;
    local_5c._2_2_ = 0x18c;
    piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                                  L"EKLE_ACIK_ADRES");
    local_5c._0_2_ = 0x2853;
    local_5c._2_2_ = 0x18c;
    iVar18 = (**(code **)(*piVar13 + 100))();
    if (iVar18 != 1) {
      local_64._0_2_ = 0x286c;
      local_64._2_2_ = 0x18c;
      piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                                    L"FATURADAN_BILGI_AL");
      local_64._0_2_ = 0x2871;
      local_64._2_2_ = 0x18c;
      iVar18 = (**(code **)(*piVar13 + 100))();
      if (iVar18 != 1) {
        local_64._0_2_ = 0x2887;
        local_64._2_2_ = 0x18c;
        uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),
                              L"EFATURA_ADR_CADDE");
        local_64._0_2_ = 0x2892;
        local_64._2_2_ = 0x18c;
        TMyField_GetAsString(uVar11,aiStack_1df4 + 0x4fa);
        local_64._0_2_ = 0x28a0;
        local_64._2_2_ = 0x18c;
        System__UStrAsg(iVar12 + 0x3c,aiStack_1df4[0x4fa]);
        goto LAB_018c28ca;
      }
    }
    local_68 = L"譙\xf495\xfff5跿㱃뛨둩课ࡅ䂋诸恀傺豶\xe801鎛";
    local_64._0_2_ = uVar4;
    local_64._2_2_ = uVar6;
    AsEFatura_WolvoxU_GetCariBilgi(L"ADRESI_1",L"ADRESI",aiStack_1df4 + 0x4f9);
    uVar11 = CONCAT22(local_64._2_2_,(undefined2)local_64);
    local_64._0_2_ = 0x28ca;
    local_64._2_2_ = 0x18c;
    System__UStrAsg(iVar12 + 0x3c,aiStack_1df4[0x4f9],uVar11);
  }
LAB_018c28ca:
  local_64._0_2_ = 0x28dd;
  local_64._2_2_ = 0x18c;
  piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),
                                L"KAMU_KURUMU");
  local_64._0_2_ = 0x28e2;
  local_64._2_2_ = 0x18c;
  iVar12 = (**(code **)(*piVar13 + 100))();
  if (iVar12 == 1) {
    local_64._0_2_ = 0x28f8;
    local_64._2_2_ = 0x18c;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                          L"EFATURA_HBIRIMI_VERGINO");
    local_64._0_2_ = 0x2903;
    local_64._2_2_ = 0x18c;
    TMyField_GetAsString(uVar11,aiStack_1df4 + 0x4f7);
    local_64._0_2_ = 0x2914;
    local_64._2_2_ = 0x18c;
    SysUtils_Trim(aiStack_1df4[0x4f7],aiStack_1df4 + 0x4f8);
    if (aiStack_1df4[0x4f8] == 0) {
      local_64._0_2_ = 0x2928;
      local_64._2_2_ = 0x18c;
      piVar13 = (int *)TAsEFatura_Wolvox_GetErrorList(*(undefined4 *)(in_stack_00000004 + -8));
      local_64._0_2_ = 0x2932;
      local_64._2_2_ = 0x18c;
      (**(code **)(*piVar13 + 0x38))(piVar13,&DAT_018c76b0);
    }
  }
  local_64._0_2_ = 0x2945;
  local_64._2_2_ = 0x18c;
  piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),
                                L"KAMU_KURUMU");
  local_64._0_2_ = 0x294a;
  local_64._2_2_ = 0x18c;
  iVar12 = (**(code **)(*piVar13 + 100))();
  if (iVar12 == 1) {
    local_64._0_2_ = (undefined2)*(undefined4 *)(iVar16 + 0xe0);
    local_64._2_2_ = (undefined2)((uint)*(undefined4 *)(iVar16 + 0xe0) >> 0x10);
    local_68 = *(wchar_t **)(iVar16 + 0xe4);
    local_6c._0_2_ = (undefined2)*(undefined4 *)(iVar16 + 0xe8);
    local_6c._2_2_ = (undefined2)((uint)*(undefined4 *)(iVar16 + 0xe8) >> 0x10);
    local_70._0_2_ = 0x2978;
    local_70._2_2_ = 0x18c;
    System__UStrCatN(aiStack_1df4 + 0x4f5,3);
    local_70._0_2_ = 0x2989;
    local_70._2_2_ = 0x18c;
    SysUtils_Trim(aiStack_1df4[0x4f5],aiStack_1df4 + 0x4f6);
    if (aiStack_1df4[0x4f6] == 0) {
      local_70._0_2_ = 0x299d;
      local_70._2_2_ = 0x18c;
      piVar13 = (int *)TAsEFatura_Wolvox_GetErrorList(*(undefined4 *)(in_stack_00000004 + -8));
      local_70._0_2_ = 0x29a7;
      local_70._2_2_ = 0x18c;
      (**(code **)(*piVar13 + 0x38))(piVar13,&DAT_018c7768);
    }
  }
  local_64._0_2_ = 0x29ba;
  local_64._2_2_ = 0x18c;
  piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x60),
                                L"KAMU_KURUMU");
  local_64._0_2_ = 0x29bf;
  local_64._2_2_ = 0x18c;
  iVar12 = (**(code **)(*piVar13 + 100))();
  *(bool *)(iVar16 + 0xd9) = iVar12 == 1;
  local_64._0_2_ = 0x29df;
  local_64._2_2_ = 0x18c;
  uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                        L"EFATURA_HBIRIMI_VERGINO");
  local_64._0_2_ = 0x29ea;
  local_64._2_2_ = 0x18c;
  TMyField_GetAsString(uVar11,aiStack_1df4 + 0x4f4);
  local_64._0_2_ = 0x29fd;
  local_64._2_2_ = 0x18c;
  System__UStrAsg(iVar16 + 0xdc,aiStack_1df4[0x4f4]);
  iVar12 = *(int *)(iVar16 + 0xd4);
  local_64._0_2_ = 0x2a11;
  local_64._2_2_ = 0x18c;
  cVar9 = TAsEFatura_Wolvox_GetSenaryo(*(undefined4 *)(in_stack_00000004 + -8));
  fVar25 = fVar30;
  fVar22 = fVar28;
  fVar24 = fVar31;
  fVar33 = fVar32;
  if (cVar9 == '\x03') {
    local_64._0_2_ = 0x2a28;
    local_64._2_2_ = 0x18c;
    piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                  L"EFATURA_BEDELSIZ");
    local_64._0_2_ = 0x2a2d;
    local_64._2_2_ = 0x18c;
    iVar18 = (**(code **)(*piVar13 + 100))();
    fVar25 = fVar30;
    fVar22 = fVar28;
    fVar24 = fVar31;
    fVar33 = fVar32;
    if (iVar18 == 1) {
      *(undefined4 *)(iVar12 + 0x58) = 0;
      *(undefined4 *)(iVar12 + 0x5c) = 0;
      *(undefined2 *)(iVar12 + 0x60) = 0;
      goto LAB_018c2b01;
    }
  }
  fVar32 = fVar27;
  fVar31 = fVar29;
  fVar28 = fVar33;
  fVar30 = fVar24;
  local_64._0_2_ = 0x2a52;
  local_64._2_2_ = 0x18c;
  piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),local_24);
  local_64._0_2_ = 0x2a57;
  local_64._2_2_ = 0x18c;
  (**(code **)(*piVar13 + 0x5c))();
  local_54._0_2_ = SUB102(fVar26,0);
  local_54._2_2_ = (short)((unkuint10)fVar26 >> 0x10);
  local_50._0_2_ = (short)((unkuint10)fVar26 >> 0x20);
  local_50._2_2_ = (short)((unkuint10)fVar26 >> 0x30);
  local_4c = (undefined2)((unkuint10)fVar26 >> 0x40);
  local_58._0_2_ = 0x4000;
  local_58._2_2_ = 0;
  local_5c._0_2_ = 0;
  local_5c._2_2_ = 0x8000;
  local_60._0_2_ = 0;
  local_60._2_2_ = 0;
  local_64._0_2_ = 0x2a7a;
  local_64._2_2_ = 0x18c;
  fVar29 = fVar32;
  TAsGenelCmp_SayiYuvarla(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),0);
  *(float10 *)(iVar12 + 0x58) = fVar23;
  fVar26 = fVar25;
  fVar23 = fVar22;
  fVar27 = fVar29;
  if (*(char *)(iVar16 + 0x118) != '\0') {
    local_64._0_2_ = 0x2a9d;
    local_64._2_2_ = 0x18c;
    piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                  L"KPB_EKKESINTILER");
    local_64._0_2_ = 0x2aa2;
    local_64._2_2_ = 0x18c;
    fVar23 = fVar30;
    fVar30 = fVar28;
    fVar28 = fVar31;
    fVar31 = fVar32;
    fVar32 = fVar29;
    (**(code **)(*piVar13 + 0x5c))();
    fVar26 = fVar22;
    fVar29 = fVar27;
    if ((float10)0.0 < fVar25) {
      local_64._0_2_ = 0x2ab9;
      local_64._2_2_ = 0x18c;
      cVar9 = TAsEFatura_Wolvox_IsExchange(*(undefined4 *)(in_stack_00000004 + -8));
      if (cVar9 == '\0') {
        local_64._0_2_ = 0x2af3;
        local_64._2_2_ = 0x18c;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                      L"KPB_EKKESINTILER");
        local_64._0_2_ = 11000;
        local_64._2_2_ = 0x18c;
        fVar26 = fVar23;
        fVar23 = fVar30;
        fVar30 = fVar28;
        fVar28 = fVar31;
        fVar31 = fVar32;
        fVar32 = fVar27;
        (**(code **)(*piVar13 + 0x5c))();
        *(float10 *)(iVar12 + 0x58) = *(float10 *)(iVar12 + 0x58) - fVar22;
        fVar29 = fVar32;
        fVar27 = fVar32;
      }
      else {
        local_64._0_2_ = 0x2ad0;
        local_64._2_2_ = 0x18c;
        piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                      L"DVZ_EKKESINTILER");
        local_64._0_2_ = 0x2ad5;
        local_64._2_2_ = 0x18c;
        fVar26 = fVar23;
        fVar23 = fVar30;
        fVar30 = fVar28;
        fVar28 = fVar31;
        fVar31 = fVar32;
        fVar32 = fVar27;
        (**(code **)(*piVar13 + 0x5c))();
        *(float10 *)(iVar12 + 0x58) = *(float10 *)(iVar12 + 0x58) - fVar22;
        fVar29 = fVar32;
        fVar27 = fVar32;
      }
    }
  }
LAB_018c2b01:
  local_64._0_2_ = 0x2b14;
  local_64._2_2_ = 0x18c;
  piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                L"YUVARLAMA_KPB");
  local_64._0_2_ = 0x2b19;
  local_64._2_2_ = 0x18c;
  (**(code **)(*piVar13 + 0x5c))();
  fVar25 = fVar30;
  if ((float10)0.0 < fVar26) {
    local_64._0_2_ = 0x2b34;
    local_64._2_2_ = 0x18c;
    fVar26 = fVar27;
    cVar9 = TAsEFatura_Wolvox_IsExchange(*(undefined4 *)(in_stack_00000004 + -8));
    if (cVar9 == '\0') {
      local_64._0_2_ = 0x2b8c;
      local_64._2_2_ = 0x18c;
      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                    L"YUVARLAMA_KPB");
      local_64._0_2_ = 0x2b91;
      local_64._2_2_ = 0x18c;
      fVar25 = fVar31;
      fVar31 = fVar29;
      fVar29 = fVar26;
      (**(code **)(*piVar13 + 0x5c))();
      local_54._0_2_ = SUB102(fVar23,0);
      local_54._2_2_ = (short)((unkuint10)fVar23 >> 0x10);
      local_50._0_2_ = (short)((unkuint10)fVar23 >> 0x20);
      local_50._2_2_ = (short)((unkuint10)fVar23 >> 0x30);
      local_4c = (undefined2)((unkuint10)fVar23 >> 0x40);
      local_58._0_2_ = 0x4000;
      local_58._2_2_ = 0;
      local_5c._0_2_ = 0;
      local_5c._2_2_ = 0x8000;
      local_60._0_2_ = 0;
      local_60._2_2_ = 0;
      local_64._0_2_ = 0x2bb4;
      local_64._2_2_ = 0x18c;
      fVar23 = fVar28;
      fVar28 = fVar32;
      fVar32 = fVar27;
      fVar27 = fVar29;
      TAsGenelCmp_SayiYuvarla(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),0);
      *(float10 *)(iVar12 + 0x38) = fVar30;
    }
    else {
      local_64._0_2_ = 0x2b4b;
      local_64._2_2_ = 0x18c;
      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                    L"YUVARLAMA_DVZ");
      local_64._0_2_ = 0x2b50;
      local_64._2_2_ = 0x18c;
      fVar25 = fVar31;
      fVar31 = fVar29;
      fVar29 = fVar26;
      (**(code **)(*piVar13 + 0x5c))();
      local_54._0_2_ = SUB102(fVar23,0);
      local_54._2_2_ = (short)((unkuint10)fVar23 >> 0x10);
      local_50._0_2_ = (short)((unkuint10)fVar23 >> 0x20);
      local_50._2_2_ = (short)((unkuint10)fVar23 >> 0x30);
      local_4c = (undefined2)((unkuint10)fVar23 >> 0x40);
      local_58._0_2_ = 0x4000;
      local_58._2_2_ = 0;
      local_5c._0_2_ = 0;
      local_5c._2_2_ = 0x8000;
      local_60._0_2_ = 0;
      local_60._2_2_ = 0;
      local_64._0_2_ = 0x2b73;
      local_64._2_2_ = 0x18c;
      fVar23 = fVar28;
      fVar28 = fVar32;
      fVar32 = fVar27;
      fVar27 = fVar29;
      TAsGenelCmp_SayiYuvarla(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),0);
      *(float10 *)(iVar12 + 0x38) = fVar30;
    }
  }
  local_64._0_2_ = 0x2bcb;
  local_64._2_2_ = 0x18c;
  fVar22 = fVar27;
  piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                L"TOPLAM_ISK_KPB");
  local_64._0_2_ = 0x2bd0;
  local_64._2_2_ = 0x18c;
  (**(code **)(*piVar13 + 0x5c))();
  fVar26 = fVar28;
  if ((float10)0.0 < fVar23) {
    local_64._0_2_ = 0x2beb;
    local_64._2_2_ = 0x18c;
    fVar30 = fVar22;
    cVar9 = TAsEFatura_Wolvox_IsExchange(*(undefined4 *)(in_stack_00000004 + -8));
    if (cVar9 == '\0') {
      local_64._0_2_ = 0x2c43;
      local_64._2_2_ = 0x18c;
      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                    L"TOPLAM_ISK_KPB");
      local_64._0_2_ = 0x2c48;
      local_64._2_2_ = 0x18c;
      fVar26 = fVar32;
      fVar32 = fVar27;
      fVar27 = fVar30;
      (**(code **)(*piVar13 + 0x5c))();
      local_54._0_2_ = SUB102(fVar25,0);
      local_54._2_2_ = (short)((unkuint10)fVar25 >> 0x10);
      local_50._0_2_ = (short)((unkuint10)fVar25 >> 0x20);
      local_50._2_2_ = (short)((unkuint10)fVar25 >> 0x30);
      local_4c = (undefined2)((unkuint10)fVar25 >> 0x40);
      local_58._0_2_ = 0x4000;
      local_58._2_2_ = 0;
      local_5c._0_2_ = 0;
      local_5c._2_2_ = 0x8000;
      local_60._0_2_ = 0;
      local_60._2_2_ = 0;
      local_64._0_2_ = 0x2c6b;
      local_64._2_2_ = 0x18c;
      fVar25 = fVar31;
      fVar31 = fVar29;
      fVar29 = fVar22;
      fVar22 = fVar27;
      TAsGenelCmp_SayiYuvarla(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),0);
      *(float10 *)(iVar12 + 0x28) = fVar28;
    }
    else {
      local_64._0_2_ = 0x2c02;
      local_64._2_2_ = 0x18c;
      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                    L"TOPLAM_ISK_DVZ");
      local_64._0_2_ = 0x2c07;
      local_64._2_2_ = 0x18c;
      fVar26 = fVar32;
      fVar32 = fVar27;
      fVar27 = fVar30;
      (**(code **)(*piVar13 + 0x5c))();
      local_54._0_2_ = SUB102(fVar25,0);
      local_54._2_2_ = (short)((unkuint10)fVar25 >> 0x10);
      local_50._0_2_ = (short)((unkuint10)fVar25 >> 0x20);
      local_50._2_2_ = (short)((unkuint10)fVar25 >> 0x30);
      local_4c = (undefined2)((unkuint10)fVar25 >> 0x40);
      local_58._0_2_ = 0x4000;
      local_58._2_2_ = 0;
      local_5c._0_2_ = 0;
      local_5c._2_2_ = 0x8000;
      local_60._0_2_ = 0;
      local_60._2_2_ = 0;
      local_64._0_2_ = 0x2c2a;
      local_64._2_2_ = 0x18c;
      fVar25 = fVar31;
      fVar31 = fVar29;
      fVar29 = fVar22;
      fVar22 = fVar27;
      TAsGenelCmp_SayiYuvarla(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),0);
      *(float10 *)(iVar12 + 0x28) = fVar28;
    }
  }
  local_64._0_2_ = 0x2c7c;
  local_64._2_2_ = 0x18c;
  fVar30 = fVar22;
  System__UStrLAsg(&local_28,L"TOPLAM_GENEL_");
  if (*(char *)(iVar16 + 0x118) == '\0') {
    local_64._0_2_ = 0x2e0e;
    local_64._2_2_ = 0x18c;
    cVar9 = TAsEFatura_Wolvox_IsExchange(*(undefined4 *)(in_stack_00000004 + -8));
    if (cVar9 == '\0') {
      local_64._0_2_ = 0x2ef4;
      local_64._2_2_ = 0x18c;
      System__UStrCat3(aiStack_1df4 + 0x4f0,local_28,&DAT_018c3ed0);
      local_64._0_2_ = 0x2f08;
      local_64._2_2_ = 0x18c;
      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                    aiStack_1df4[0x4f0]);
      local_64._0_2_ = 0x2f0d;
      local_64._2_2_ = 0x18c;
      (**(code **)(*piVar13 + 0x5c))();
      local_198 = (double)fVar25;
      local_64._0_2_ = 0x2f27;
      local_64._2_2_ = 0x18c;
      fVar23 = fVar30;
      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                    L"TEVKIFAT_TUTARI_KPB");
      local_64._0_2_ = 0x2f2c;
      local_64._2_2_ = 0x18c;
      (**(code **)(*piVar13 + 0x5c))();
      local_37c = fVar26 + (float10)local_198;
      local_64._0_2_ = 0x2f4c;
      local_64._2_2_ = 0x18c;
      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                    L"KPB_EKKESINTILER");
      local_64._0_2_ = 0x2f51;
      local_64._2_2_ = 0x18c;
      (**(code **)(*piVar13 + 0x5c))();
      local_484 = local_37c + fVar31;
      local_64._0_2_ = 0x2f73;
      local_64._2_2_ = 0x18c;
      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                    L"YUVARLAMA_KPB");
      local_64._0_2_ = 0x2f78;
      local_64._2_2_ = 0x18c;
      (**(code **)(*piVar13 + 0x5c))();
      fVar32 = local_484 - fVar32;
      local_6c._0_2_ = SUB102(fVar32,0);
      local_6c._2_2_ = (undefined2)((unkuint10)fVar32 >> 0x10);
      local_68 = (wchar_t *)((unkuint10)fVar32 >> 0x20);
      local_64._0_2_ = (undefined2)((unkuint10)fVar32 >> 0x40);
      local_70._0_2_ = 0x4000;
      local_70._2_2_ = 0;
      local_74._0_2_ = 0;
      local_74._2_2_ = 0x8000;
      local_78._0_2_ = 0;
      local_78._2_2_ = 0;
      local_7c = 0x2fa3;
      uStack_7a = 0x18c;
      TAsGenelCmp_SayiYuvarla(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),0);
      *(float10 *)(iVar12 + 0x18) = fVar29;
    }
    else {
      local_64._0_2_ = 0x2e29;
      local_64._2_2_ = 0x18c;
      System__UStrCat3(aiStack_1df4 + 0x4f1,local_28,&DAT_018c3ebc);
      local_64._0_2_ = 0x2e3d;
      local_64._2_2_ = 0x18c;
      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                    aiStack_1df4[0x4f1]);
      local_64._0_2_ = 0x2e42;
      local_64._2_2_ = 0x18c;
      (**(code **)(*piVar13 + 0x5c))();
      local_198 = (double)fVar25;
      local_64._0_2_ = 0x2e5c;
      local_64._2_2_ = 0x18c;
      fVar23 = fVar30;
      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                    L"TEVKIFAT_TUTARI_DVZ");
      local_64._0_2_ = 0x2e61;
      local_64._2_2_ = 0x18c;
      (**(code **)(*piVar13 + 0x5c))();
      local_37c = fVar26 + (float10)local_198;
      local_64._0_2_ = 0x2e81;
      local_64._2_2_ = 0x18c;
      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                    L"DVZ_EKKESINTILER");
      local_64._0_2_ = 0x2e86;
      local_64._2_2_ = 0x18c;
      (**(code **)(*piVar13 + 0x5c))();
      local_484 = local_37c + fVar31;
      local_64._0_2_ = 0x2ea8;
      local_64._2_2_ = 0x18c;
      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                    L"YUVARLAMA_DVZ");
      local_64._0_2_ = 0x2ead;
      local_64._2_2_ = 0x18c;
      (**(code **)(*piVar13 + 0x5c))();
      fVar32 = local_484 - fVar32;
      local_6c._0_2_ = SUB102(fVar32,0);
      local_6c._2_2_ = (undefined2)((unkuint10)fVar32 >> 0x10);
      local_68 = (wchar_t *)((unkuint10)fVar32 >> 0x20);
      local_64._0_2_ = (undefined2)((unkuint10)fVar32 >> 0x40);
      local_70._0_2_ = 0x4000;
      local_70._2_2_ = 0;
      local_74._0_2_ = 0;
      local_74._2_2_ = 0x8000;
      local_78._0_2_ = 0;
      local_78._2_2_ = 0;
      local_7c = 0x2ed8;
      uStack_7a = 0x18c;
      TAsGenelCmp_SayiYuvarla(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),0);
      *(float10 *)(iVar12 + 0x18) = fVar29;
    }
  }
  else {
    *(undefined4 *)(iVar16 + 0x40) = 0;
    *(undefined4 *)(iVar16 + 0x44) = 0;
    *(undefined2 *)(iVar16 + 0x48) = 0;
    local_64._0_2_ = 0x2ca8;
    local_64._2_2_ = 0x18c;
    System__UStrLAsg(&local_28,L"TOPLAM_ARA_");
    local_64._0_2_ = 0x2cb3;
    local_64._2_2_ = 0x18c;
    fVar23 = fVar30;
    cVar9 = TAsEFatura_Wolvox_IsExchange(*(undefined4 *)(in_stack_00000004 + -8));
    fVar30 = fVar22;
    if (cVar9 == '\0') {
      local_64._0_2_ = 0x2d72;
      local_64._2_2_ = 0x18c;
      System__UStrCat3(aiStack_1df4 + 0x4f2,local_28,&DAT_018c3ed0);
      local_64._0_2_ = 0x2d86;
      local_64._2_2_ = 0x18c;
      fVar22 = fVar27;
      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                    aiStack_1df4[0x4f2]);
      local_64._0_2_ = 0x2d8b;
      local_64._2_2_ = 0x18c;
      fVar27 = fVar29;
      (**(code **)(*piVar13 + 0x5c))();
      local_198 = (double)fVar25;
      local_64._0_2_ = 0x2da5;
      local_64._2_2_ = 0x18c;
      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                    L"TEVKIFAT_TUTARI_KPB");
      local_64._0_2_ = 0x2daa;
      local_64._2_2_ = 0x18c;
      (**(code **)(*piVar13 + 0x5c))();
      local_37c = fVar26 + (float10)local_198;
      local_64._0_2_ = 0x2dca;
      local_64._2_2_ = 0x18c;
      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                    L"YUVARLAMA_KPB");
      local_64._0_2_ = 0x2dcf;
      local_64._2_2_ = 0x18c;
      (**(code **)(*piVar13 + 0x5c))();
      fVar31 = local_37c - fVar31;
      local_6c._0_2_ = SUB102(fVar31,0);
      local_6c._2_2_ = (undefined2)((unkuint10)fVar31 >> 0x10);
      local_68 = (wchar_t *)((unkuint10)fVar31 >> 0x20);
      local_64._0_2_ = (undefined2)((unkuint10)fVar31 >> 0x40);
      local_70._0_2_ = 0x4000;
      local_70._2_2_ = 0;
      local_74._0_2_ = 0;
      local_74._2_2_ = 0x8000;
      local_78._0_2_ = 0;
      local_78._2_2_ = 0;
      local_7c = 0x2dfa;
      uStack_7a = 0x18c;
      TAsGenelCmp_SayiYuvarla(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),0);
      *(float10 *)(iVar12 + 0x18) = fVar32;
    }
    else {
      local_64._0_2_ = 0x2cce;
      local_64._2_2_ = 0x18c;
      System__UStrCat3(aiStack_1df4 + 0x4f3,local_28,&DAT_018c3ebc);
      local_64._0_2_ = 0x2ce2;
      local_64._2_2_ = 0x18c;
      fVar22 = fVar27;
      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                    aiStack_1df4[0x4f3]);
      local_64._0_2_ = 0x2ce7;
      local_64._2_2_ = 0x18c;
      fVar27 = fVar29;
      (**(code **)(*piVar13 + 0x5c))();
      local_198 = (double)fVar25;
      local_64._0_2_ = 0x2d01;
      local_64._2_2_ = 0x18c;
      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                    L"TEVKIFAT_TUTARI_DVZ");
      local_64._0_2_ = 0x2d06;
      local_64._2_2_ = 0x18c;
      (**(code **)(*piVar13 + 0x5c))();
      local_37c = fVar26 + (float10)local_198;
      local_64._0_2_ = 0x2d26;
      local_64._2_2_ = 0x18c;
      piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                    L"YUVARLAMA_DVZ");
      local_64._0_2_ = 0x2d2b;
      local_64._2_2_ = 0x18c;
      (**(code **)(*piVar13 + 0x5c))();
      fVar31 = local_37c - fVar31;
      local_6c._0_2_ = SUB102(fVar31,0);
      local_6c._2_2_ = (undefined2)((unkuint10)fVar31 >> 0x10);
      local_68 = (wchar_t *)((unkuint10)fVar31 >> 0x20);
      local_64._0_2_ = (undefined2)((unkuint10)fVar31 >> 0x40);
      local_70._0_2_ = 0x4000;
      local_70._2_2_ = 0;
      local_74._0_2_ = 0;
      local_74._2_2_ = 0x8000;
      local_78._0_2_ = 0;
      local_78._2_2_ = 0;
      local_7c = 0x2d56;
      uStack_7a = 0x18c;
      TAsGenelCmp_SayiYuvarla(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),0);
      *(float10 *)(iVar12 + 0x18) = fVar32;
    }
  }
  local_7c = 0x2fb2;
  uStack_7a = 0x18c;
  cVar9 = TAsEFatura_Wolvox_IsExchange(*(undefined4 *)(in_stack_00000004 + -8));
  if (cVar9 == '\0') {
    local_7c = 0x300a;
    uStack_7a = 0x18c;
    piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                  L"TOPLAM_ARA_KPB");
    local_7c = 0x300f;
    uStack_7a = 0x18c;
    (**(code **)(*piVar13 + 0x5c))();
    uStack_84._0_2_ = SUB102(fVar27,0);
    uStack_84._2_2_ = (undefined2)((unkuint10)fVar27 >> 0x10);
    uStack_80 = (undefined2)((unkuint10)fVar27 >> 0x20);
    uStack_7e = (undefined2)((unkuint10)fVar27 >> 0x30);
    local_7c = (undefined2)((unkuint10)fVar27 >> 0x40);
    uStack_88 = 0x4000;
    uStack_86 = 0;
    local_8c = (wchar_t *)0x80000000;
    local_90 = 0;
    local_94 = 0x3032;
    uStack_92 = 0x18c;
    TAsGenelCmp_SayiYuvarla(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),0);
    *(float10 *)(iVar12 + 8) = fVar22;
  }
  else {
    local_7c = 0x2fc9;
    uStack_7a = 0x18c;
    piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                  L"TOPLAM_ARA_DVZ");
    local_7c = 0x2fce;
    uStack_7a = 0x18c;
    (**(code **)(*piVar13 + 0x5c))();
    uStack_84._0_2_ = SUB102(fVar27,0);
    uStack_84._2_2_ = (undefined2)((unkuint10)fVar27 >> 0x10);
    uStack_80 = (undefined2)((unkuint10)fVar27 >> 0x20);
    uStack_7e = (undefined2)((unkuint10)fVar27 >> 0x30);
    local_7c = (undefined2)((unkuint10)fVar27 >> 0x40);
    uStack_88 = 0x4000;
    uStack_86 = 0;
    local_8c = (wchar_t *)0x80000000;
    local_90 = 0;
    local_94 = 0x2ff1;
    uStack_92 = 0x18c;
    TAsGenelCmp_SayiYuvarla(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),0);
    *(float10 *)(iVar12 + 8) = fVar22;
  }
  local_94 = 0x3041;
  uStack_92 = 0x18c;
  cVar9 = TAsEFatura_Wolvox_IsExchange(*(undefined4 *)(in_stack_00000004 + -8));
  if (cVar9 == '\0') {
    local_94 = 0x3099;
    uStack_92 = 0x18c;
    piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                  L"TOPLAM_ALT_KPB");
    local_94 = 0x309e;
    uStack_92 = 0x18c;
    (**(code **)(*piVar13 + 0x5c))();
    local_9c = SUB104(fVar30,0);
    uStack_98 = (undefined *)((unkuint10)fVar30 >> 0x20);
    local_94 = (undefined2)((unkuint10)fVar30 >> 0x40);
    uStack_a0 = 0x4000;
    uStack_9e = 0;
    uStack_a4 = 0;
    uStack_a2 = 0x8000;
    uStack_a8._0_2_ = 0;
    uStack_a8._2_2_ = 0;
    local_ac = L"篛魈䖋謈\xf840⳨\x88㰀༄垅\x03謀ࡅ䂋诸ᲀ\x01Ԁ¬";
    TAsGenelCmp_SayiYuvarla(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),0);
    *(float10 *)(iVar12 + 0x48) = fVar23;
  }
  else {
    local_94 = 0x3058;
    uStack_92 = 0x18c;
    piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                                  L"TOPLAM_ALT_DVZ");
    local_94 = 0x305d;
    uStack_92 = 0x18c;
    (**(code **)(*piVar13 + 0x5c))();
    local_9c = SUB104(fVar30,0);
    uStack_98 = (undefined *)((unkuint10)fVar30 >> 0x20);
    local_94 = (undefined2)((unkuint10)fVar30 >> 0x40);
    uStack_a0 = 0x4000;
    uStack_9e = 0;
    uStack_a4 = 0;
    uStack_a2 = 0x8000;
    uStack_a8._0_2_ = 0;
    uStack_a8._2_2_ = 0;
    local_ac = (wchar_t *)0x18c3080;
    TAsGenelCmp_SayiYuvarla(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),0);
    *(float10 *)(iVar12 + 0x48) = fVar23;
  }
  local_ac = L"м蔏͗";
  cVar9 = TAsEFatura_Wolvox_GetEntegrator(*(undefined4 *)(in_stack_00000004 + -8));
  if (cVar9 == '\x04') {
    local_ac = L"䖋胼袸";
    System__UStrAsg(*(int *)(*(int *)(in_stack_00000004 + -8) + 0x11c) + 0xac,
                 *(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x138));
    if (*(char *)(iVar16 + 0x88) == '\x01') {
      local_ac = (wchar_t *)(aiStack_1df4 + 0x4ef);
      uStack_b0 = 0x18c3120;
      uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),
                            L"EFATURA_SABLONKODU");
      uStack_b0 = 0x18c312b;
      TMyField_GetAsString(uVar11,aiStack_1df4 + 0x4ee);
      local_198._0_5_ = CONCAT14(0x11,aiStack_1df4[0x4ee]);
      uStack_b0 = 0x18c3150;
      SysUtils_Format(L"#EFN_SERINO_TERCIHI#%s#",&local_198,0);
      local_ac = L"䖋胼覸";
      string__Add(*(undefined4 *)(iVar16 + 0x5c),aiStack_1df4[0x4ef]);
    }
    if (*(char *)(iVar16 + 0x89) == '\x02') {
      local_ac = L"ძ䖋诼局ᢺ豺\xe801楙ﾫ䖋胼좸";
      string__Add(*(undefined4 *)(iVar16 + 0x5c),&DAT_018c79d4);
    }
    else {
      local_ac = L"䖋胼좸";
      string__Add(*(undefined4 *)(iVar16 + 0x5c),&DAT_018c7a18);
    }
    if (*(char *)(iVar16 + 200) != '\0') {
      if (*(int *)(iVar16 + 0xc4) != 0) {
        local_ac = (wchar_t *)(aiStack_1df4 + 0x4ed);
        local_198._0_5_ = CONCAT14(0x11,*(undefined4 *)(iVar16 + 0xc4));
        uStack_b0 = 0x18c31da;
        SysUtils_Format(L"##internetSatis_webAdresi#Web Adresi: %s",&local_198,0);
        local_ac = L"閍\xf5c0\xffff䖋࿼肶°";
        string__Add(*(undefined4 *)(iVar16 + 0x5c),aiStack_1df4[0x4ed]);
      }
      local_ac = L"붃\xf5c0\xffff琀赒벅\xfff5僿閍\xf5b8\xffff䖋࿼肶°";
      AsUBL_GetOdemeTuruStr(*(undefined1 *)(iVar16 + 0xb0),aiStack_1df4 + 0x4ec);
      if (aiStack_1df4[0x4ec] != 0) {
        local_ac = (wchar_t *)(aiStack_1df4 + 0x4eb);
        uStack_b0 = 0x18c3225;
        AsUBL_GetOdemeTuruStr(*(undefined1 *)(iVar16 + 0xb0),aiStack_1df4 + 0x4ea);
        local_198._0_5_ = CONCAT14(0x11,aiStack_1df4[0x4ea]);
        uStack_b0 = 0x18c324a;
        SysUtils_Format(&DAT_018c7ab0,&local_198,0);
        local_ac = L"䖋菼벸";
        string__Add(*(undefined4 *)(iVar16 + 0x5c),aiStack_1df4[0x4eb]);
      }
      if (*(int *)(iVar16 + 0xbc) != 0) {
        local_ac = (wchar_t *)(aiStack_1df4 + 0x4e9);
        local_198._0_5_ = CONCAT14(0x11,*(undefined4 *)(iVar16 + 0xbc));
        uStack_b0 = 0x18c3296;
        SysUtils_Format(&DAT_018c7b14,&local_198,0);
        local_ac = L"薍\xf5b0\xffff譐ﱅ냿\x94";
        string__Add(*(undefined4 *)(iVar16 + 0x5c),aiStack_1df4[0x4e9]);
      }
      local_ac = (wchar_t *)(aiStack_1df4 + 0x4e8);
      uStack_b0 = *(undefined4 *)(iVar16 + 0x94);
      uStack_b4._0_2_ = (undefined2)*(undefined4 *)(iVar16 + 0x90);
      uStack_b4._2_2_ = (undefined2)((uint)*(undefined4 *)(iVar16 + 0x90) >> 0x10);
      uStack_b8 = 13000;
      uStack_b6 = 0x18c;
      AsEGenelU_GetDateToXML(aiStack_1df4 + 0x4e7);
      local_198._0_5_ = CONCAT14(0x11,aiStack_1df4[0x4e7]);
      uStack_b8 = 0x32ed;
      uStack_b6 = 0x18c;
      SysUtils_Format(&DAT_018c7b88,&local_198,0);
      uStack_b4._0_2_ = 0x32fe;
      uStack_b4._2_2_ = 0x18c;
      string__Add(*(undefined4 *)(iVar16 + 0x5c),aiStack_1df4[0x4e8]);
      uStack_b4 = aiStack_1df4 + 0x4e6;
      iVar12 = *(int *)(*(int *)(in_stack_00000004 + -8) + 0x48);
      uVar11 = *(undefined4 *)(iVar12 + 0x38c);
      uStack_b8 = (undefined2)uVar11;
      uStack_b6 = (undefined2)((uint)uVar11 >> 0x10);
      local_bc = *(wchar_t **)(iVar12 + 0x388);
      local_c0 = 0x3325;
      uStack_be = 0x18c;
      AsEGenelU_GetDateToXML(aiStack_1df4 + 0x4e5);
      local_198._0_5_ = CONCAT14(0x11,aiStack_1df4[0x4e5]);
      local_c0 = 0x334a;
      uStack_be = 0x18c;
      SysUtils_Format(&DAT_018c7bf0,&local_198,0);
      local_bc = 
      L"薍\xf5a0\xffff롐籤ƌ薉﹬\xffff藆ﹰ\xffff贑沕\xfffe㏿룉粀ƌﻨ뗋课ꂕ\xfff5诿ﱅ䂋\xe85c村ﾫ䖋菼킸"
      ;
      string__Add(*(undefined4 *)(iVar16 + 0x5c),aiStack_1df4[0x4e6]);
      local_bc = (wchar_t *)(aiStack_1df4 + 0x4e4);
      local_198 = (double)CONCAT35(local_198._5_3_,0x11018c7c64);
      local_c0 = 0x3386;
      uStack_be = 0x18c;
      SysUtils_Format(&DAT_018c7c80,&local_198,0);
      local_bc = L"䖋菼킸";
      string__Add(*(undefined4 *)(iVar16 + 0x5c),aiStack_1df4[0x4e4]);
      if (*(int *)(iVar16 + 0xd0) != 0) {
        local_bc = (wchar_t *)(aiStack_1df4 + 0x4e3);
        local_198._0_5_ = CONCAT14(0x11,*(undefined4 *)(iVar16 + 0xd0));
        local_c0 = 0x33d2;
        uStack_be = 0x18c;
        SysUtils_Format(&DAT_018c7d10,&local_198,0);
        local_bc = L"䖋菼첸";
        string__Add(*(undefined4 *)(iVar16 + 0x5c),aiStack_1df4[0x4e3]);
      }
      if (*(int *)(iVar16 + 0xcc) != 0) {
        local_bc = (wchar_t *)(aiStack_1df4 + 0x4e2);
        local_198._0_5_ = CONCAT14(0x11,*(undefined4 *)(iVar16 + 0xcc));
        local_c0 = 0x341e;
        uStack_be = 0x18c;
        SysUtils_Format(&DAT_018c7db0,&local_198,0);
        local_bc = L"쀳奚摙ႉ絨谷贁颅\xfff5뫿d";
        string__Add(*(undefined4 *)(iVar16 + 0x5c),aiStack_1df4[0x4e2]);
      }
    }
  }
  uVar11 = CONCAT22(uStack_9e,uStack_a0);
  *in_FS_OFFSET = CONCAT22(uStack_a8._2_2_,(undefined2)uStack_a8);
  uStack_a0 = 0x377d;
  uStack_9e = 0x18c;
  uStack_a4 = 0x344c;
  uStack_a2 = 0x18c;
  System__LStrArrayClr(aiStack_1df4 + 0x4e2,100,uVar11);
  uStack_a4 = 0x345c;
  uStack_a2 = 0x18c;
  System__LStrArrayClr(&local_8dc,0xd);
  uStack_a4 = 0x3472;
  uStack_a2 = 0x18c;
  System__FinalizeArray(local_8a8,&DAT_00401304,9);
  uStack_a4 = 0x3482;
  uStack_a2 = 0x18c;
  System__LStrArrayClr(&local_818,0x16);
  uStack_a4 = 0x348d;
  uStack_a2 = 0x18c;
  Variants__VarClr(local_7c0);
  uStack_a4 = 0x349d;
  uStack_a2 = 0x18c;
  System__LStrArrayClr(&local_7b0,4);
  uStack_a4 = 0x34a8;
  uStack_a2 = 0x18c;
  Variants__VarClr(local_7a0);
  uStack_a4 = 0x34b8;
  uStack_a2 = 0x18c;
  System__LStrArrayClr(&local_790,4);
  uStack_a4 = 0x34c3;
  uStack_a2 = 0x18c;
  Variants__VarClr(local_780);
  uStack_a4 = 0x34d3;
  uStack_a2 = 0x18c;
  System__LStrArrayClr(&local_770,4);
  uStack_a4 = 0x34de;
  uStack_a2 = 0x18c;
  Variants__VarClr(local_760);
  uStack_a4 = 0x34ee;
  uStack_a2 = 0x18c;
  System__LStrArrayClr(&local_750,4);
  uStack_a4 = 0x34f9;
  uStack_a2 = 0x18c;
  Variants__VarClr(local_740);
  uStack_a4 = 0x3509;
  uStack_a2 = 0x18c;
  System__LStrArrayClr(&local_730,4);
  uStack_a4 = 0x3514;
  uStack_a2 = 0x18c;
  Variants__VarClr(local_720);
  uStack_a4 = 0x3524;
  uStack_a2 = 0x18c;
  System__LStrArrayClr(&local_710,4);
  uStack_a4 = 0x352f;
  uStack_a2 = 0x18c;
  Variants__VarClr(local_700);
  uStack_a4 = 0x353f;
  uStack_a2 = 0x18c;
  System__LStrArrayClr(&local_6f0,4);
  uStack_a4 = 0x354a;
  uStack_a2 = 0x18c;
  Variants__VarClr(local_6e0);
  uStack_a4 = 0x355a;
  uStack_a2 = 0x18c;
  System__LStrArrayClr(&local_6d0,4);
  uStack_a4 = 0x3565;
  uStack_a2 = 0x18c;
  Variants__VarClr(local_6c0);
  uStack_a4 = 0x3575;
  uStack_a2 = 0x18c;
  System__LStrArrayClr(&local_6b0,4);
  uStack_a4 = 0x3580;
  uStack_a2 = 0x18c;
  Variants__VarClr(local_6a0);
  uStack_a4 = 0x3590;
  uStack_a2 = 0x18c;
  System__LStrArrayClr(&local_690,4);
  uStack_a4 = 0x359b;
  uStack_a2 = 0x18c;
  Variants__VarClr(local_680);
  uStack_a4 = 0x35ab;
  uStack_a2 = 0x18c;
  System__LStrArrayClr(&local_670,4);
  uStack_a4 = 0x35b6;
  uStack_a2 = 0x18c;
  Variants__VarClr(local_660);
  uStack_a4 = 0x35c6;
  uStack_a2 = 0x18c;
  System__LStrArrayClr(&local_650,0xe);
  uStack_a4 = 0x35d1;
  uStack_a2 = 0x18c;
  Variants__VarClr(&local_618);
  uStack_a4 = 0x35e1;
  uStack_a2 = 0x18c;
  System__LStrArrayClr(auStack_614 + 3,7);
  uStack_a4 = 0x35ec;
  uStack_a2 = 0x18c;
  Variants__VarClr(&local_5ec);
  uStack_a4 = 0x35fc;
  uStack_a2 = 0x18c;
  System__LStrArrayClr(auStack_5e8 + 3,0x1f);
  uStack_a4 = 0x3607;
  uStack_a2 = 0x18c;
  Variants__VarClr(&local_560);
  uStack_a4 = 0x3617;
  uStack_a2 = 0x18c;
  System__LStrArrayClr(local_550,0x14);
  uStack_a4 = 0x3622;
  uStack_a2 = 0x18c;
  Variants__VarClr(&local_500);
  uStack_a4 = 0x3632;
  uStack_a2 = 0x18c;
  System__LStrArrayClr(auStack_4fc + 3,5);
  uStack_a4 = 0x363d;
  uStack_a2 = 0x18c;
  System__LStrClr(&local_4d4);
  uStack_a4 = 0x3648;
  uStack_a2 = 0x18c;
  Variants__VarClr(local_4d0);
  uStack_a4 = 0x3658;
  uStack_a2 = 0x18c;
  System__LStrArrayClr(&local_4c0,3);
  uStack_a4 = 0x3663;
  uStack_a2 = 0x18c;
  Variants__VarClr(local_4b4);
  uStack_a4 = 0x3673;
  uStack_a2 = 0x18c;
  System__LStrArrayClr(&local_4a4,2);
  uStack_a4 = 0x3683;
  uStack_a2 = 0x18c;
  System__LStrArrayClr(&local_478,0xb);
  uStack_a4 = 0x3693;
  uStack_a2 = 0x18c;
  System__LStrArrayClr(&local_44c,5);
  uStack_a4 = 0x369e;
  uStack_a2 = 0x18c;
  Variants__VarClr(&local_438);
  uStack_a4 = 0x36ae;
  uStack_a2 = 0x18c;
  System__LStrArrayClr(auStack_434 + 3,0xc);
  uStack_a4 = 0x36b9;
  uStack_a2 = 0x18c;
  Variants__VarClr(&local_3f8);
  uStack_a4 = 0x36c9;
  uStack_a2 = 0x18c;
  System__LStrArrayClr(auStack_3f4 + 3,0x1b);
  uStack_a4 = 0x36d9;
  uStack_a2 = 0x18c;
  System__LStrArrayClr(local_370,0xc);
  uStack_a4 = 0x36ef;
  uStack_a2 = 0x18c;
  System__FinalizeArray(local_340,&DAT_00401304,2);
  uStack_a4 = 0x36ff;
  uStack_a2 = 0x18c;
  System__LStrArrayClr(local_320,0x20);
  uStack_a4 = 0x370f;
  uStack_a2 = 0x18c;
  System__LStrArrayClr(local_298,5);
  uStack_a4 = 0x371f;
  uStack_a2 = 0x18c;
  System__LStrArrayClr(&local_280,2);
  uStack_a4 = 0x372a;
  uStack_a2 = 0x18c;
  System__LStrClr(&local_260);
  uStack_a4 = 0x3735;
  uStack_a2 = 0x18c;
  System__LStrClr(&local_284);
  uStack_a4 = 0x3745;
  uStack_a2 = 0x18c;
  System__LStrArrayClr(&local_25c,7);
  uStack_a4 = 0x3755;
  uStack_a2 = 0x18c;
  System__LStrArrayClr(&local_230,0x26);
  uStack_a4 = 0x3765;
  uStack_a2 = 0x18c;
  System__LStrArrayClr(&local_190,2);
  uStack_a4 = 0x3772;
  uStack_a2 = 0x18c;
  System__LStrArrayClr(&local_5c,0x15);
  return;
LAB_018be18e:
  if (*(char *)(CONCAT22(local_70._2_2_,(undefined2)local_70) + 0xa5) != '\0')
  goto code_r0x018be19e;
  if (bVar20) {
    if (bVar20) {
      uStack_a0 = 0xdfdd;
      uStack_9e = 0x18b;
      SysUtils_Trim(*(undefined4 *)(in_stack_00000004 + -0x5c),&local_52c);
      if (local_52c != 0) goto LAB_018bdfe6;
    }
  }
  else {
LAB_018bdfe6:
    uStack_a0 = 0xdff6;
    uStack_9e = 0x18b;
    System__UStrCat(in_stack_00000004 + -0x5c,&DAT_018c5d28);
  }
  bVar20 = false;
  uStack_a0 = 0xe008;
  uStack_9e = 0x18b;
  piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_70._2_2_,(undefined2)local_70),L"ALAN_ADI");
  uStack_a0 = 0xe013;
  uStack_9e = 0x18b;
  (**(code **)(*piVar13 + 0x74))(piVar13,&local_534);
  uStack_a0 = 0xe021;
  uStack_9e = 0x18b;
  uVar11 = TDataSet_FieldByName(CONCAT22(local_74._2_2_,(undefined2)local_74),local_534);
  uStack_a0 = 0xe02c;
  uStack_9e = 0x18b;
  TField_GetDisplayText(uVar11,&local_530);
  if (local_530 != 0) {
    uStack_a0 = 0xe046;
    uStack_9e = 0x18b;
    piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_70._2_2_,(undefined2)local_70),L"ALAN_ADI");
    uStack_a0 = 0xe051;
    uStack_9e = 0x18b;
    (**(code **)(*piVar13 + 0x74))(piVar13,&local_538);
    uStack_a0 = 0xe05f;
    uStack_9e = 0x18b;
    iVar16 = TDataSet_FieldByName(CONCAT22(local_74._2_2_,(undefined2)local_74),local_538);
    if (*(char *)(iVar16 + 0x44) == '\x06') {
      uStack_a0 = 0xe072;
      uStack_9e = 0x18b;
      piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_70._2_2_,(undefined2)local_70),L"HASSASIYET");
      uStack_a0 = 0xe077;
      uStack_9e = 0x18b;
      iVar16 = (**(code **)(*piVar13 + 100))();
      if (iVar16 < 1) goto LAB_018be0e2;
      uStack_a0 = 0xe088;
      uStack_9e = 0x18b;
      piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_70._2_2_,(undefined2)local_70),L"ALAN_ADI");
      uStack_a0 = 0xe093;
      uStack_9e = 0x18b;
      (**(code **)(*piVar13 + 0x74))(piVar13,&local_53c);
      uStack_a0 = 0xe0a1;
      uStack_9e = 0x18b;
      piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_74._2_2_,(undefined2)local_74),local_53c);
      uStack_a0 = 0xe0a6;
      uStack_9e = 0x18b;
      (**(code **)(*piVar13 + 0x5c))();
      uStack_a8._0_2_ = SUB102(fVar32,0);
      uStack_a8._2_2_ = (undefined2)((unkuint10)fVar32 >> 0x10);
      uStack_a4 = (undefined2)((unkuint10)fVar32 >> 0x20);
      uStack_a2 = (undefined2)((unkuint10)fVar32 >> 0x30);
      uStack_a0 = (undefined2)((unkuint10)fVar32 >> 0x40);
      local_ac = 
      L"ႋ勿譤跐쒍\xfffa诿ࡅ䂋\xe8f8飪\xffff薋醙\xffff喍\xe8f0䉜ﺶ⻫撺豅謁鑅쇨햂跾삕\xfffa诿（瑑開變\xffff䖋\xe890芨ﻕ喍\xe8f0蒰ﻔꢺ豅謁鑅鏨햂跾뢕\xfffa诿（瑑薋視\xffff閍謁\xffff蟨뗡菾벽\xfffaÿ㍴ꢺ豅謁鑅懨햂跾뒕\xfffa诿（瑑뗿華\xffff큨豅！\xf075䖍뫰\x03"
      ;
      fVar25 = fVar30;
      piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_70._2_2_,(undefined2)local_70),L"HASSASIYET");
      local_ac = 
      L"킋趍醙\xffff䖋謈\xf840\xeae8ﾘ诿쒅\xfffa跿\xf055峨뙂\xebfe먮䕤ƌ䖋\xe894苁ﻕ閍變\xffffࢋ凿譴삕\xfffa诿遅꣨햂跾\xf055냨풄뫾䖨ƌ䖋\xe894芓ﻕ閍視\xffffࢋ凿譴뢅\xfffa跿법\xfffa\xe8ff\xe187ﺵ붃謁\xffff琀먳䖨ƌ䖋\xe894艡ﻕ閍華\xffffࢋ凿ｴ뒵\xfffa棿䗐ƌ痿跰\xf045κ"
      ;
      uVar11 = (**(code **)(*piVar13 + 100))();
      local_ac = 
      L"薋醙\xffff喍\xe8f0䉜ﺶ⻫撺豅謁鑅쇨햂跾삕\xfffa诿（瑑開變\xffff䖋\xe890芨ﻕ喍\xe8f0蒰ﻔꢺ豅謁鑅鏨햂跾뢕\xfffa诿（瑑薋視\xffff閍謁\xffff蟨뗡菾벽\xfffaÿ㍴ꢺ豅謁鑅懨햂跾뒕\xfffa诿（瑑뗿華\xffff큨豅！\xf075䖍뫰\x03"
      ;
      TAsEFatura_Wolvox_HassasiyetAyarla(*(undefined4 *)(in_stack_00000004 + -8),uVar11,&local_540);
      local_ac = 
      L"⻫撺豅謁鑅쇨햂跾삕\xfffa诿（瑑開變\xffff䖋\xe890芨ﻕ喍\xe8f0蒰ﻔꢺ豅謁鑅鏨햂跾뢕\xfffa诿（瑑薋視\xffff閍謁\xffff蟨뗡菾벽\xfffaÿ㍴ꢺ豅謁鑅懨햂跾뒕\xfffa诿（瑑뗿華\xffff큨豅！\xf075䖍뫰\x03"
      ;
      SysUtils_FormatFloat(local_540,&stack0xffffffec);
      fVar32 = fVar26;
      fVar26 = fVar29;
      fVar29 = fVar22;
      fVar22 = fVar23;
      fVar23 = fVar28;
      fVar28 = in_ST6;
      in_ST6 = fVar30;
      fVar30 = fVar25;
    }
    else {
LAB_018be0e2:
      uStack_a0 = 0xe0ef;
      uStack_9e = 0x18b;
      piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_70._2_2_,(undefined2)local_70),L"ALAN_ADI");
      uStack_a0 = 0xe0fa;
      uStack_9e = 0x18b;
      (**(code **)(*piVar13 + 0x74))(piVar13,&local_544);
      local_ac = 
      L"喍\xe8f0蒰ﻔꢺ豅謁鑅鏨햂跾뢕\xfffa诿（瑑薋視\xffff閍謁\xffff蟨뗡菾벽\xfffaÿ㍴ꢺ豅謁鑅懨햂跾뒕\xfffa诿（瑑뗿華\xffff큨豅！\xf075䖍뫰\x03"
      ;
      uVar11 = TDataSet_FieldByName(CONCAT22(local_74._2_2_,(undefined2)local_74),local_544);
      local_ac = 
      L"ꢺ豅謁鑅鏨햂跾뢕\xfffa诿（瑑薋視\xffff閍謁\xffff蟨뗡菾벽\xfffaÿ㍴ꢺ豅謁鑅懨햂跾뒕\xfffa诿（瑑뗿華\xffff큨豅！\xf075䖍뫰\x03"
      ;
      TField_GetDisplayText(uVar11,&stack0xffffffec);
    }
    local_ac = 
    L"閍視\xffffࢋ凿譴뢅\xfffa跿법\xfffa\xe8ff\xe187ﺵ붃謁\xffff琀먳䖨ƌ䖋\xe894艡ﻕ閍華\xffffࢋ凿ｴ뒵\xfffa棿䗐ƌ痿跰\xf045κ"
    ;
    piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_70._2_2_,(undefined2)local_70),L"ALAN_ADI_XML");
    local_ac = 
    L"薋視\xffff閍謁\xffff蟨뗡菾벽\xfffaÿ㍴ꢺ豅謁鑅懨햂跾뒕\xfffa诿（瑑뗿華\xffff큨豅！\xf075䖍뫰\x03"
    ;
    (**(code **)(*piVar13 + 0x74))(piVar13,&local_54c);
    uStack_a0 = 0xe139;
    uStack_9e = 0x18b;
    SysUtils_Trim(local_54c,&local_548);
    if (local_548 != 0) {
      uStack_a0 = 0xe14f;
      uStack_9e = 0x18b;
      piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_70._2_2_,(undefined2)local_70),L"ALAN_ADI_XML");
      uStack_a0 = 0xe15a;
      uStack_9e = 0x18b;
      (**(code **)(*piVar13 + 0x74))(piVar13,local_550);
      local_94 = local_550._0_2_;
      uStack_92 = local_550._2_2_;
      uStack_98 = &DAT_018c45d0;
      uStack_a0 = 0xe175;
      uStack_9e = 0x18b;
      local_9c = (undefined1 *)unaff_ESI;
      System__UStrCatN(&stack0xffffffec,3);
    }
    uStack_a0 = 0xe183;
    uStack_9e = 0x18b;
    System__UStrCat(in_stack_00000004 + -0x5c,unaff_ESI);
  }
  uStack_a0 = 0xe18e;
  uStack_9e = 0x18b;
  TDataSet_Next(CONCAT22(local_70._2_2_,(undefined2)local_70));
  goto LAB_018be18e;
code_r0x018be19e:
  uStack_a0 = 0xe1b4;
  uStack_9e = 0x18b;
  TAsGenelCmp_SQLCalistir2(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),
               CONCAT22(local_70._2_2_,(undefined2)local_70),
               L"SELECT * FROM EFATURA_OPSALAN WHERE MODUL_KODU=\'STOK\'");
  uStack_a0 = 0;
  uStack_9e = 0;
  uStack_a4 = 0;
  uStack_a2 = 0;
  uStack_a8._0_2_ = 0xe1cb;
  uStack_a8._2_2_ = 0x18b;
  piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),L"BLSTKODU"
                               );
  uStack_a8._0_2_ = 0xe1d0;
  uStack_a8._2_2_ = 0x18b;
  local_ac = (wchar_t *)(**(code **)(*piVar13 + 0x68))();
  uStack_a8._0_2_ = (undefined2)extraout_EDX_05;
  uStack_a8._2_2_ = (undefined2)((uint)extraout_EDX_05 >> 0x10);
  uStack_b0 = 0x18be1dd;
  Variants__VarFromInt64(&local_560);
  local_240 = local_560;
  *(undefined4 *)(local_23c + (uint)bVar21 * -8) = auStack_55c[(uint)bVar21 * -2];
  (&local_238)[(uint)bVar21 * -2 + (uint)bVar21 * -2] =
       auStack_55c[(uint)bVar21 * -2 + (uint)bVar21 * -2 + 1];
  (&local_238 + (uint)bVar21 * -2 + (uint)bVar21 * -2)[(uint)bVar21 * -2 + 1] =
       (auStack_55c + (uint)bVar21 * -2 + (uint)bVar21 * -2 + 1)[(uint)bVar21 * -2 + 1];
  uStack_a8._0_2_ = 0xe20d;
  uStack_a8._2_2_ = 0x18b;
  TAsGenelCmp_DataSetAcIntA(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),
               *(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xd8),&local_240);
  uStack_a8._0_2_ = 0xe215;
  uStack_a8._2_2_ = 0x18b;
  TDataSet_First(CONCAT22(local_70._2_2_,(undefined2)local_70));
  bVar20 = true;
  while (*(char *)(CONCAT22(local_70._2_2_,(undefined2)local_70) + 0xa5) == '\0') {
    if (bVar20) {
      if (bVar20) {
        uStack_a8._0_2_ = 0xe235;
        uStack_a8._2_2_ = 0x18b;
        SysUtils_Trim(*(undefined4 *)(in_stack_00000004 + -0x5c),&local_564);
        if (local_564 != 0) goto LAB_018be23e;
      }
    }
    else {
LAB_018be23e:
      uStack_a8._0_2_ = 0xe24e;
      uStack_a8._2_2_ = 0x18b;
      System__UStrCat(in_stack_00000004 + -0x5c,&DAT_018c5d28);
    }
    bVar20 = false;
    uStack_a8._0_2_ = 0xe260;
    uStack_a8._2_2_ = 0x18b;
    piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_70._2_2_,(undefined2)local_70),L"ALAN_ADI");
    uStack_a8._0_2_ = 0xe26b;
    uStack_a8._2_2_ = 0x18b;
    (**(code **)(*piVar13 + 0x74))(piVar13,&local_56c);
    uStack_a8._0_2_ = 0xe282;
    uStack_a8._2_2_ = 0x18b;
    uVar11 = TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xd8),local_56c);
    uStack_a8._0_2_ = 0xe28d;
    uStack_a8._2_2_ = 0x18b;
    TField_GetDisplayText(uVar11,&local_568);
    if (local_568 != 0) {
      uStack_a8._0_2_ = 0xe2a7;
      uStack_a8._2_2_ = 0x18b;
      piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_70._2_2_,(undefined2)local_70),L"ALAN_ADI");
      uStack_a8._0_2_ = 0xe2b2;
      uStack_a8._2_2_ = 0x18b;
      (**(code **)(*piVar13 + 0x74))(piVar13,&local_570);
      uStack_a8._0_2_ = 0xe2c9;
      uStack_a8._2_2_ = 0x18b;
      iVar16 = TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xd8),local_570);
      if (*(char *)(iVar16 + 0x44) == '\x06') {
        uStack_a8._0_2_ = 0xe2e0;
        uStack_a8._2_2_ = 0x18b;
        piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_70._2_2_,(undefined2)local_70),L"HASSASIYET");
        uStack_a8._0_2_ = 0xe2e5;
        uStack_a8._2_2_ = 0x18b;
        iVar16 = (**(code **)(*piVar13 + 100))();
        if (iVar16 < 1) goto LAB_018be359;
        uStack_a8._0_2_ = 0xe2f6;
        uStack_a8._2_2_ = 0x18b;
        piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_70._2_2_,(undefined2)local_70),L"ALAN_ADI");
        uStack_a8._0_2_ = 0xe301;
        uStack_a8._2_2_ = 0x18b;
        (**(code **)(*piVar13 + 0x74))(piVar13,&local_574);
        uStack_a8._0_2_ = 0xe318;
        uStack_a8._2_2_ = 0x18b;
        piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xd8),
                                      local_574);
        uStack_a8._0_2_ = 0xe31d;
        uStack_a8._2_2_ = 0x18b;
        (**(code **)(*piVar13 + 0x5c))();
        uStack_b0 = SUB104(fVar32,0);
        local_ac = (wchar_t *)((unkuint10)fVar32 >> 0x20);
        uStack_a8._0_2_ = (undefined2)((unkuint10)fVar32 >> 0x40);
        uStack_b4._0_2_ = 0xe331;
        uStack_b4._2_2_ = 0x18b;
        fVar25 = fVar30;
        piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_70._2_2_,(undefined2)local_70),L"HASSASIYET");
        uStack_b4._0_2_ = 0xe336;
        uStack_b4._2_2_ = 0x18b;
        uVar11 = (**(code **)(*piVar13 + 100))();
        uStack_b4._0_2_ = 0xe349;
        uStack_b4._2_2_ = 0x18b;
        TAsEFatura_Wolvox_HassasiyetAyarla(*(undefined4 *)(in_stack_00000004 + -8),uVar11,&local_578);
        uStack_b4._0_2_ = 0xe357;
        uStack_b4._2_2_ = 0x18b;
        SysUtils_FormatFloat(local_578,&stack0xffffffec);
        fVar32 = fVar26;
        fVar26 = fVar29;
        fVar29 = fVar22;
        fVar22 = fVar23;
        fVar23 = fVar28;
        fVar28 = in_ST6;
        in_ST6 = fVar30;
        fVar30 = fVar25;
      }
      else {
LAB_018be359:
        uStack_a8._0_2_ = 0xe366;
        uStack_a8._2_2_ = 0x18b;
        piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_70._2_2_,(undefined2)local_70),L"ALAN_ADI");
        uStack_a8._0_2_ = 0xe371;
        uStack_a8._2_2_ = 0x18b;
        (**(code **)(*piVar13 + 0x74))(piVar13,&local_57c);
        uStack_b4._0_2_ = 0xe388;
        uStack_b4._2_2_ = 0x18b;
        uVar11 = TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xd8),local_57c);
        uStack_b4._0_2_ = 0xe390;
        uStack_b4._2_2_ = 0x18b;
        TField_GetDisplayText(uVar11,&stack0xffffffec);
      }
      uStack_b4._0_2_ = 0xe39d;
      uStack_b4._2_2_ = 0x18b;
      piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_70._2_2_,(undefined2)local_70),L"ALAN_ADI_XML");
      uStack_b4._0_2_ = 0xe3a8;
      uStack_b4._2_2_ = 0x18b;
      (**(code **)(*piVar13 + 0x74))(piVar13,&local_584);
      uStack_a8._0_2_ = 0xe3b9;
      uStack_a8._2_2_ = 0x18b;
      SysUtils_Trim(local_584,&local_580);
      if (local_580 != 0) {
        uStack_a8._0_2_ = 0xe3cf;
        uStack_a8._2_2_ = 0x18b;
        piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_70._2_2_,(undefined2)local_70),L"ALAN_ADI_XML")
        ;
        uStack_a8._0_2_ = 0xe3da;
        uStack_a8._2_2_ = 0x18b;
        (**(code **)(*piVar13 + 0x74))(piVar13,&local_588);
        local_9c = (undefined1 *)local_588;
        uStack_a0 = 0x45d0;
        uStack_9e = 0x18c;
        uStack_a8._0_2_ = 0xe3f5;
        uStack_a8._2_2_ = 0x18b;
        uStack_a4 = uVar4;
        uStack_a2 = uVar6;
        System__UStrCatN(&stack0xffffffec,3);
      }
      uStack_a8._0_2_ = 0xe403;
      uStack_a8._2_2_ = 0x18b;
      System__UStrCat(in_stack_00000004 + -0x5c,unaff_ESI);
    }
    uStack_a8._0_2_ = 0xe40e;
    uStack_a8._2_2_ = 0x18b;
    TDataSet_Next(CONCAT22(local_70._2_2_,(undefined2)local_70));
  }
  uStack_a8._0_2_ = 0xe434;
  uStack_a8._2_2_ = 0x18b;
  piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                                L"HRK_ACIKLAMA");
  uStack_a8._0_2_ = 0xe439;
  uStack_a8._2_2_ = 0x18b;
  iVar16 = (**(code **)(*piVar13 + 100))();
  if (iVar16 == 1) {
    uStack_a8 = &local_58c;
    local_ac = 
    L"閍𤋮\xffff⟨Ø謀沍\xfffa跿炅\xfffa뫿巘ƌ\xe9e8뒲课炅\xfffa跿璕\xfffa\xe8ff\xe028ﺵ薋充\xffff薉ﷄ\xffff藆﷈\xffff謑ࡅ䂋诸局䂺豂\xe801ퟆ"
    ;
    uVar11 = TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),L"BLKODU");
    local_ac = (wchar_t *)0x18be465;
    TMyField_GetAsString(uVar11,&local_598);
    local_ac = (wchar_t *)0x18be47b;
    System__UStrCat3(&local_594,L"FAT_",local_598);
    local_ac = L"薋充\xffff薉ﷄ\xffff藆﷈\xffff謑ࡅ䂋诸局䂺豂\xe801ퟆ";
    SysUtils_QuotedStr(local_594,&local_590);
    local_240 = local_590;
    local_23c[0] = 0x11;
    local_ac = (wchar_t *)0x18be4b2;
    piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),L"BLKODU"
                                 );
    local_ac = (wchar_t *)0x18be4b7;
    local_238 = (**(code **)(*piVar13 + 100))();
    local_234 = 0;
    local_ac = L"趋喝\xffff䖋謈\xf840䂋譈鑕䓨\xef95诿鑅퓨햓돾\xe901ª";
    SysUtils_Format(L"SELECT ACIKLAMA FROM HRK_ACIKLAMA WHERE BAG_NO=%s AND BLHRKODU=%d ORDER BY BLKODU"
                 ,&local_240,1);
    uStack_a8._0_2_ = 0xe4f0;
    uStack_a8._2_2_ = 0x18b;
    TAsGenelCmp_SQLCalistir2(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),
                 CONCAT22(local_70._2_2_,(undefined2)local_70),local_58c);
    uStack_a8._0_2_ = 0xe4f8;
    uStack_a8._2_2_ = 0x18b;
    TDataSet_First(CONCAT22(local_70._2_2_,(undefined2)local_70));
    bVar20 = true;
    while (*(char *)(CONCAT22(local_70._2_2_,(undefined2)local_70) + 0xa5) == '\0') {
      if (bVar20) {
        if (bVar20) {
          uStack_a8._0_2_ = 0xe518;
          uStack_a8._2_2_ = 0x18b;
          SysUtils_Trim(*(undefined4 *)(in_stack_00000004 + -0x5c),&local_59c);
          if (local_59c != 0) goto LAB_018be521;
        }
      }
      else {
LAB_018be521:
        uStack_a8._0_2_ = 0xe531;
        uStack_a8._2_2_ = 0x18b;
        System__UStrCat(in_stack_00000004 + -0x5c,&DAT_018c5d28);
      }
      bVar20 = false;
      uStack_a8._0_2_ = 0xe543;
      uStack_a8._2_2_ = 0x18b;
      piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_70._2_2_,(undefined2)local_70),L"ACIKLAMA");
      uStack_a8._0_2_ = 0xe54e;
      uStack_a8._2_2_ = 0x18b;
      (**(code **)(*piVar13 + 0x74))(piVar13,&local_5a4);
      uStack_a8._0_2_ = 0xe55f;
      uStack_a8._2_2_ = 0x18b;
      SysUtils_Trim(local_5a4,&local_5a0);
      if (local_5a0 != 0) {
        uStack_a8._0_2_ = (undefined2)*(undefined4 *)(in_stack_00000004 + -0x5c);
        uStack_a8._2_2_ = (undefined2)((uint)*(undefined4 *)(in_stack_00000004 + -0x5c) >> 0x10);
        local_ac = L"ACKL=";
        uStack_b0 = 0x18be580;
        uVar11 = TDataSet_FieldByName(CONCAT22(local_70._2_2_,(undefined2)local_70),L"ACIKLAMA");
        uStack_b0 = 0x18be58b;
        TField_GetDisplayText(uVar11,local_5a8);
        uStack_a4 = local_5a8._0_2_;
        uStack_a2 = local_5a8._2_2_;
        uStack_b4._0_2_ = 0xe5a1;
        uStack_b4._2_2_ = 0x18b;
        System__UStrCatN(in_stack_00000004 + -0x5c,3);
      }
      uStack_a8._0_2_ = 0xe5a9;
      uStack_a8._2_2_ = 0x18b;
      TDataSet_Next(CONCAT22(local_70._2_2_,(undefined2)local_70));
    }
  }
  uStack_a8._0_2_ = 0xe5cf;
  uStack_a8._2_2_ = 0x18b;
  piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                                L"HRK_SERINO");
  uStack_a8._0_2_ = 0xe5d4;
  uStack_a8._2_2_ = 0x18b;
  iVar16 = (**(code **)(*piVar13 + 100))();
  if (iVar16 != 1) {
    uStack_a8._0_2_ = 0xe5ed;
    uStack_a8._2_2_ = 0x18b;
    piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                                  L"HRK_SERINO_GTARIHI");
    uStack_a8._0_2_ = 0xe5f2;
    uStack_a8._2_2_ = 0x18b;
    iVar16 = (**(code **)(*piVar13 + 100))();
    if (iVar16 != 1) goto LAB_018be9af;
  }
  uStack_a8 = &local_5ac;
  local_ac = (wchar_t *)0x18be613;
  piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x58),L"BLKODU");
  local_ac = 
  L"薉﹬\xffff閉ﹰ\xffff薍﹬\xffff薉ﷄ\xffff藆﷈\xffff謐ࡅ䂋诸局䂺豂\xe801혮";
  uVar11 = (**(code **)(*piVar13 + 0x68))();
  local_198 = (double)CONCAT44(extraout_EDX_06,uVar11);
  local_240 = &local_198;
  local_23c[0] = 0x10;
  local_ac = (wchar_t *)0x18be64a;
  piVar13 = (int *)TMyDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x5c),L"BLKODU");
  local_ac = (wchar_t *)0x18be64f;
  local_238 = (**(code **)(*piVar13 + 100))();
  local_234 = 0;
  local_ac = L"趋縉\xffff䖋謈\xf840䂋譈鑕골\xef93诿鑅㳨햒돾\xe901̈";
  SysUtils_Format(L"SELECT * FROM FATURA_SERINO WHERE BLFTKODU=%d AND BLFHKODU=%d ORDER BY BLKODU",
               &local_240,1);
  uStack_a8._0_2_ = 0xe688;
  uStack_a8._2_2_ = 0x18b;
  TAsGenelCmp_SQLCalistir2(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0x48),
               CONCAT22(local_70._2_2_,(undefined2)local_70),local_5ac);
  uStack_a8._0_2_ = 0xe690;
  uStack_a8._2_2_ = 0x18b;
  TDataSet_First(CONCAT22(local_70._2_2_,(undefined2)local_70));
  bVar20 = true;
  while (*(char *)(CONCAT22(local_70._2_2_,(undefined2)local_70) + 0xa5) == '\0') {
    if (bVar20) {
      if (bVar20) {
        uStack_a8._0_2_ = 0xe6b0;
        uStack_a8._2_2_ = 0x18b;
        SysUtils_Trim(*(undefined4 *)(in_stack_00000004 + -0x5c),&local_5b0);
        if (local_5b0 != 0) goto LAB_018be6b9;
      }
    }
    else {
LAB_018be6b9:
      uStack_a8._0_2_ = 0xe6c9;
      uStack_a8._2_2_ = 0x18b;
      System__UStrCat(in_stack_00000004 + -0x5c,&DAT_018c5d28);
    }
    bVar20 = false;
    uStack_a8._0_2_ = 0xe6e4;
    uStack_a8._2_2_ = 0x18b;
    piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                                  L"HRK_SERINO");
    uStack_a8._0_2_ = 0xe6e9;
    uStack_a8._2_2_ = 0x18b;
    iVar16 = (**(code **)(*piVar13 + 100))();
    fVar25 = fVar32;
    fVar31 = fVar26;
    if (iVar16 == 1) {
      uStack_a8._0_2_ = 0xe6fd;
      uStack_a8._2_2_ = 0x18b;
      piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_70._2_2_,(undefined2)local_70),L"SERINO");
      uStack_a8._0_2_ = 0xe708;
      uStack_a8._2_2_ = 0x18b;
      (**(code **)(*piVar13 + 0x74))(piVar13,&local_5b8);
      uStack_a8._0_2_ = 0xe719;
      uStack_a8._2_2_ = 0x18b;
      SysUtils_Trim(local_5b8,&local_5b4);
      fVar25 = fVar32;
      fVar31 = fVar26;
      if (local_5b4 != 0) {
        uStack_a8._0_2_ = (undefined2)*(undefined4 *)(in_stack_00000004 + -0x5c);
        uStack_a8._2_2_ = (undefined2)((uint)*(undefined4 *)(in_stack_00000004 + -0x5c) >> 0x10);
        local_ac = L"SERILOT=";
        uStack_b0 = 0x18be73e;
        uVar11 = TDataSet_FieldByName(CONCAT22(local_70._2_2_,(undefined2)local_70),L"SERINO");
        uStack_b0 = 0x18be749;
        TField_GetDisplayText(uVar11,&local_5bc);
        uStack_b0 = local_5bc;
        uStack_b4._0_2_ = 0x6014;
        uStack_b4._2_2_ = 0x18c;
        uStack_b8 = 0xe761;
        uStack_b6 = 0x18b;
        uVar11 = TDataSet_FieldByName(CONCAT22(local_70._2_2_,(undefined2)local_70),L"MIKTARI");
        uStack_b8 = 0xe76c;
        uStack_b6 = 0x18b;
        TField_GetDisplayText(uVar11,local_5c0);
        uStack_b8 = local_5c0._0_2_;
        uStack_b6 = local_5c0._2_2_;
        local_bc = 
        L"Ⲻ豠謁鑅⇨핼跾㲕\xfffa\xe8ff縦ﻔ薋屮\xffff閍懲\xffffᗨ뗛菾䂽\xfffaÿ㥴䖋（ꑰ偨豠먁怬ƌ䖋\xe894篤ﻕ閍器\xffff\xe9e8푽\xfffe㢵\xfffa诿ࡅ삃몤\x03"
        ;
        System__UStrCatN(in_stack_00000004 + -0x5c,5);
        local_bc = (wchar_t *)0x18be78f;
        uVar11 = TDataSet_FieldByName(CONCAT22(local_70._2_2_,(undefined2)local_70),L"ANA_SERINO");
        local_bc = 
        L"薋屮\xffff閍懲\xffffᗨ뗛菾䂽\xfffaÿ㥴䖋（ꑰ偨豠먁怬ƌ䖋\xe894篤ﻕ閍器\xffff\xe9e8푽\xfffe㢵\xfffa诿ࡅ삃몤\x03"
        ;
        TField_GetDisplayText(uVar11,&local_5c8);
        local_bc = 
        L"붃懲\xffff琀謹ࡅ烿梤恐ƌⲺ豠謁鑅\xe4e8핻跾㢕\xfffa\xe8ff緩ﻔ뗿器\xffff䖋茈꓀κ"
        ;
        SysUtils_Trim(local_5c8,&local_5c4);
        fVar27 = fVar29;
        fVar25 = fVar22;
        fVar31 = fVar23;
        fVar24 = fVar28;
        fVar33 = in_ST6;
        if (local_5c4 != 0) {
          local_bc = *(wchar_t **)(in_stack_00000004 + -0x5c);
          local_c0 = 0x6050;
          uStack_be = 0x18c;
          local_c4._0_2_ = 0xe7cc;
          local_c4._2_2_ = 0x18b;
          uVar11 = TDataSet_FieldByName(CONCAT22(local_70._2_2_,(undefined2)local_70),L"ANA_SERINO");
          local_c4._0_2_ = 0xe7d7;
          local_c4._2_2_ = 0x18b;
          TField_GetDisplayText(uVar11,local_5cc);
          local_c4._0_2_ = local_5cc._0_2_;
          local_c4._2_2_ = local_5cc._2_2_;
          local_c8 = 0x18be7ed;
          System__UStrCatN(in_stack_00000004 + -0x5c,3);
          fVar27 = fVar29;
          fVar25 = fVar22;
          fVar31 = fVar23;
          fVar24 = fVar28;
          fVar33 = in_ST6;
        }
        in_ST6 = fVar30;
        fVar28 = fVar33;
        fVar23 = fVar24;
        fVar22 = fVar31;
        fVar29 = fVar25;
        local_c8 = 0x18be7fa;
        piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_70._2_2_,(undefined2)local_70),
                                      L"SON_KULLANMA_TARIHI");
        local_c8 = 0x18be7ff;
        (**(code **)(*piVar13 + 0x54))();
        fVar24 = fVar26;
        fVar30 = in_ST6;
        if ((float10)0.0 < fVar32) {
          uStack_a8._0_2_ = 0xe818;
          uStack_a8._2_2_ = 0x18b;
          fVar25 = in_ST6;
          piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_70._2_2_,(undefined2)local_70),
                                        L"SON_KULLANMA_TARIHI");
          uStack_a8._0_2_ = 0xe81d;
          uStack_a8._2_2_ = 0x18b;
          fVar24 = fVar27;
          fVar27 = fVar29;
          fVar29 = fVar22;
          fVar22 = fVar23;
          fVar23 = fVar28;
          fVar28 = in_ST6;
          in_ST6 = fVar25;
          (**(code **)(*piVar13 + 0x54))();
          dVar1 = (double)fVar26;
          local_144._4_4_ = (undefined4)((ulonglong)dVar1 >> 0x20);
          local_9c = (undefined1 *)local_144._4_4_;
          uStack_a0 = SUB82(dVar1,0);
          uStack_9e = (undefined2)((ulonglong)dVar1 >> 0x10);
          uStack_a4 = 0xe83d;
          uStack_a2 = 0x18b;
          fVar30 = in_ST6;
          local_144 = dVar1;
          SysUtils_DateTimeToString(&local_44,L"dd.mm.yyyy");
          local_9c = *(undefined1 **)(in_stack_00000004 + -0x5c);
          uStack_a0 = 0x60cc;
          uStack_9e = 0x18c;
          uStack_a4 = (undefined2)local_44;
          uStack_a2 = (undefined2)(local_44 >> 0x10);
          uStack_a8._0_2_ = 0xe85b;
          uStack_a8._2_2_ = 0x18b;
          System__UStrCatN(in_stack_00000004 + -0x5c,3);
        }
        uStack_a8._0_2_ = 0xe868;
        uStack_a8._2_2_ = 0x18b;
        iVar16 = TDataSet_FindField(CONCAT22(local_70._2_2_,(undefined2)local_70),L"URETIM_TARIHI");
        fVar25 = fVar24;
        fVar31 = fVar27;
        if (iVar16 != 0) {
          uStack_a8._0_2_ = 0xe879;
          uStack_a8._2_2_ = 0x18b;
          piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_70._2_2_,(undefined2)local_70),
                                        L"URETIM_TARIHI");
          uStack_a8._0_2_ = 0xe87e;
          uStack_a8._2_2_ = 0x18b;
          fVar31 = fVar29;
          fVar29 = fVar22;
          fVar22 = fVar23;
          fVar23 = fVar28;
          fVar28 = in_ST6;
          in_ST6 = fVar30;
          (**(code **)(*piVar13 + 0x54))();
          fVar25 = fVar27;
          fVar30 = in_ST6;
          if ((float10)0.0 < fVar24) {
            uStack_a8._0_2_ = 0xe897;
            uStack_a8._2_2_ = 0x18b;
            fVar26 = in_ST6;
            piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_70._2_2_,(undefined2)local_70),
                                          L"URETIM_TARIHI");
            uStack_a8._0_2_ = 0xe89c;
            uStack_a8._2_2_ = 0x18b;
            fVar25 = fVar31;
            fVar31 = fVar29;
            fVar29 = fVar22;
            fVar22 = fVar23;
            fVar23 = fVar28;
            fVar28 = in_ST6;
            in_ST6 = fVar26;
            (**(code **)(*piVar13 + 0x54))();
            dVar1 = (double)fVar27;
            local_14c._4_4_ = (undefined4)((ulonglong)dVar1 >> 0x20);
            local_9c = (undefined1 *)local_14c._4_4_;
            uStack_a0 = SUB82(dVar1,0);
            uStack_9e = (undefined2)((ulonglong)dVar1 >> 0x10);
            uStack_a4 = 0xe8bc;
            uStack_a2 = 0x18b;
            fVar30 = in_ST6;
            local_14c = dVar1;
            SysUtils_DateTimeToString(&local_48,L"dd.mm.yyyy");
            local_9c = *(undefined1 **)(in_stack_00000004 + -0x5c);
            uStack_a0 = 0x610c;
            uStack_9e = 0x18c;
            uStack_a4 = SUB42(local_48,0);
            uStack_a2 = (undefined2)((uint)local_48 >> 0x10);
            uStack_a8._0_2_ = 0xe8da;
            uStack_a8._2_2_ = 0x18b;
            System__UStrCatN(in_stack_00000004 + -0x5c,3);
          }
        }
      }
    }
    uStack_a8._0_2_ = 0xe8f0;
    uStack_a8._2_2_ = 0x18b;
    piVar13 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)(in_stack_00000004 + -8) + 0xcc),
                                  L"HRK_SERINO_GTARIHI");
    uStack_a8._0_2_ = 0xe8f5;
    uStack_a8._2_2_ = 0x18b;
    iVar16 = (**(code **)(*piVar13 + 100))();
    fVar32 = fVar25;
    fVar26 = fVar31;
    if (iVar16 == 1) {
      uStack_a8._0_2_ = 0xe909;
      uStack_a8._2_2_ = 0x18b;
      piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_70._2_2_,(undefined2)local_70),L"GARANTI_TARIHI")
      ;
      uStack_a8._0_2_ = 0xe90e;
      uStack_a8._2_2_ = 0x18b;
      fVar26 = fVar29;
      fVar29 = fVar22;
      fVar22 = fVar23;
      fVar23 = fVar28;
      fVar28 = in_ST6;
      in_ST6 = fVar30;
      (**(code **)(*piVar13 + 0x54))();
      fVar32 = fVar31;
      fVar30 = in_ST6;
      if ((float10)0.0 < fVar25) {
        uStack_a8._0_2_ = 0xe92b;
        uStack_a8._2_2_ = 0x18b;
        fVar35 = in_ST6;
        SysUtils_Trim(*(undefined4 *)(in_stack_00000004 + -0x5c),&local_5d0);
        fVar32 = fVar26;
        fVar25 = fVar29;
        fVar30 = fVar22;
        fVar27 = fVar23;
        fVar24 = fVar28;
        fVar33 = in_ST6;
        if (local_5d0 != 0) {
          uStack_a8._0_2_ = 0xe944;
          uStack_a8._2_2_ = 0x18b;
          System__UStrCat(in_stack_00000004 + -0x5c,&DAT_018c413c);
          fVar32 = fVar26;
          fVar25 = fVar29;
          fVar30 = fVar22;
          fVar27 = fVar23;
          fVar24 = fVar28;
          fVar33 = in_ST6;
        }
        in_ST6 = fVar35;
        fVar28 = fVar33;
        fVar23 = fVar24;
        fVar22 = fVar27;
        fVar29 = fVar30;
        fVar26 = fVar25;
        uStack_a8._0_2_ = 0xe954;
        uStack_a8._2_2_ = 0x18b;
        piVar13 = (int *)TDataSet_FieldByName(CONCAT22(local_70._2_2_,(undefined2)local_70),
                                      L"GARANTI_TARIHI");
        uStack_a8._0_2_ = 0xe959;
        uStack_a8._2_2_ = 0x18b;
        (**(code **)(*piVar13 + 0x54))();
        dVar1 = (double)fVar31;
        local_154._4_4_ = (undefined4)((ulonglong)dVar1 >> 0x20);
        local_9c = (undefined1 *)local_154._4_4_;
        uStack_a0 = SUB82(dVar1,0);
        uStack_9e = (undefined2)((ulonglong)dVar1 >> 0x10);
        uStack_a4 = 0xe979;
        uStack_a2 = 0x18b;
        fVar30 = in_ST6;
        local_154 = dVar1;
        SysUtils_DateTimeToString(&local_4c,L"dd.mm.yyyy");
        local_9c = *(undefined1 **)(in_stack_00000004 + -0x5c);
        uStack_a0 = 0x6150;
        uStack_9e = 0x18c;
        uStack_a4 = local_4c;
        uStack_a2 = uStack_4a;
        uStack_a8._0_2_ = 0xe997;
        uStack_a8._2_2_ = 0x18b;
        System__UStrCatN(in_stack_00000004 + -0x5c,3);
      }
    }
    uStack_a8._0_2_ = 0xe99f;
    uStack_a8._2_2_ = 0x18b;
    TDataSet_Next(CONCAT22(local_70._2_2_,(undefined2)local_70));
  }
LAB_018be9af:
  uStack_a8._0_2_ = 0xe9c3;
  uStack_a8._2_2_ = 0x18b;
  System__UStrAsg((int)local_9c + 0x34,*(undefined4 *)(in_stack_00000004 + -0x5c));
  puVar2 = local_9c;
  *in_FS_OFFSET = CONCAT22(uStack_a2,uStack_a4);
  local_9c = (undefined1 *)0x18be9e8;
  uStack_a0 = 0xe9d8;
  uStack_9e = 0x18b;
  TObject_Free(CONCAT22(local_70._2_2_,(undefined2)local_70),CONCAT22(uStack_a2,uStack_a4),puVar2);
  uStack_a0 = 0xe9e0;
  uStack_9e = 0x18b;
  TObject_Free(CONCAT22(local_74._2_2_,(undefined2)local_74));
  return;
}

