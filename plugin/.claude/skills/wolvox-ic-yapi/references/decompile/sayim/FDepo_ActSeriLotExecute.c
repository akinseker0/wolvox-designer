// FDepo_ActSeriLotExecute  entry=0222bd8c  body=513 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x24ed69c  Genel._
//   0x17af0d0  AsGenelU.TAsGenelCmp.MesajBilgi
//   0x2231150  F_DepoEnvanteriU.TF_DepoEnvanteriF.Transfer_TAfterScroll
//   0x43a3dc  Variants.@VarFromInt64
//   0x1798c80  AsGenelU.TAsGenelCmp.DataSetAcInt
//   0x6163b0  DB.TDataSet.FieldByName
//   0x24ed260  Genel.FormGosterModal
//   0x19d7020  K_FaturaSeriNoU.TK_FaturaSeriNoF.SeriNoDurumAyarla
//   0x406a0c  System.TObject.Free
//   0x17b60e0  AsGenelU.TAsGenelCmp.SetFocus
//   0x1758cf8  ASRXDBGrid.TASRXDBGrid.SetSummaryFooterVisble
//   0x407e58  System.@LStrArrayClr
//   0x434f1c  Variants.@VarClr
// --- Referans verilen string'ler ---
//   0x222c020  "Aktif hareket geçerli bir stok kartı değil."
//   0x222bfd0  "Aktif stoğun izlemesi yapılmıyor."



/* WARNING: Type propagation algorithm not settling */

void FDepo_ActSeriLotExecute(int param_1)

