// seri_SeriNoTransfer  entry=019d1aa0  body=328 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x43a4d8  Variants.@VarFromReal
//   0x43a5cc  Variants.@VarFromUStr
//   0x1798c80  AsGenelU.TAsGenelCmp.DataSetAcInt
//   0x617e34  DB.TDataSet.Append
//   0x179a73c  AsGenelU.TAsGenelCmp.DsKontrol
//   0x618028  DB.TDataSet.Delete
//   0x19d2044  K_SeriNoBakiyeU.TK_SeriNoBakiyeF.SetBtnState
//   0x407e34  System.@LStrClr
//   0x40a20c  System.@FinalizeArray



/* WARNING: Type propagation algorithm not settling */

void seri_SeriNoTransfer(int param_1)

{
  int iVar1;
  undefined1 *puVar2;
  char cVar3;
  undefined4 *in_FS_OFFSET;
  byte bVar4;
  undefined1 *apuStack_1824 [1524];
  undefined4 uStack_4c;
  undefined4 uStack_48;
  undefined4 uStack_44;
  undefined4 uStack_40;
  undefined4 uStack_3c;
  undefined4 uStack_38;
  undefined4 uStack_34;
  undefined4 uStack_30;
  undefined4 uStack_2c;
  undefined4 uStack_28;
  undefined4 uStack_18;
  int iStack_8;
  
  bVar4 = 0;
  apuStack_1824[0x5f3] = &stack0xfffffffc;
  uStack_38 = 0;
  uStack_34 = 0;
  uStack_30 = 0;
  uStack_2c = 0;
  uStack_48 = 0;
  uStack_44 = 0;
  uStack_40 = 0;
  uStack_3c = 0;
  uStack_4c = 0;
  apuStack_1824[0x5f2] = &UNK_019d1be8;
  apuStack_1824[0x5f1] = (undefined1 *)*in_FS_OFFSET;
  *in_FS_OFFSET = apuStack_1824 + 0x5f1;
  iStack_8 = param_1;
  Variants__VarFromReal(&stack0xffffffc8);
  uStack_28 = uStack_38;
  *(undefined4 *)((int)&stack0xffffffdc + (uint)bVar4 * 0xfffffffe * 4) =
       (&stack0xffffffcc)[(uint)bVar4 * 0xfffffffe];
  *(undefined4 *)(&stack0xffffffe0 + (uint)bVar4 * -8 + (uint)bVar4 * -8) =
       *(undefined4 *)((int)&stack0xffffffd0 + (uint)bVar4 * -8 + (uint)bVar4 * -8);
  *(undefined4 *)
   ((int)(&stack0xffffffe0 + (uint)bVar4 * -8 + (uint)bVar4 * -8) + ((uint)bVar4 * -2 + 1) * 4) =
       ((undefined4 *)((int)&stack0xffffffd0 + (uint)bVar4 * -8 + (uint)bVar4 * -8))
       [(uint)bVar4 * -2 + 1];
  (**(code **)(**(int **)(iStack_8 + 0x3f0) + 0x74))(*(int **)(iStack_8 + 0x3f0),&stack0xffffffb4);
  Variants__VarFromUStr(&stack0xffffffb8,uStack_4c);
  uStack_18 = uStack_48;
  *(undefined4 *)(&stack0xffffffec + (uint)bVar4 * -8) =
       (&stack0xffffffbc)[(uint)bVar4 * 0xfffffffe];
  *(undefined4 *)(&stack0xfffffff0 + (uint)bVar4 * -8 + (uint)bVar4 * -8) =
       *(undefined4 *)((int)&stack0xffffffc0 + (uint)bVar4 * -8 + (uint)bVar4 * -8);
  *(undefined4 *)
   ((int)(&stack0xfffffff0 + (uint)bVar4 * -8 + (uint)bVar4 * -8) + ((uint)bVar4 * -2 + 1) * 4) =
       ((undefined4 *)((int)&stack0xffffffc0 + (uint)bVar4 * -8 + (uint)bVar4 * -8))
       [(uint)bVar4 * -2 + 1];
  TAsGenelCmp_DataSetAcInt(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(iStack_8 + 0x3cc),&stack0xffffffd8);
  if (*(char *)(iStack_8 + 0x45c) == '\0') {
    TDataSet_Append(*(undefined4 *)(iStack_8 + 0x458));
    seri_BilgiAktar();
    iVar1 = **(int **)(iStack_8 + 0x458);
    (**(code **)(iVar1 + 0x2a4))(*(int **)(iStack_8 + 0x458),iVar1,&stack0xfffffffc);
  }
  else {
    cVar3 = TAsGenelCmp_DsKontrol(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(iStack_8 + 0x458),0);
    if (cVar3 == '\0') {
      TDataSet_Append(*(undefined4 *)(iStack_8 + 0x458));
    }
    seri_BilgiAktar();
  }
  *(undefined1 *)(iStack_8 + 0x444) = 1;
  TDataSet_Delete(*(undefined4 *)(iStack_8 + 0x3ec));
  *(undefined1 *)(iStack_8 + 0x444) = 0;
  TK_SeriNoBakiyeF_SetBtnState(iStack_8);
  puVar2 = apuStack_1824[0x5f2];
  *in_FS_OFFSET = 1;
  apuStack_1824[0x5f2] = &UNK_019d1bef;
  apuStack_1824[0x5f1] = (undefined1 *)0x19d1bd4;
  System__LStrClr(&stack0xffffffb4,1,puVar2);
  apuStack_1824[0x5f1] = (undefined1 *)0x19d1be7;
  System__FinalizeArray(&stack0xffffffb8,&DAT_00401304,2);
  return;
}

