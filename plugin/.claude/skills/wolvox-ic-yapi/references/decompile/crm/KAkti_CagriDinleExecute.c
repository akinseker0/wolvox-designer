// KAkti_CagriDinleExecute  entry=01d7338c  body=643 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x40d030  System.LoadResString
//   0x17bce04  AsGenelU.TAsGenelCmp._
//   0x179a73c  AsGenelU.TAsGenelCmp.DsKontrol
//   0x17af33c  AsGenelU.TAsGenelCmp.MesajBilgiExitB
//   0x409764  System.@UStrCat3
//   0x17b7a34  AsGenelU.TAsGenelCmp.SQLCalistir2
//   0x6163b0  DB.TDataSet.FieldByName
//   0x409a08  System.@UStrEqual
//   0x41ff84  SysUtils.Format
//   0x17af0d0  AsGenelU.TAsGenelCmp.MesajBilgi
//   0x409280  System.@UStrAsg
//   0x40950c  System.@WStrFromUStr
//   0x9ec044  OleCtrls.TOleControl.SetWideStringProp
//   0x17b02b0  AsGenelU.TAsGenelCmp.PanelFormGoster
//   0x408b34  System.@WStrClr
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x1d736d8  "KOBIKOM"
//   0x1d73870  "Medya oynatıcı başlatılamadı."
//   0x1d73838  "Çağrı Ses Kayit Dinle"



void KAkti_CagriDinleExecute(int param_1)

{
  undefined *puVar1;
  undefined4 uVar2;
  int iVar3;
  int *piVar4;
  undefined2 extraout_var;
  undefined2 extraout_var_00;
  undefined2 uVar5;
  int extraout_EDX;
  undefined4 *in_FS_OFFSET;
  bool bVar6;
  undefined4 uVar7;
  undefined4 uStack_60;
  undefined4 uStack_5c;
  undefined *puStack_58;
  undefined1 *puStack_54;
  undefined4 uStack_4c;
  int iStack_48;
  undefined1 uStack_44;
  undefined4 uStack_40;
  undefined1 uStack_3c;
  undefined4 uStack_38;
  undefined1 uStack_34;
  int iStack_30;
  undefined1 uStack_2c;
  undefined4 uStack_28;
  undefined1 uStack_24;
  undefined4 uStack_20;
  undefined4 uStack_1c;
  undefined4 uStack_18;
  undefined4 uStack_14;
  undefined4 uStack_10;
  int iStack_c;
  undefined4 uStack_8;
  
  puStack_54 = &stack0xfffffffc;
  uStack_4c = 0;
  uStack_1c = 0;
  uStack_20 = 0;
  uStack_14 = 0;
  uStack_18 = 0;
  uStack_8 = 0;
  iStack_c = 0;
  uStack_10 = 0;
  puStack_58 = &UNK_01d7360f;
  uStack_5c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_5c;
  uStack_60 = *(undefined4 *)(param_1 + 0x3b0);
  System_LoadResString(PTR_PTR_026ccc64,&uStack_18);
  TAsGenelCmp__(*(undefined4 *)PTR_DAT_026cdad8,uStack_18,&uStack_14);
  uVar7 = uStack_14;
  uVar2 = TAsGenelCmp_DsKontrol(*(undefined4 *)PTR_DAT_026cdad8,
                       *(undefined4 *)(*(int *)PTR_DAT_026ccfb0 + 0x4f0),0);
  TAsGenelCmp_MesajBilgiExitB(*(undefined4 *)PTR_DAT_026cdad8,uVar2,uVar7);
  if ((*(int *)PTR_DAT_026ccb88 != 0) && (*(int *)PTR_DAT_026d0b8c != 0)) {
    iVar3 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccfb0 + 0x6d8) + 0x68))();
    if (extraout_EDX == 0) {
      if (iVar3 == 0) goto LAB_01d735ec;
    }
    else if (extraout_EDX < 1) goto LAB_01d735ec;
    (**(code **)(**(int **)(*(int *)PTR_DAT_026ccfb0 + 0x6d8) + 0x74))
              (*(int **)(*(int *)PTR_DAT_026ccfb0 + 0x6d8),&uStack_20);
    System__UStrCat3(&uStack_1c,L"SELECT * FROM CALLERID_LISTE WHERE BLKODU=",uStack_20);
    TAsGenelCmp_SQLCalistir2(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x74),
                 uStack_1c);
    iVar3 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x74) + 0x17c))();
    if (0 < iVar3) {
      piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x74),L"SESKAYITID");
      (**(code **)(*piVar4 + 0x74))(piVar4,&iStack_c);
      piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x74),L"SANTRAL_TURU")
      ;
      (**(code **)(*piVar4 + 0x74))(piVar4,&uStack_10);
    }
    bVar6 = iStack_c == 0;
    if (!bVar6) {
      System__UStrEqual(uStack_10,&UNK_01d736d8);
      if (bVar6) {
        iStack_30 = iStack_c;
        uStack_2c = 0x11;
        uStack_28 = *(undefined4 *)PTR_DAT_026d0b8c;
        uStack_24 = 0x11;
        uVar7 = 0x1d73528;
        SysUtils_Format(L"https://panelapi.kobikom.com.tr/downloadRecording?name=recording.WAV&i=%s&b=%s"
                     ,&iStack_30,1,&uStack_8);
        uVar5 = extraout_var;
      }
      else {
        iStack_48 = iStack_c;
        uStack_44 = 0x11;
        uStack_40 = *(undefined4 *)PTR_DAT_026d0b8c;
        uStack_3c = 0x11;
        uStack_38 = *(undefined4 *)PTR_DAT_026ccb88;
        uStack_34 = 0x11;
        uVar7 = 0x1d73566;
        SysUtils_Format(L"https://api.sanal.link//api/cdr/download/%s/?api_key=%s&santral_id=%s",
                     &iStack_48,2,&uStack_8);
        uVar5 = extraout_var_00;
      }
      if (*(int *)(*(int *)PTR_DAT_026cebe8 + 0x67c) == 0) {
        uStack_60 = 0;
        TAsGenelCmp_MesajBilgi(*(undefined4 *)PTR_DAT_026cdad8,&UNK_01d73870,CONCAT22(uVar5,1));
      }
      else {
        System__UStrAsg(*(int *)PTR_DAT_026cebe8 + 0x678,iStack_c);
        System__WStrFromUStr(&uStack_4c,uStack_8);
        TOleControl_SetWideStringProp(*(undefined4 *)(*(int *)PTR_DAT_026cebe8 + 0x67c),1,uStack_4c);
        uStack_60 = 1;
        TAsGenelCmp_PanelFormGoster(*(undefined4 *)PTR_DAT_026cdad8,
                     *(undefined4 *)(*(int *)PTR_DAT_026cebe8 + 0x570),&UNK_01d73838,uVar7,1);
      }
    }
  }
LAB_01d735ec:
  puVar1 = puStack_58;
  *in_FS_OFFSET = uStack_60;
  puStack_58 = &UNK_01d73616;
  uStack_5c = 0x1d73601;
  System__WStrClr(&uStack_4c,uStack_60,puVar1);
  uStack_5c = 0x1d7360e;
  System__LStrArrayClr(&uStack_20,7);
  return;
}

