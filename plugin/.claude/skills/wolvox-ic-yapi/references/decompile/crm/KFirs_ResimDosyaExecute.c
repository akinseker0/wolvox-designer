// TK_FirsatF_ResimDosyaExecute  entry=01d69364  body=472 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1d69364  K_FirsatU.TK_FirsatF.ResimDosyaExecute
//   0x179a73c  AsGenelU.TAsGenelCmp.DsKontrol
//   0x40d030  System.LoadResString
//   0x24ed69c  Genel._
//   0x17af2b0  AsGenelU.TAsGenelCmp.MesajBilgiExit
//   0x17c59b0  AsGenelU.TAsWolvoxGenelCmp.YetkiKontrol
//   0x409848  System.@UStrCatN
//   0x41d048  SysUtils.IntToStr
//   0x409764  System.@UStrCat3
//   0x17d2fa0  AsDBDosya.TAsDBResDosya.ExecuteKayitForm
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x1d69558  "Öncelikle kayıt girişi yapınız."
//   0x1d6969c  " - "



void TK_FirsatF_ResimDosyaExecute(int param_1)

{
  int iVar1;
  int iVar2;
  undefined4 uVar3;
  undefined4 uVar4;
  uint uVar5;
  undefined4 extraout_EDX;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar6;
  undefined4 uStack_38;
  undefined *puStack_34;
  undefined1 *puStack_30;
  undefined4 local_24;
  undefined4 local_20;
  undefined4 local_1c;
  undefined4 local_18;
  undefined4 local_14;
  undefined4 local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_30 = &stack0xfffffffc;
  local_8 = 0;
  local_c = 0;
  local_10 = 0;
  local_14 = 0;
  local_18 = 0;
  local_1c = 0;
  local_20 = 0;
  local_24 = 0;
  puStack_34 = &DAT_01d6953c;
  uStack_38 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_38;
  uVar4 = TAsGenelCmp_DsKontrol(*(undefined4 *)PTR_DAT_026cdad8,
                       *(undefined4 *)(*(int *)PTR_DAT_026ccfb0 + 0x18c),0,
                       *(undefined4 *)(param_1 + 0x3dc),
                       *(undefined2 *)(*(int *)PTR_DAT_026cdad8 + 0x6a));
  System_LoadResString(PTR_PTR_026ccc64,&local_c);
  Genel__(local_c,&local_8);
  TAsGenelCmp_MesajBilgiExit(*(undefined4 *)PTR_DAT_026cdad8,uVar4,local_8);
  iVar2 = *(int *)(*(int *)(*(int *)PTR_DAT_026ccfb0 + 0x18c) + 0x58);
  iVar1 = *(int *)(*(int *)(*(int *)PTR_DAT_026ccfb0 + 0x18c) + 0x54);
  uVar5 = (uint)*(ushort *)(*(int *)PTR_DAT_026cdad8 + 0x6a);
  uVar4 = *(undefined4 *)(param_1 + 0x3dc);
  Genel__(&DAT_01d69558,&local_10);
  TAsGenelCmp_MesajBilgiExit(*(undefined4 *)PTR_DAT_026cdad8,iVar1 <= iVar2,local_10,uVar4,uVar5);
  uVar4 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccfb0 + 0x194) + 0x68))();
  uVar4 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)PTR_DAT_026cdad8,L"WO_CRM_TNM_PRJ_V_STS_TKP_KYT_EKLE",1,0,
                       uVar4,extraout_EDX);
  uVar4 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)PTR_DAT_026cdad8,L"WO_CRM_TNM_PRJ_V_STS_TKP_KYT_DUZENLE",1,0,
                       uVar4);
  uVar4 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)PTR_DAT_026cdad8,L"WO_CRM_TNM_PRJ_V_STS_TKP_KYT_SIL",1,0,uVar4
                      );
  iVar1 = **(int **)(*(int *)PTR_DAT_026ccfb0 + 0x1a4);
  (**(code **)(iVar1 + 0x74))
            (*(int **)(*(int *)PTR_DAT_026ccfb0 + 0x1a4),&local_18,iVar1,0,0,0,0,
             *(undefined4 *)(*(int *)(param_1 + 0x394) + 0x80),
             *(undefined4 *)(*(int *)PTR_DAT_026cf5f0 + 0x418),uVar4);
  iVar1 = **(int **)(*(int *)PTR_DAT_026ccfb0 + 0x1a0);
  uVar6 = local_18;
  (**(code **)(iVar1 + 0x74))
            (*(int **)(*(int *)PTR_DAT_026ccfb0 + 0x1a0),&local_1c,iVar1,&DAT_01d6969c);
  uVar4 = local_1c;
  System__UStrCatN(&local_14,3);
  uVar3 = local_14;
  SysUtils_IntToStr(&local_24);
  System__UStrCat3(&local_20,L"WO_FIRSAT_",local_24);
  TAsDBResDosya_ExecuteKayitForm(*(undefined4 *)PTR_DAT_026d03b0,uVar3,local_20);
  *in_FS_OFFSET = uVar4;
  System__LStrArrayClr(&local_24,8,uVar6,&LAB_01d69543);
  return;
}

