// TK_SiparisF_StokBakiyeToplaA  entry=0250a410  body=629 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x250a410  K_SiparisU.TK_SiparisF.StokBakiyeToplaA
//   0x67c8a4  sPageControl.TsPageControl.GetActivePage
//   0x61517c  DB.TDataSet.GetActive
//   0x43a3dc  Variants.@VarFromInt64
//   0x41ff84  SysUtils.Format
//   0x25bd11c  AnaFormU.DepoKullan
//   0x4092d4  System.@UStrLAsg
//   0x409764  System.@UStrCat3
//   0x41c4b4  SysUtils.QuotedStr
//   0x26108e4  DmGenelU.FaturaStokBakiyeAl
//   0x25f7ac8  DmGenelU.FaturaStokBakiyeAktar
//   0x251e624  K_SiparisU.TK_SiparisF.AlinanSiparisMi
//   0x25f7e58  DmGenelU.FaturaStokBakiyeGoster
//   0x407e58  System.@LStrArrayClr
//   0x407e34  System.@LStrClr
//   0x434f1c  Variants.@VarClr



void TK_SiparisF_StokBakiyeToplaA(int param_1)

{
  undefined1 *puVar1;
  char cVar2;
  uint uVar3;
  int iVar4;
  int extraout_EDX;
  int extraout_EDX_00;
  uint *in_FS_OFFSET;
  undefined4 local_64;
  undefined4 local_60;
  undefined4 local_5c;
  undefined4 local_58;
  undefined4 local_54;
  undefined4 local_50;
  undefined4 local_4c;
  undefined4 *local_48;
  undefined4 local_44;
  undefined4 local_40;
  undefined4 *local_3c;
  undefined4 *local_38;
  undefined4 local_34;
  undefined4 local_30;
  undefined4 *local_2c;
  undefined4 *local_28;
  undefined4 **local_24;
  undefined *local_20;
  undefined1 *local_1c;
  undefined4 local_c;
  undefined4 local_8;
  
  local_1c = &stack0xfffffffc;
  iVar4 = 0xc;
  do {
    local_8 = 0;
    iVar4 = iVar4 + -1;
  } while (iVar4 != 0);
  local_20 = &DAT_0250a685;
  local_24 = (undefined4 **)*in_FS_OFFSET;
  *in_FS_OFFSET = (uint)&local_24;
  local_28 = (undefined4 *)0x250a43d;
  iVar4 = TsPageControl_GetActivePage(*(undefined4 *)(param_1 + 0x3a0));
  if ((iVar4 != *(int *)(param_1 + 0x6bc)) && (*(int *)PTR_DAT_026cf268 == 0)) goto LAB_0250a64d;
  local_28 = (undefined4 *)0x250a45e;
  cVar2 = TDataSet_GetActive(*(undefined4 *)(param_1 + 0xd34));
  if (cVar2 == '\0') goto LAB_0250a64d;
  local_28 = (undefined4 *)0x250a471;
  iVar4 = (**(code **)(**(int **)(param_1 + 0xb18) + 0x68))();
  if (extraout_EDX == 0) {
    if (iVar4 != 0) {
LAB_0250a487:
      local_28 = (undefined4 *)0x250a492;
      iVar4 = (**(code **)(**(int **)(param_1 + 0xb20) + 0x68))();
      if (extraout_EDX_00 == 0) {
        if (iVar4 != 0) {
LAB_0250a4a8:
          local_28 = (undefined4 *)0x0;
          local_2c = (undefined4 *)0x250a4bb;
          local_30 = (**(code **)(**(int **)(param_1 + 0xb18) + 0x68))();
          local_34 = 0x250a4c5;
          Variants__VarFromInt64(&local_1c);
          local_2c = (undefined4 *)0x250a4db;
          cVar2 = (**(code **)(**(int **)(param_1 + 0xd34) + 0x298))
                            (*(int **)(param_1 + 0xd34),L"BLHRKODU",&local_1c);
          if (cVar2 == '\0') {
            local_28 = &local_c;
            local_2c = (undefined4 *)0x250a4f2;
            (**(code **)(**(int **)(param_1 + 0xb20) + 0x68))();
            local_24 = &local_2c;
            local_20 = (undefined *)CONCAT31(local_20._1_3_,0x10);
            local_2c = (undefined4 *)0x250a511;
            SysUtils_Format(L" AND BLSTKODU=%d",&local_24,0);
            local_28 = (undefined4 *)0x250a516;
            cVar2 = AnaFormU_DepoKullan();
            local_28 = (undefined4 *)0x250a526;
            (**(code **)(**(int **)(param_1 + 0xc44) + 0x74))(*(int **)(param_1 + 0xc44),&local_30);
            if (cVar2 == '\0') {
              local_28 = (undefined4 *)0x250a547;
              System__UStrLAsg(&local_8,0);
            }
            else {
              local_34 = local_30;
              local_28 = (undefined4 *)0x250a53b;
              System__UStrLAsg(&local_8,local_30);
            }
            local_28 = (undefined4 *)local_8;
            local_2c = &local_38;
            local_30 = 0x250a55d;
            (**(code **)(**(int **)(param_1 + 0x960) + 0x74))(*(int **)(param_1 + 0x960),&local_44);
            local_30 = 0x250a56d;
            System__UStrCat3(&local_40,L"SIP_",local_44);
            local_30 = 0x250a578;
            SysUtils_QuotedStr(local_40,&local_3c);
            local_24 = (undefined4 **)local_3c;
            local_20 = (undefined *)CONCAT31(local_20._1_3_,0x11);
            local_30 = 0x250a591;
            SysUtils_Format(L" AND (BAG_NO IS NULL OR BAG_NO<>%s) ",&local_24,0);
            local_2c = local_38;
            local_30 = 0x250a5a3;
            (**(code **)(**(int **)(param_1 + 0xac0) + 0x74))(*(int **)(param_1 + 0xac0),&local_48);
            local_24 = (undefined4 **)local_48;
            local_28 = (undefined4 *)0x250a5b7;
            DmGenelU_FaturaStokBakiyeAl(*(undefined4 *)(param_1 + 0xd30),local_c,0);
            local_28 = (undefined4 *)0x250a5ce;
            DmGenelU_FaturaStokBakiyeAktar(*(undefined4 *)(param_1 + 0xd30),*(undefined4 *)(param_1 + 0xd34),
                         *(undefined4 *)(param_1 + 0xb14));
          }
        }
      }
      else if (0 < extraout_EDX_00) goto LAB_0250a4a8;
    }
  }
  else if (0 < extraout_EDX) goto LAB_0250a487;
  local_28 = (undefined4 *)0x250a5d9;
  local_2c = (undefined4 *)(**(code **)(**(int **)(param_1 + 0xb20) + 0x68))();
  local_30 = 0x250a5e6;
  local_34 = (**(code **)(**(int **)(param_1 + 0xb18) + 0x68))();
  local_38 = (undefined4 *)0x250a5f6;
  (**(code **)(**(int **)(param_1 + 0xc44) + 0x74))(*(int **)(param_1 + 0xc44),&local_4c);
  local_20 = (undefined *)local_4c;
  local_24 = (undefined4 **)0x250a601;
  uVar3 = TK_SiparisF_AlinanSiparisMi(param_1);
  local_24 = (undefined4 **)(uVar3 ^ 1);
  local_64 = *(undefined4 *)(param_1 + 0x6d4);
  local_60 = *(undefined4 *)(param_1 + 0x6d8);
  local_5c = *(undefined4 *)(param_1 + 0xdb0);
  local_58 = *(undefined4 *)(param_1 + 0x6dc);
  local_54 = *(undefined4 *)(param_1 + 0x6e0);
  local_50 = *(undefined4 *)(param_1 + 0x6e4);
  local_28 = (undefined4 *)0x250a64d;
  DmGenelU_FaturaStokBakiyeGoster(&local_64,5,*(undefined4 *)(param_1 + 0xd34));
LAB_0250a64d:
  puVar1 = local_1c;
  *in_FS_OFFSET = (uint)local_24;
  local_1c = &LAB_0250a68c;
  local_20 = (undefined *)0x250a667;
  System__LStrArrayClr(&local_4c,6,puVar1);
  local_20 = (undefined *)0x250a66f;
  System__LStrClr(&local_30);
  local_20 = (undefined *)0x250a677;
  Variants__VarClr(&local_1c);
  local_20 = (undefined *)0x250a684;
  System__LStrArrayClr(&local_c,2);
  return;
}

