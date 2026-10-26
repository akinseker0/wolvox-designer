// TF_Fin_Banka_Import_DovizKontrol  entry=02097cec  body=869 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x2097cec  F_Fin_BankaImportU.TF_Fin_Banka_Import.DovizKontrol
//   0x25f76d8  DmGenelU.KPBSimge
//   0x409280  System.@UStrAsg
//   0x41c4b4  SysUtils.QuotedStr
//   0x409764  System.@UStrCat3
//   0x43a5cc  Variants.@VarFromUStr
//   0x17d4538  HelperAsGenel.ConnectionHelper._Result
//   0x439a8c  Variants.@VarToUStr
//   0x24ed69c  Genel._
//   0x41ff84  SysUtils.Format
//   0x409848  System.@UStrCatN
//   0x17af6a8  AsGenelU.TAsGenelCmp.MesajYESNO
//   0x24ed260  Genel.FormGosterModal
//   0x617e34  DB.TDataSet.Append
//   0x406a0c  System.TObject.Free
//   0x25b8b6c  AnaFormU.TAnaF.Doviz_Kur
//   0x81ea24  Rtti.TValue.&op_Implicit
//   0x20988a8  F_Fin_BankaImportU.TF_Fin_Banka_Import.UpdateFIN
//   0x40a20c  System.@FinalizeArray
//   0x434f1c  Variants.@VarClr
//   0x407e58  System.@LStrArrayClr
//   0x407e34  System.@LStrClr
// --- Referans verilen string'ler ---
//   0x20980e4  ""%s" Döviz birim kaydı bulunamadı."
//   0x2098138  "\n"
//   0x209814c  "Şimdi eklemek ister misiniz?"



/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void TF_Fin_Banka_Import_DovizKontrol(int param_1)

