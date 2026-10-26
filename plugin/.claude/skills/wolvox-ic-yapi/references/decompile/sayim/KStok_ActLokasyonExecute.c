// TK_StokDepoSayimiF_ActLokasyonExecute  entry=01de9e58  body=490 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1de9e58  K_StokDepoSayimiU.TK_StokDepoSayimiF.ActLokasyonExecute
//   0x1df1940  K_StokDepoSayimiU.TK_StokDepoSayimiF.Stok_TAfterScroll
//   0x43a3dc  Variants.@VarFromInt64
//   0x1798c80  AsGenelU.TAsGenelCmp.DataSetAcInt
//   0x24ed260  Genel.FormGosterModal
//   0x4fbf90  Controls.TControl.GetText
//   0x504f98  Controls.TWinControl.GetHandle
//   0x1de3df4  K_SayimLokasyonU.TK_SayimLokasyonF.LokasyonDurumAyarla
//   0x17b60e0  AsGenelU.TAsGenelCmp.SetFocus
//   0x6178cc  DB.TDataSet.First
//   0x617ce8  DB.TDataSet.Edit
//   0x617be8  DB.TDataSet.Next
//   0x406a0c  System.TObject.Free
//   0x24ed69c  Genel._
//   0x17af0d0  AsGenelU.TAsGenelCmp.MesajBilgi
//   0x407e34  System.@LStrClr
//   0x434f1c  Variants.@VarClr
// --- Referans verilen string'ler ---
//   0x1dea068  "Aktif hareket geçerli bir stok kartı değil."



/* WARNING: Type propagation algorithm not settling */

void TK_StokDepoSayimiF_ActLokasyonExecute(int param_1)

{
  undefined *puVar1;
  undefined4 uVar2;
  undefined4 uVar3;
  int iVar4;
  undefined4 *in_FS_OFFSET;
  byte bVar5;
  float10 in_ST0;
  undefined1 *apuStackY_1800 [1521];
  undefined1 *puVar6;
  undefined4 uVar7;
  undefined4 uStack_30;
  undefined *local_2c;
  undefined1 *local_28;
  undefined4 local_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  undefined4 uStack_8;
  
  bVar5 = 0;
  puStack_1c = &stack0xfffffffc;
  iVar4 = 5;
  do {
    uStack_8 = 0;
    iVar4 = iVar4 + -1;
  } while (iVar4 != 0);
  puStack_20 = &DAT_01dea049;
  local_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = &stack0xffffffdc;
  puVar6 = &stack0xfffffffc;
  if (*(char *)(*(int *)(param_1 + 0x650) + 0x86) != '\0') {
    local_28 = (undefined1 *)0x1de9e98;
    (**(code **)(**(int **)(param_1 + 0x458) + 0x5c))();
    if ((float10)0.0 < in_ST0) {
      local_24 = 0x1de9eb5;
      TK_StokDepoSayimiF_Stok_TAfterScroll(param_1,*(undefined4 *)(param_1 + 0x454));
      local_24 = 0;
      local_28 = (undefined1 *)0x1de9ec2;
      local_2c = (undefined *)(**(code **)(**(int **)(param_1 + 0x458) + 0x68))();
      uStack_30 = 0x1de9ecc;
      Variants__VarFromInt64(&stack0xffffffdc);
      *(undefined **)(&stack0xfffffff0 + (uint)bVar5 * -8) =
           (&stack0xffffffe0)[(uint)bVar5 * 0xfffffffe];
      *(undefined4 *)((int)&stack0xfffffff4 + ((uint)bVar5 * -2 + (uint)bVar5 * -2) * 4) =
           *(undefined4 *)((int)&stack0xffffffe4 + (uint)bVar5 * -8 + (uint)bVar5 * -8);
      ((undefined4 *)((int)&stack0xfffffff4 + ((uint)bVar5 * -2 + (uint)bVar5 * -2) * 4))
      [(uint)bVar5 * -2 + 1] =
           ((undefined4 *)((int)&stack0xffffffe4 + (uint)bVar5 * -8 + (uint)bVar5 * -8))
           [(uint)bVar5 * -2 + 1];
      local_28 = (undefined1 *)0x1de9eeb;
      TAsGenelCmp_DataSetAcInt(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x4a0),&stack0xffffffec
                  );
      local_28 = (undefined1 *)0x0;
      local_2c = (undefined *)0x1;
      uStack_30 = 0;
      Genel_FormGosterModal(&PTR_FUN_01de1fe8,PTR_DAT_026cd5a8,0);
      local_2c = &DAT_01de9fee;
      uStack_30 = *in_FS_OFFSET;
      *in_FS_OFFSET = &stack0xffffffd0;
      uVar7 = *(undefined4 *)(param_1 + 0x634);
      local_28 = &stack0xfffffffc;
      TControl_GetText(*(undefined4 *)(param_1 + 0x3b0),&stack0xffffffd8);
      puVar6 = local_28;
      uVar2 = (**(code **)(**(int **)(param_1 + 0x41c) + 0xec))();
      uVar3 = TWinControl_GetHandle(param_1);
      TK_SayimLokasyonF_LokasyonDurumAyarla(*(undefined4 *)PTR_DAT_026cd5a8,uVar3,*(undefined4 *)(param_1 + 0x3b8),uVar2,
                   puVar6,uVar7);
      iVar4 = (**(code **)(**(int **)(*(int *)PTR_DAT_026cd5a8 + 0x40c) + 0x17c))();
      if (0 < iVar4) {
        (**(code **)(**(int **)PTR_DAT_026cd5a8 + 0x110))();
        TAsGenelCmp_SetFocus(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x51c));
        TDataSet_First(*(undefined4 *)(param_1 + 0x62c));
        while (*(char *)(*(int *)(param_1 + 0x62c) + 0xa5) == '\0') {
          TDataSet_Edit(*(int *)(param_1 + 0x62c));
          (**(code **)(**(int **)(param_1 + 0x62c) + 0x2a4))();
          TDataSet_Next(*(undefined4 *)(param_1 + 0x62c));
        }
      }
      *in_FS_OFFSET = uVar2;
      puVar1 = PTR_DAT_026cd5a8;
      uVar7 = *(undefined4 *)PTR_DAT_026cd5a8;
      *(undefined4 *)PTR_DAT_026cd5a8 = 0;
      TObject_Free(uVar7,puVar1,0,0x1dea023);
      return;
    }
    local_24 = *(undefined4 *)(param_1 + 0x654);
    local_28 = (undefined1 *)0x1dea009;
    Genel__(&DAT_01dea068,&stack0xffffffd4);
    local_28 = (undefined1 *)0x1dea023;
    TAsGenelCmp_MesajBilgi(*(undefined4 *)PTR_DAT_026cdad8,local_2c,
                 *(undefined2 *)(*(int *)PTR_DAT_026cdad8 + 0x6a));
    puVar6 = puStack_1c;
  }
  puStack_1c = puVar6;
  puVar6 = puStack_1c;
  *in_FS_OFFSET = local_24;
  puStack_1c = &LAB_01dea050;
  puStack_20 = (undefined1 *)0x1dea038;
  System__LStrClr(&stack0xffffffd4,local_24,puVar6);
  puStack_20 = (undefined1 *)0x1dea040;
  System__LStrClr(&stack0xffffffd8);
  puStack_20 = (undefined1 *)0x1dea048;
  Variants__VarClr(&stack0xffffffdc);
  return;
}

