// KGmYev_FormClose  entry=01980904  body=267 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x25ed27c  AnaFormU.EDefterKullan
//   0xc55cc8  JvDBCombobox.TJvCustomDBComboBox.GetField
//   0x409a08  System.@UStrEqual
//   0x92a5fc  DBCtrls.TDBComboBox.GetField
//   0x41c2c0  SysUtils.Trim
//   0x17af33c  AsGenelU.TAsGenelCmp.MesajBilgiExitB
//   0x617ce8  DB.TDataSet.Edit
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x1980a40  "Belge Türü "Diğer" seçilmiş ise Diğer Belge Türü belirtilmelidir."



void KGmYev_FormClose(int param_1)

{
  undefined1 *puVar1;
  char cVar2;
  int *piVar3;
  int iVar4;
  undefined4 uVar5;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar6;
  undefined4 uStack_28;
  undefined *puStack_24;
  undefined1 *puStack_20;
  int iStack_18;
  undefined4 uStack_14;
  undefined4 uStack_10;
  int iStack_c;
  undefined4 uStack_8;
  
  puStack_20 = &stack0xfffffffc;
  uStack_8 = 0;
  iStack_c = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  iStack_18 = 0;
  puStack_24 = &UNK_01980a0f;
  uStack_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_28;
  cVar2 = AnaFormU_EDefterKullan();
  uVar6 = cVar2 == '\0';
  if ((bool)uVar6) goto LAB_019809f4;
  uVar5 = *(undefined4 *)(param_1 + 0x39c);
  piVar3 = (int *)TJvCustomDBComboBox_GetField(*(undefined4 *)(param_1 + 0x398));
  (**(code **)(*piVar3 + 0x74))(piVar3,&uStack_8,*piVar3,uVar5);
  System__UStrEqual(uStack_8,L"other");
  if ((bool)uVar6) {
    piVar3 = (int *)TDBComboBox_GetField(*(undefined4 *)(param_1 + 0x39c));
    (**(code **)(*piVar3 + 0x74))(piVar3,&uStack_10);
    SysUtils_Trim(uStack_10,&iStack_c);
    if (iStack_c != 0) goto LAB_0198097c;
    uVar5 = 1;
  }
  else {
LAB_0198097c:
    uVar5 = 0;
  }
  uVar6 = 1;
  TAsGenelCmp_MesajBilgiExitB(*(undefined4 *)PTR_DAT_026cdad8,uVar5,&UNK_01980a40);
  piVar3 = (int *)TJvCustomDBComboBox_GetField(*(undefined4 *)(param_1 + 0x398));
  (**(code **)(*piVar3 + 0x74))(piVar3,&uStack_14);
  System__UStrEqual(uStack_14,L"other");
  if (!(bool)uVar6) {
    piVar3 = (int *)TDBComboBox_GetField(*(undefined4 *)(param_1 + 0x39c));
    (**(code **)(*piVar3 + 0x74))(piVar3,&iStack_18);
    if (iStack_18 != 0) {
      iVar4 = TDBComboBox_GetField(*(undefined4 *)(param_1 + 0x39c));
      TDataSet_Edit(*(undefined4 *)(iVar4 + 0x38));
      piVar3 = (int *)TDBComboBox_GetField(*(undefined4 *)(param_1 + 0x39c));
      (**(code **)(*piVar3 + 0x118))();
    }
  }
LAB_019809f4:
  puVar1 = puStack_20;
  *in_FS_OFFSET = uStack_28;
  puStack_20 = &UNK_01980a16;
  puStack_24 = (undefined *)0x1980a0e;
  System__LStrArrayClr(&iStack_18,5,puVar1);
  return;
}

