// TK_StokDepoSayimiF_ActSeriLotExecute  entry=01dea0c0  body=782 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1dea0c0  K_StokDepoSayimiU.TK_StokDepoSayimiF.ActSeriLotExecute
//   0x24ed69c  Genel._
//   0x17af0d0  AsGenelU.TAsGenelCmp.MesajBilgi
//   0x1df1940  K_StokDepoSayimiU.TK_StokDepoSayimiF.Stok_TAfterScroll
//   0x43a3dc  Variants.@VarFromInt64
//   0x1798c80  AsGenelU.TAsGenelCmp.DataSetAcInt
//   0x6163b0  DB.TDataSet.FieldByName
//   0x24ed260  Genel.FormGosterModal
//   0x4fbf90  Controls.TControl.GetText
//   0x4092d4  System.@UStrLAsg
//   0x1deffd0  K_StokDepoSayimiU.TK_StokDepoSayimiF.GetStokHrTutarTipi
//   0x19d7020  K_FaturaSeriNoU.TK_FaturaSeriNoF.SeriNoDurumAyarla
//   0x1813724  WolvoxGenel.TSeriLot.GetIzlemeTipi
//   0x19d6be0  K_FaturaSeriNoU.TK_FaturaSeriNoF.SayimEnvAlanAyarla
//   0x71cad0  sToolEdit.TsCustomDateEdit.GetDate
//   0x75bc08  AsEdit.TAsTimeEdit.GetTime
//   0x406a0c  System.TObject.Free
//   0x17b60e0  AsGenelU.TAsGenelCmp.SetFocus
//   0x6178cc  DB.TDataSet.First
//   0x617ce8  DB.TDataSet.Edit
//   0x617be8  DB.TDataSet.Next
//   0x407e58  System.@LStrArrayClr
//   0x407e34  System.@LStrClr
//   0x434f1c  Variants.@VarClr
// --- Referans verilen string'ler ---
//   0x1dea4a0  "Aktif hareket geçerli bir stok kartı değil."
//   0x1dea450  "Aktif stoğun izlemesi yapılmıyor."



/* WARNING: Type propagation algorithm not settling */

void TK_StokDepoSayimiF_ActSeriLotExecute(int param_1,undefined1 *param_2)

