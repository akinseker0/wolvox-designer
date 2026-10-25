// stok_SeriNoLimitKontrol  entry=01e61650  body=435 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x409268  System.@UStrAddRef
//   0x198a6fc  K_SeriNoLimitKontrolU.TK_SeriNoLimitKontrolF.SeriLotCikisKontrol
//   0x198bd44  K_SeriNoLimitKontrolU.TK_SeriNoLimitKontrolF.SeriLotGirisKontrol
//   0x616e14  DB.TDataSet.DisableControls
//   0x6178cc  DB.TDataSet.First
//   0x616438  DB.TDataSet.FindField
//   0x6163b0  DB.TDataSet.FieldByName
//   0x4092d4  System.@UStrLAsg
//   0x617be8  DB.TDataSet.Next
//   0x616e34  DB.TDataSet.EnableControls
//   0x426e4c  SysUtils.Abort
//   0x409270  System.@UStrClr
//   0x409278  System.@UStrArrayClr
// --- Referans verilen string'ler ---
//   0x1e61820  "DEPO_ADI"



/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void stok_SeriNoLimitKontrol
               (int param_1,int param_2,undefined4 param_3,undefined4 param_4,int param_5,
               undefined4 param_6,undefined4 param_7)

{
  undefined4 uVar1;
  undefined1 *puVar2;
  int iVar3;
  int *piVar4;
  char cVar5;
  int iVar6;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_28;
  undefined *puStack_24;
  undefined1 *puStack_20;
  undefined4 uStack_8;
  
  uVar1 = param_6;
  uStack_8 = 0;
  puStack_20 = (undefined1 *)0x1e61671;
  System__UStrAddRef(param_5);
  puStack_20 = (undefined1 *)0x1e61679;
  System__UStrAddRef(param_4);
  puStack_24 = &UNK_01e61803;
  uStack_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_28;
  iVar6 = 1;
  cVar5 = (char)uVar1;
  puStack_20 = &stack0xfffffffc;
  if (cVar5 != '\0') {
    puStack_20 = &stack0xfffffffc;
    iVar3 = (**(code **)(**(int **)(*_DAT_026ccd80 + 0xbd0) + 100))();
    if (iVar3 != 1) goto LAB_01e617e0;
  }
  if (cVar5 == '\0') {
    iVar3 = (**(code **)(**(int **)(*_DAT_026ccd80 + 0x984) + 100))();
    if (iVar3 != 1) goto LAB_01e617e0;
  }
  if (param_2 == 0) {
    if (cVar5 == '\0') {
      iVar6 = TK_SeriNoLimitKontrolF_SeriLotCikisKontrol(0,*(undefined4 *)(param_1 + 0x400),param_3,param_5,param_4,0,param_7,0
                             );
    }
    else {
      iVar6 = TK_SeriNoLimitKontrolF_SeriLotGirisKontrol(0,*(undefined4 *)(param_1 + 0x400),param_3,param_5,param_4,0,param_7,0
                             );
    }
  }
  else {
    TDataSet_DisableControls(param_2);
    TDataSet_First(param_2);
    while (*(char *)(param_2 + 0xa5) == '\0') {
      if (param_5 == 0) {
        iVar6 = TDataSet_FindField(param_2,&UNK_01e61820);
        if (iVar6 == 0) goto LAB_01e6170d;
        piVar4 = (int *)TDataSet_FieldByName(param_2,&UNK_01e61820);
        (**(code **)(*piVar4 + 0x74))(piVar4,&uStack_8);
      }
      else {
LAB_01e6170d:
        System__UStrLAsg(&uStack_8,param_5);
      }
      if (cVar5 == '\0') {
        iVar6 = TK_SeriNoLimitKontrolF_SeriLotCikisKontrol(0,*(undefined4 *)(param_1 + 0x400),param_3,uStack_8,param_4,1,
                                param_7,param_2);
      }
      else {
        iVar6 = TK_SeriNoLimitKontrolF_SeriLotGirisKontrol(0,*(undefined4 *)(param_1 + 0x400),param_3,uStack_8,param_4,1,
                                param_7,param_2);
      }
      if (iVar6 != 1) break;
      TDataSet_Next(param_2);
    }
    TDataSet_EnableControls(param_2);
  }
  if (iVar6 != 1) {
    SysUtils_Abort();
  }
LAB_01e617e0:
  puVar2 = puStack_20;
  *in_FS_OFFSET = uStack_28;
  puStack_20 = &UNK_01e6180a;
  puStack_24 = (undefined *)0x1e617f5;
  System__UStrClr(&uStack_8,uStack_28,puVar2);
  puStack_24 = (undefined *)0x1e61802;
  System__UStrArrayClr(&param_4,2);
  return;
}

