// TK_DovizKurGirisiF_KurDownload1Execute  entry=01a7f1ac  body=316 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1a7f1ac  K_DovizKurGirisiU.TK_DovizKurGirisiF.KurDownload1Execute
//   0x40d030  System.LoadResString
//   0x24ed69c  Genel._
//   0x4096a4  System.@UStrCat
//   0x17af2b0  AsGenelU.TAsGenelCmp.MesajBilgiExit
//   0x24ed80c  Genel.KurDownload
//   0x17af0d0  AsGenelU.TAsGenelCmp.MesajBilgi
//   0x617ce8  DB.TDataSet.Edit
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x1a7f300  "Döviz birimini girmelisiniz."
//   0x1a7f348  "Aktif dövize ait kur bulunamadı."



void TK_DovizKurGirisiF_KurDownload1Execute(int param_1)

{
  int iVar1;
  char cVar2;
  uint uVar3;
  undefined2 extraout_var;
  undefined4 *in_FS_OFFSET;
  undefined4 uStackY_5c;
  undefined4 uVar4;
  undefined4 uStack_4c;
  undefined *puStack_48;
  undefined1 *puStack_44;
  undefined4 local_3c;
  undefined4 local_38;
  undefined4 local_34;
  undefined4 local_30;
  undefined4 local_2c;
  int local_28;
  undefined1 local_24 [16];
  float10 local_14;
  
  puStack_44 = &stack0xfffffffc;
  local_3c = 0;
  local_38 = 0;
  local_28 = 0;
  local_2c = 0;
  local_34 = 0;
  local_30 = 0;
  puStack_48 = &DAT_01a7f2e8;
  uStack_4c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_4c;
  uVar4 = *(undefined4 *)(param_1 + 0x3dc);
  iVar1 = **(int **)(param_1 + 0x444);
  (**(code **)(iVar1 + 0x74))
            (*(int **)(param_1 + 0x444),&local_28,iVar1,uVar4,
             *(undefined2 *)(*(int *)PTR_DAT_026cdad8 + 0x6a));
  uVar3 = (uint)(local_28 == 0);
  System_LoadResString(PTR_PTR_026d0b10,&local_30);
  Genel__(local_30,&local_2c);
  Genel__(&DAT_01a7f300,&local_34);
  System__UStrCat(&local_2c,local_34);
  TAsGenelCmp_MesajBilgiExit(*(undefined4 *)PTR_DAT_026cdad8,uVar3,local_2c);
  iVar1 = **(int **)(param_1 + 0x444);
  (**(code **)(iVar1 + 0x74))
            (*(int **)(param_1 + 0x444),&local_38,iVar1,*(undefined4 *)(param_1 + 0x40c));
  cVar2 = Genel_KurDownload(local_38,&local_14,local_24);
  if (cVar2 == '\0') {
    uStackY_5c = *(undefined4 *)(param_1 + 0x40c);
    Genel__(&DAT_01a7f348,&local_3c);
    TAsGenelCmp_MesajBilgi(*(undefined4 *)PTR_DAT_026cdad8,local_3c,CONCAT22(extraout_var,2));
  }
  else {
    TDataSet_Edit(*(undefined4 *)(param_1 + 0x43c));
    uStackY_5c = (undefined4)((ulonglong)(double)local_14 >> 0x20);
    (**(code **)(**(int **)(param_1 + 0x448) + 0xcc))();
    (**(code **)(**(int **)(param_1 + 0x44c) + 0xcc))();
  }
  *in_FS_OFFSET = uStackY_5c;
  System__LStrArrayClr(&local_3c,6,uVar4,&LAB_01a7f2ef);
  return;
}