{
  undefined1 *puVar1;
  undefined *puVar2;
  char cVar3;
  int *piVar4;
  int iVar5;
  undefined4 uVar6;
  int *in_FS_OFFSET;
  byte bVar7;
  float10 in_ST0;
  float10 in_ST1;
  float10 in_ST2;
  float10 in_ST3;
  wchar_t *apwStackY_180c [1513];
  undefined4 *local_50;
  wchar_t *local_4c;
  double local_48;
  undefined4 local_40;
  undefined4 local_3c;
  undefined4 local_38;
  undefined4 local_34;
  undefined1 *local_30;
  undefined *puStack_2c;
  int iStack_28;
  undefined *puStack_24;
  undefined1 *local_20;
  undefined4 uStack_10;
  undefined4 local_c;
  undefined4 local_8;
  
  bVar7 = 0;
  local_20 = &stack0xfffffffc;
  uStack_10 = 9;
  do {
    local_8 = 0;
    uStack_10 = uStack_10 + -1;
  } while (uStack_10 != 0);
  puStack_24 = &DAT_01dea3ce;
  iStack_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_28;
  puStack_2c = (undefined *)0x1dea0f0;
  (**(code **)(**(int **)(param_1 + 0x458) + 0x5c))();
  if (in_ST0 <= (float10)0.0) {
    puStack_2c = *(undefined **)(param_1 + 0x514);
    local_30 = (undefined1 *)0x1dea374;
    Genel__(&DAT_01dea4a0,&stack0xffffffb0);
    local_30 = (undefined1 *)0x1dea38e;
    TAsGenelCmp_MesajBilgi(*(undefined4 *)PTR_DAT_026cdad8,local_50,
                 *(undefined2 *)(*(int *)PTR_DAT_026cdad8 + 0x6a));
  }
  else {
    puStack_2c = (undefined *)0x1dea10d;
    TK_StokDepoSayimiF_Stok_TAfterScroll(param_1,*(undefined4 *)(param_1 + 0x454));
    puStack_2c = (undefined *)0x0;
    local_30 = (undefined1 *)0x1dea11a;
    local_34 = (**(code **)(**(int **)(param_1 + 0x458) + 0x68))();
    local_38 = 0x1dea124;
    Variants__VarFromInt64(&local_30);
    local_30 = param_2;
    local_20 = param_2;
    *(undefined **)(&stack0xffffffe4 + (uint)bVar7 * -8) = (&puStack_2c)[(uint)bVar7 * -2];
    *(int *)(&stack0xffffffe8 + (uint)bVar7 * -8 + (uint)bVar7 * -8) =
         (&iStack_28)[(uint)bVar7 * -2 + (uint)bVar7 * -2];
    *(int *)((int)(&stack0xffffffe8 + (uint)bVar7 * -8 + (uint)bVar7 * -8) +
            ((uint)bVar7 * -2 + 1) * 4) =
         (&iStack_28 + (uint)bVar7 * -2 + (uint)bVar7 * -2)[(uint)bVar7 * -2 + 1];
    puVar1 = local_30;
    local_30 = (undefined1 *)0x1dea145;
    TAsGenelCmp_DataSetAcInt(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x4a0),&local_20);
    local_30 = (undefined1 *)0x1dea155;
    piVar4 = (int *)TDataSet_FieldByName(*(undefined4 *)(param_1 + 0x4a0),L"SERINO_KULLAN");
    local_30 = (undefined1 *)0x1dea15a;
    iVar5 = (**(code **)(*piVar4 + 100))();
    if (iVar5 == 0) {
      puStack_2c = *(undefined **)(param_1 + 0x514);
      local_30 = (undefined1 *)0x1dea344;
      Genel__(&DAT_01dea450,&stack0xffffffb4);
      local_30 = (undefined1 *)0x1dea35e;
      TAsGenelCmp_MesajBilgi(*(undefined4 *)PTR_DAT_026cdad8,local_4c,
                   *(undefined2 *)(*(int *)PTR_DAT_026cdad8 + 0x6a));
    }
    else {
      puStack_2c = (undefined *)0x0;
      local_30 = (undefined1 *)0x9;
      local_34 = 0;
      local_38 = 0x1dea17a;
      Genel_FormGosterModal(&PTR_FUN_019d4a38,PTR_DAT_026d0418,0);
      puStack_2c = (undefined *)0x1dea188;
      TControl_GetText(*(undefined4 *)(param_1 + 0x3b0),&local_8);
      if (*(int *)(*(int *)(param_1 + 0x3ac) + 0x2a8) == 0) {
        puStack_2c = (undefined *)0x1dea1a1;
        System__UStrLAsg(&local_c,0);
      }
      else {
        puStack_2c = (undefined *)0x1dea1ae;
        System__UStrLAsg(&local_c,local_8);
      }
      puStack_2c = *(undefined **)(param_1 + 0x4bc);
      local_30 = *(undefined1 **)(param_1 + 0x4a0);
      local_34 = *(undefined4 *)(*(int *)PTR_DAT_026cffa8 + 0x400);
      local_38 = local_c;
      local_3c = 0;
      local_40 = 0x1dea1d7;
      iVar5 = TK_StokDepoSayimiF_GetStokHrTutarTipi(param_1);
      local_40 = CONCAT31((int3)((uint)(iVar5 + -1) >> 8),iVar5 + -1 == 0);
      local_48 = (double)(ulonglong)((int)&uStack_10 + 3);
      local_4c = L"FATURA";
      local_50 = (undefined4 *)0x1dea1f4;
      Genel__(L"Stok Kodu",&local_38);
      local_34 = local_38;
      local_50 = &local_34;
      iVar5 = **(int **)(param_1 + 0x45c);
      (**(code **)(iVar5 + 0x74))(*(int **)(param_1 + 0x45c),&local_40,iVar5,0);
      local_3c = local_40;
      TK_FaturaSeriNoF_SeriNoDurumAyarla(*(undefined4 *)PTR_DAT_026d0418,*(undefined4 *)(param_1 + 0x3b8),
                   *(undefined4 *)(param_1 + 0x3b8),0,*(undefined4 *)(param_1 + 0x658),0,0,&local_3c
                  );
      *(bool *)(*(int *)PTR_DAT_026d0418 + 0x4a0) = puVar1 == *(undefined1 **)(param_1 + 0x604);
      uVar6 = (**(code **)(**(int **)(param_1 + 0x4c8) + 100))();
      cVar3 = TSeriLot_GetIzlemeTipi(&LAB_0180aa28,uVar6);
      if (cVar3 == '\x02') {
        TK_FaturaSeriNoF_SayimEnvAlanAyarla(*(undefined4 *)PTR_DAT_026d0418);
      }
      TsCustomDateEdit_GetDate(*(undefined4 *)(param_1 + 0x5d8));
      if ((float10)0.0 < in_ST1) {
        TsCustomDateEdit_GetDate(*(undefined4 *)(param_1 + 0x5d8));
        local_48 = (double)in_ST2;
        TAsTimeEdit_GetTime(*(undefined4 *)(param_1 + 0x5e8));
        *(double *)(*(int *)PTR_DAT_026d0418 + 0x4a8) = (double)(in_ST3 + (float10)local_48);
      }
      (**(code **)(**(int **)PTR_DAT_026d0418 + 0x110))();
      uVar6 = *(undefined4 *)PTR_DAT_026d0418;
      *(undefined4 *)PTR_DAT_026d0418 = 0;
      local_30 = (undefined1 *)0x1dea2e0;
      TObject_Free(uVar6);
      local_30 = (undefined1 *)0x1dea2f2;
      TAsGenelCmp_SetFocus(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x51c));
      local_30 = (undefined1 *)0x1dea2fd;
      TDataSet_First(*(undefined4 *)(param_1 + 0x4a4));
      while (*(char *)(*(int *)(param_1 + 0x4a4) + 0xa5) == '\0') {
        local_30 = (undefined1 *)0x1dea306;
        TDataSet_Edit(*(int *)(param_1 + 0x4a4));
        local_30 = (undefined1 *)0x1dea314;
        (**(code **)(**(int **)(param_1 + 0x4a4) + 0x2a4))();
        local_30 = (undefined1 *)0x1dea31f;
        TDataSet_Next(*(undefined4 *)(param_1 + 0x4a4));
      }
    }
  }
  puVar2 = puStack_24;
  *in_FS_OFFSET = (int)puStack_2c;
  puStack_24 = &LAB_01dea3d5;
  iStack_28 = 0x1dea3a8;
  System__LStrArrayClr(&stack0xffffffb0,2,puVar2);
  iStack_28 = 0x1dea3b0;
  System__LStrClr(&local_40);
  iStack_28 = 0x1dea3b8;
  System__LStrClr(&local_38);
  iStack_28 = 0x1dea3c0;
  Variants__VarClr(&local_30);
  iStack_28 = 0x1dea3cd;
  System__LStrArrayClr(&local_c,2);
  return;
}

