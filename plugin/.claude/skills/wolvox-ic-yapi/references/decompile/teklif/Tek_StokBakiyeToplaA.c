// Tek_StokBakiyeToplaA  entry=01d2a9d0  body=629 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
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
//   0x1d39264  K_TeklifU.TK_TeklifF.VerilenTeklifMi
//   0x25f7e58  DmGenelU.FaturaStokBakiyeGoster
//   0x407e58  System.@LStrArrayClr
//   0x407e34  System.@LStrClr
//   0x434f1c  Variants.@VarClr
// --- Referans verilen string'ler ---
//   0x1d2ac64  "BLHRKODU"
//   0x1d2acb4  "TEK_"



void Tek_StokBakiyeToplaA(int param_1)

{
  undefined1 *puVar1;
  char cVar2;
  uint uVar3;
  int iVar4;
  int extraout_EDX;
  int extraout_EDX_00;
  uint *in_FS_OFFSET;
  undefined4 uStack_64;
  undefined4 uStack_60;
  undefined4 uStack_5c;
  undefined4 uStack_58;
  undefined4 uStack_54;
  undefined4 uStack_50;
  undefined4 uStack_4c;
  undefined4 *puStack_48;
  undefined4 uStack_44;
  undefined4 uStack_40;
  undefined4 *puStack_3c;
  undefined4 *puStack_38;
  undefined4 uStack_34;
  undefined4 uStack_30;
  undefined4 *puStack_2c;
  undefined4 *puStack_28;
  undefined4 **ppuStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_1c = &stack0xfffffffc;
  iVar4 = 0xc;
  do {
    uStack_8 = 0;
    iVar4 = iVar4 + -1;
  } while (iVar4 != 0);
  puStack_20 = &UNK_01d2ac45;
  ppuStack_24 = (undefined4 **)*in_FS_OFFSET;
  *in_FS_OFFSET = (uint)&ppuStack_24;
  puStack_28 = (undefined4 *)0x1d2a9fd;
  iVar4 = TsPageControl_GetActivePage(*(undefined4 *)(param_1 + 0x3a0));
  if ((iVar4 != *(int *)(param_1 + 2000)) && (*(int *)PTR_DAT_026cf268 == 0)) goto LAB_01d2ac0d;
  puStack_28 = (undefined4 *)0x1d2aa1e;
  cVar2 = TDataSet_GetActive(*(undefined4 *)(param_1 + 0xd18));
  if (cVar2 == '\0') goto LAB_01d2ac0d;
  puStack_28 = (undefined4 *)0x1d2aa31;
  iVar4 = (**(code **)(**(int **)(param_1 + 0xb50) + 0x68))();
  if (extraout_EDX == 0) {
    if (iVar4 != 0) {
LAB_01d2aa47:
      puStack_28 = (undefined4 *)0x1d2aa52;
      iVar4 = (**(code **)(**(int **)(param_1 + 0xb58) + 0x68))();
      if (extraout_EDX_00 == 0) {
        if (iVar4 != 0) {
LAB_01d2aa68:
          puStack_28 = (undefined4 *)0x0;
          puStack_2c = (undefined4 *)0x1d2aa7b;
          uStack_30 = (**(code **)(**(int **)(param_1 + 0xb50) + 0x68))();
          uStack_34 = 0x1d2aa85;
          Variants__VarFromInt64(&puStack_1c);
          puStack_2c = (undefined4 *)0x1d2aa9b;
          cVar2 = (**(code **)(**(int **)(param_1 + 0xd18) + 0x298))
                            (*(int **)(param_1 + 0xd18),&UNK_01d2ac64,&puStack_1c);
          if (cVar2 == '\0') {
            puStack_28 = &uStack_c;
            puStack_2c = (undefined4 *)0x1d2aab2;
            (**(code **)(**(int **)(param_1 + 0xb58) + 0x68))();
            ppuStack_24 = &puStack_2c;
            puStack_20 = (undefined *)CONCAT31(puStack_20._1_3_,0x10);
            puStack_2c = (undefined4 *)0x1d2aad1;
            SysUtils_Format(L" AND BLSTKODU=%d",&ppuStack_24,0);
            puStack_28 = (undefined4 *)0x1d2aad6;
            cVar2 = AnaFormU_DepoKullan();
            puStack_28 = (undefined4 *)0x1d2aae6;
            (**(code **)(**(int **)(param_1 + 0xc78) + 0x74))(*(int **)(param_1 + 0xc78),&uStack_30)
            ;
            if (cVar2 == '\0') {
              puStack_28 = (undefined4 *)0x1d2ab07;
              System__UStrLAsg(&uStack_8,0);
            }
            else {
              uStack_34 = uStack_30;
              puStack_28 = (undefined4 *)0x1d2aafb;
              System__UStrLAsg(&uStack_8,uStack_30);
            }
            puStack_28 = (undefined4 *)uStack_8;
            puStack_2c = &puStack_38;
            uStack_30 = 0x1d2ab1d;
            (**(code **)(**(int **)(param_1 + 0x9b0) + 0x74))(*(int **)(param_1 + 0x9b0),&uStack_44)
            ;
            uStack_30 = 0x1d2ab2d;
            System__UStrCat3(&uStack_40,&UNK_01d2acb4,uStack_44);
            uStack_30 = 0x1d2ab38;
            SysUtils_QuotedStr(uStack_40,&puStack_3c);
            ppuStack_24 = (undefined4 **)puStack_3c;
            puStack_20 = (undefined *)CONCAT31(puStack_20._1_3_,0x11);
            uStack_30 = 0x1d2ab51;
            SysUtils_Format(L" AND (BAG_NO IS NULL OR BAG_NO<>%s)",&ppuStack_24,0);
            puStack_2c = puStack_38;
            uStack_30 = 0x1d2ab63;
            (**(code **)(**(int **)(param_1 + 0xb0c) + 0x74))
                      (*(int **)(param_1 + 0xb0c),&puStack_48);
            ppuStack_24 = (undefined4 **)puStack_48;
            puStack_28 = (undefined4 *)0x1d2ab77;
            DmGenelU_FaturaStokBakiyeAl(*(undefined4 *)(param_1 + 0xd70),uStack_c,0);
            puStack_28 = (undefined4 *)0x1d2ab8e;
            DmGenelU_FaturaStokBakiyeAktar(*(undefined4 *)(param_1 + 0xd70),*(undefined4 *)(param_1 + 0xd18),
                         *(undefined4 *)(param_1 + 0xb4c));
          }
        }
      }
      else if (0 < extraout_EDX_00) goto LAB_01d2aa68;
    }
  }
  else if (0 < extraout_EDX) goto LAB_01d2aa47;
  puStack_28 = (undefined4 *)0x1d2ab99;
  puStack_2c = (undefined4 *)(**(code **)(**(int **)(param_1 + 0xb58) + 0x68))();
  uStack_30 = 0x1d2aba6;
  uStack_34 = (**(code **)(**(int **)(param_1 + 0xb50) + 0x68))();
  puStack_38 = (undefined4 *)0x1d2abb6;
  (**(code **)(**(int **)(param_1 + 0xc78) + 0x74))(*(int **)(param_1 + 0xc78),&uStack_4c);
  puStack_20 = (undefined *)uStack_4c;
  ppuStack_24 = (undefined4 **)0x1d2abc1;
  uVar3 = TK_TeklifF_VerilenTeklifMi(param_1);
  ppuStack_24 = (undefined4 **)(uVar3 ^ 1);
  uStack_64 = *(undefined4 *)(param_1 + 0x7e8);
  uStack_60 = *(undefined4 *)(param_1 + 0x7ec);
  uStack_5c = *(undefined4 *)(param_1 + 0xd90);
  uStack_58 = *(undefined4 *)(param_1 + 0x7f0);
  uStack_54 = *(undefined4 *)(param_1 + 0x7f4);
  uStack_50 = *(undefined4 *)(param_1 + 0x7f8);
  puStack_28 = (undefined4 *)0x1d2ac0d;
  DmGenelU_FaturaStokBakiyeGoster(&uStack_64,5,*(undefined4 *)(param_1 + 0xd18));
LAB_01d2ac0d:
  puVar1 = puStack_1c;
  *in_FS_OFFSET = (uint)ppuStack_24;
  puStack_1c = &UNK_01d2ac4c;
  puStack_20 = (undefined *)0x1d2ac27;
  System__LStrArrayClr(&uStack_4c,6,puVar1);
  puStack_20 = (undefined *)0x1d2ac2f;
  System__LStrClr(&uStack_30);
  puStack_20 = (undefined *)0x1d2ac37;
  Variants__VarClr(&puStack_1c);
  puStack_20 = (undefined *)0x1d2ac44;
  System__LStrArrayClr(&uStack_c,2);
  return;
}