{
  undefined4 uVar1;
  char cVar2;
  int iVar3;
  undefined4 *puVar4;
  undefined4 *puVar5;
  int *in_FS_OFFSET;
  byte bVar6;
  float10 in_ST0;
  float10 fVar7;
  float10 in_ST1;
  float10 in_ST2;
  undefined4 local_f0 [6];
  undefined4 local_d8 [6];
  undefined4 local_c0 [6];
  undefined4 local_a8 [6];
  undefined1 local_90 [16];
  undefined4 local_80;
  undefined4 local_7c;
  undefined8 local_78 [2];
  undefined8 *local_68;
  wchar_t *local_64;
  wchar_t *local_60;
  undefined4 local_5c;
  undefined4 local_58;
  undefined4 local_54;
  undefined1 local_50 [16];
  undefined4 local_40;
  undefined4 local_3c;
  undefined4 local_38;
  undefined4 uStack_34;
  undefined4 uStack_30;
  undefined4 *puStack_2c;
  undefined8 *local_28;
  undefined8 local_24;
  uint uVar8;
  wchar_t *local_8;
  
  bVar6 = 0;
  local_8 = (wchar_t *)0x1d;
  do {
    local_8 = (wchar_t *)((int)local_8 + -1);
  } while (local_8 != (wchar_t *)0x0);
  LOCK();
  UNLOCK();
  local_24 = (double)CONCAT44(&stack0xfffffffc,&DAT_02098051);
  local_28 = (undefined8 *)*in_FS_OFFSET;
  *in_FS_OFFSET = (int)&local_28;
  puStack_2c = (undefined4 *)0x2097d22;
  (**(code **)(**(int **)(param_1 + 0x4d4) + 0x74))(*(int **)(param_1 + 0x4d4),&local_28);
  if (local_28 == (undefined8 *)0x0) {
    puStack_2c = (undefined4 *)0x2097d2f;
    DmGenelU_KPBSimge(0);
  }
  else {
    puStack_2c = (undefined4 *)0x2097d3d;
    System__UStrAsg(0,0);
    puStack_2c = (undefined4 *)0x2097d4b;
    (**(code **)(**(int **)(param_1 + 0x4d4) + 0x74))(*(int **)(param_1 + 0x4d4),&local_8);
    local_28 = (undefined8 *)&local_38;
    SysUtils_QuotedStr(local_8,&local_40);
    System__UStrCat3(&local_3c,L"SELECT DOVIZ_SIMGESI from DOVIZ where DOVIZ_BIRIMI =",local_40);
    local_24 = (double)CONCAT44(0x2097d7c,(undefined4)local_24);
    Variants__VarFromUStr(local_50,0);
    ConnectionHelper__Result(*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),local_3c,local_50);
    uVar8 = 0x2097d99;
    Variants__VarToUStr(0,&local_38);
    if (_ImgDelayDescr_Module_Handle_00000000 == 0) {
      uVar8 = 0x20;
      local_24._4_4_ = &local_58;
      local_24._0_4_ = 0x2097db5;
      Genel__(&DAT_020980e4,&local_5c);
      local_64 = local_8;
      local_60 = (wchar_t *)CONCAT31(local_60._1_3_,0x11);
      local_24 = (double)CONCAT44(local_24._4_4_,0x2097dce);
      SysUtils_Format(local_5c,&local_64,0);
      local_24 = (double)CONCAT44(local_58,&DAT_02098138);
      local_28 = (undefined8 *)0x2097de3;
      Genel__(&DAT_0209814c,&local_68);
      local_28 = local_68;
      puStack_2c = (undefined4 *)0x2097df3;
      System__UStrCatN(&local_54,3);
      puStack_2c = (undefined4 *)0x2097e04;
      iVar3 = TAsGenelCmp_MesajYESNO(*(undefined4 *)PTR_DAT_026cdad8,local_54,0);
      if (iVar3 == 6) {
        puStack_2c = (undefined4 *)0x0;
        uStack_30 = 0xffffffff;
        uStack_34 = 0;
        local_38 = 0x2097e25;
        Genel_FormGosterModal(&PTR_FUN_01a81e58,PTR_DAT_026cf9cc,0);
        puStack_2c = (undefined4 *)0x2097e37;
        TDataSet_Append(*(undefined4 *)(*(int *)PTR_DAT_026cf9cc + 0x46c));
        puStack_2c = (undefined4 *)0x2097e4f;
        (**(code **)(**(int **)(*(int *)PTR_DAT_026cf9cc + 0x478) + 0xe4))
                  (*(int **)(*(int *)PTR_DAT_026cf9cc + 0x478),local_8);
        puStack_2c = (undefined4 *)0x2097e67;
        (**(code **)(**(int **)(*(int *)PTR_DAT_026cf9cc + 0x474) + 0xe4))
                  (*(int **)(*(int *)PTR_DAT_026cf9cc + 0x474),local_8);
        puStack_2c = (undefined4 *)0x2097e76;
        (**(code **)(**(int **)PTR_DAT_026cf9cc + 0x110))();
        uVar1 = *(undefined4 *)PTR_DAT_026cf9cc;
        *(undefined4 *)PTR_DAT_026cf9cc = 0;
        local_24 = (double)CONCAT44(0x2097e8c,(undefined4)local_24);
        TObject_Free(uVar1);
        local_24 = 0.0;
        local_28 = local_78;
        puStack_2c = (undefined4 *)0x2097e9f;
        SysUtils_QuotedStr(local_8,&local_80);
        puStack_2c = (undefined4 *)0x2097eaf;
        System__UStrCat3(&local_7c,L"SELECT DOVIZ_SIMGESI from DOVIZ where DOVIZ_BIRIMI =",local_80);
        puStack_2c = (undefined4 *)local_7c;
        uStack_30 = 0x2097ec0;
        Variants__VarFromUStr(local_90,0);
        puVar4 = puStack_2c;
        puStack_2c = (undefined4 *)0x2097ed6;
        ConnectionHelper__Result(*(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),puVar4,local_90);
        puStack_2c = (undefined4 *)0x2097ee0;
        Variants__VarToUStr(0,local_78);
      }
    }
    if (_ImgDelayDescr_Module_Handle_00000000 != 0) {
      puStack_2c = (undefined4 *)0x2097ef4;
      (**(code **)(**(int **)(param_1 + 0x53c) + 0x5c))();
      fVar7 = in_ST1;
      if (in_ST0 != (float10)0.0) {
        puStack_2c = (undefined4 *)0x2097f0b;
        fVar7 = in_ST2;
        (**(code **)(**(int **)(param_1 + 0x540) + 0x5c))();
        if (in_ST1 != (float10)0.0) goto LAB_02097fcb;
      }
      puStack_2c = (undefined4 *)0x2097f26;
      (**(code **)(**(int **)(param_1 + 0x4c0) + 0x54))();
      local_24 = (double)fVar7;
      local_28 = &local_24;
      puStack_2c = (undefined4 *)0x2097f42;
      cVar2 = TAnaF_Doviz_Kur(*(undefined4 *)PTR_DAT_026d0c60,_ImgDelayDescr_Module_Handle_00000000,
                           &stack0xffffffec);
      if (cVar2 == '\0') {
        puStack_2c = (undefined4 *)0x2097fcb;
        System__UStrAsg(0,0);
      }
      else {
        puStack_2c = (undefined4 *)0x0;
        uStack_30 = 0;
        uStack_34 = 0;
        local_38 = 0x2097f5c;
        TValue__op_Implicit(local_d8);
        puVar4 = local_d8;
        puVar5 = local_c0;
        for (iVar3 = 6; iVar3 != 0; iVar3 = iVar3 + -1) {
          *puVar5 = *puVar4;
          puVar4 = puVar4 + (uint)bVar6 * -2 + 1;
          puVar5 = puVar5 + (uint)bVar6 * -2 + 1;
        }
        puStack_2c = (undefined4 *)(uVar8 & 0xffff);
        uStack_30 = local_24._4_4_;
        uStack_34 = (undefined4)local_24;
        local_38 = 0x2097f85;
        TValue__op_Implicit(local_f0);
        puVar4 = local_f0;
        puVar5 = local_a8;
        for (iVar3 = 6; iVar3 != 0; iVar3 = iVar3 + -1) {
          *puVar5 = *puVar4;
          puVar4 = puVar4 + (uint)bVar6 * -2 + 1;
          puVar5 = puVar5 + (uint)bVar6 * -2 + 1;
        }
        puStack_2c = local_c0;
        local_28 = (undefined8 *)0x1;
        local_64 = L"DOVIZ_ALIS";
        local_60 = L"DOVIZ_SATIS";
        uStack_34 = 0x2097fc0;
        TF_Fin_Banka_Import_UpdateFIN(param_1,&local_64,1);
      }
    }
  }
LAB_02097fcb:
  *in_FS_OFFSET = (int)local_28;
  local_24._4_4_ = (undefined4 *)&LAB_02098058;
  local_24._0_4_ = 0x2097fee;
  System__FinalizeArray(local_f0,&DAT_00816614,2);
  local_24._0_4_ = 0x2097ff9;
  Variants__VarClr(local_90);
  local_24._0_4_ = 0x2098006;
  System__LStrArrayClr(&local_80,2);
  local_24._0_4_ = 0x209800e;
  Variants__VarClr(local_78);
  local_24._0_4_ = 0x2098016;
  System__LStrClr(&local_68);
  local_24._0_4_ = 0x2098023;
  System__LStrArrayClr(&local_5c,3);
  local_24._0_4_ = 0x209802b;
  Variants__VarClr(local_50);
  local_24._0_4_ = 0x2098038;
  System__LStrArrayClr(&local_40,2);
  local_24._0_4_ = 0x2098040;
  Variants__VarClr(&local_38);
  local_24._0_4_ = 0x2098048;
  System__LStrClr(&local_28);
  local_24 = (double)CONCAT44(local_24._4_4_,0x2098050);
  System__LStrClr(&local_8);
  return;
}