{
  undefined4 uVar1;
  undefined1 *puVar2;
  int *piVar3;
  int iVar4;
  int extraout_EDX;
  undefined4 *in_FS_OFFSET;
  byte bVar5;
  undefined1 *apuStackY_1804 [1513];
  undefined4 uStack_34;
  undefined4 uStack_30;
  undefined4 uStack_2c;
  undefined4 uStack_28;
  undefined1 *puStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  undefined4 uStack_8;
  undefined1 uStack_5;
  
  bVar5 = 0;
  puStack_1c = &stack0xfffffffc;
  iVar4 = 6;
  do {
    uStack_8 = 0;
    iVar4 = iVar4 + -1;
  } while (iVar4 != 0);
  puStack_20 = &UNK_0222bf8d;
  puStack_24 = (undefined1 *)*in_FS_OFFSET;
  *in_FS_OFFSET = &stack0xffffffdc;
  puVar2 = &stack0xfffffffc;
  if (*(char *)(*(int *)(param_1 + 0x424) + 0x59) == '\0') goto LAB_0222bf6a;
  uStack_28 = 0x222bdc9;
  iVar4 = (**(code **)(**(int **)(param_1 + 0x498) + 0x68))();
  if (extraout_EDX == 0) {
    if (iVar4 == 0) {
LAB_0222bf3c:
      puStack_24 = *(undefined1 **)(param_1 + 0x6f8);
      uStack_28 = 0x222bf50;
      Genel__(&UNK_0222c020,&stack0xffffffcc);
      uStack_28 = 0x222bf6a;
      TAsGenelCmp_MesajBilgi(*(undefined4 *)PTR_DAT_026cdad8,uStack_34,
                   *(undefined2 *)(*(int *)PTR_DAT_026cdad8 + 0x6a));
      puVar2 = puStack_1c;
      goto LAB_0222bf6a;
    }
  }
  else if (extraout_EDX < 1) goto LAB_0222bf3c;
  puStack_24 = (undefined1 *)0x222bdec;
  TF_DepoEnvanteriF_Transfer_TAfterScroll(param_1,*(undefined4 *)(param_1 + 0x46c));
  puStack_24 = (undefined1 *)0x0;
  uStack_28 = 0x222bdf9;
  uStack_2c = (**(code **)(**(int **)(param_1 + 0x498) + 0x68))();
  uStack_30 = 0x222be03;
  Variants__VarFromInt64(&stack0xffffffd8);
  *(undefined1 **)(&stack0xffffffec + (uint)bVar5 * -8) =
       (&stack0xffffffdc)[(uint)bVar5 * 0xfffffffe];
  *(undefined4 *)(&stack0xfffffff0 + (uint)bVar5 * -8 + (uint)bVar5 * -8) =
       *(undefined4 *)((int)&stack0xffffffe0 + (uint)bVar5 * -8 + (uint)bVar5 * -8);
  *(undefined4 *)
   ((int)(&stack0xfffffff0 + (uint)bVar5 * -8 + (uint)bVar5 * -8) + ((uint)bVar5 * -2 + 1) * 4) =
       ((undefined4 *)((int)&stack0xffffffe0 + (uint)bVar5 * -8 + (uint)bVar5 * -8))
       [(uint)bVar5 * -2 + 1];
  uStack_28 = 0x222be22;
  TAsGenelCmp_DataSetAcInt(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x724),&stack0xffffffe8);
  uStack_28 = 0x222be32;
  piVar3 = (int *)TDataSet_FieldByName(*(undefined4 *)(param_1 + 0x724),L"SERINO_KULLAN");
  uStack_28 = 0x222be37;
  iVar4 = (**(code **)(*piVar3 + 100))();
  if (iVar4 == 0) {
    puStack_24 = *(undefined1 **)(param_1 + 0x6f8);
    uStack_28 = 0x222bf20;
    Genel__(&UNK_0222bfd0,&stack0xffffffd0);
    uStack_28 = 0x222bf3a;
    TAsGenelCmp_MesajBilgi(*(undefined4 *)PTR_DAT_026cdad8,uStack_30,
                 *(undefined2 *)(*(int *)PTR_DAT_026cdad8 + 0x6a));
    puVar2 = puStack_1c;
  }
  else {
    puStack_24 = (undefined1 *)0x0;
    uStack_28 = 10;
    uStack_2c = 0;
    uStack_30 = 0x222be57;
    Genel_FormGosterModal(&PTR_FUN_019d4a38,PTR_DAT_026d0418,0);
    puStack_24 = *(undefined1 **)(param_1 + 0x714);
    uStack_28 = *(undefined4 *)(param_1 + 0x724);
    uStack_2c = *(undefined4 *)(*(int *)PTR_DAT_026cffa8 + 0x400);
    uStack_30 = 0x222be81;
    (**(code **)(**(int **)(param_1 + 0x478) + 0x74))(*(int **)(param_1 + 0x478),&stack0xffffffd4);
    uStack_30 = uStack_2c;
    uStack_34 = 0;
    TK_FaturaSeriNoF_SeriNoDurumAyarla(*(undefined4 *)PTR_DAT_026d0418,*(undefined4 *)(param_1 + 0x484),
                 *(undefined4 *)(param_1 + 0x484),0,0,0,0xffffffff,&stack0xffffffd4,0xffffffff,
                 &stack0xffffffd4,0,&uStack_5,0,0);
    (**(code **)(**(int **)PTR_DAT_026d0418 + 0x110))();
    uVar1 = *(undefined4 *)PTR_DAT_026d0418;
    *(undefined4 *)PTR_DAT_026d0418 = 0;
    uStack_28 = 0x222bede;
    TObject_Free(uVar1);
    uStack_28 = 0x222bef0;
    TAsGenelCmp_SetFocus(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x464));
    uStack_28 = 0x222befd;
    TASRXDBGrid_SetSummaryFooterVisble(*(undefined4 *)(param_1 + 0x464),0);
    uStack_28 = 0x222bf0a;
    TASRXDBGrid_SetSummaryFooterVisble(*(undefined4 *)(param_1 + 0x464),1);
    puVar2 = puStack_1c;
  }
LAB_0222bf6a:
  puStack_1c = puVar2;
  puVar2 = puStack_1c;
  *in_FS_OFFSET = puStack_24;
  puStack_1c = &UNK_0222bf94;
  puStack_20 = (undefined *)0x222bf84;
  System__LStrArrayClr(&stack0xffffffcc,3,puVar2);
  puStack_20 = (undefined *)0x222bf8c;
  Variants__VarClr(&stack0xffffffd8);
  return;
}

