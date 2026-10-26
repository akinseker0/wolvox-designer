// KAkti_ResimDosyaExecute  entry=01d71cb0  body=401 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x179a73c  AsGenelU.TAsGenelCmp.DsKontrol
//   0x40d030  System.LoadResString
//   0x24ed69c  Genel._
//   0x17af2b0  AsGenelU.TAsGenelCmp.MesajBilgiExit
//   0x17c59b0  AsGenelU.TAsWolvoxGenelCmp.YetkiKontrol
//   0x41d048  SysUtils.IntToStr
//   0x409764  System.@UStrCat3
//   0x17d2fa0  AsDBDosya.TAsDBResDosya.ExecuteKayitForm
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x1d71e5c  "Öncelikle aktivite kaydediniz."
//   0x1d71f7c  "WO_EVN_"



void KAkti_ResimDosyaExecute(int param_1)

{
  int iVar1;
  undefined4 uVar2;
  uint uVar3;
  int iVar4;
  undefined4 uVar5;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar6;
  undefined4 uVar7;
  undefined4 uVar8;
  undefined4 uVar9;
  undefined4 uVar10;
  undefined4 uStack_2c;
  undefined *puStack_28;
  undefined1 *puStack_24;
  undefined4 uStack_18;
  undefined4 uStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_24 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  uStack_18 = 0;
  puStack_28 = &UNK_01d71e41;
  uStack_2c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_2c;
  uVar2 = TAsGenelCmp_DsKontrol(*(undefined4 *)PTR_DAT_026cdad8,
                       *(undefined4 *)(*(int *)PTR_DAT_026ccfb0 + 0x4f0),0,
                       *(undefined4 *)(param_1 + 0x3b0),
                       *(undefined2 *)(*(int *)PTR_DAT_026cdad8 + 0x6a));
  System_LoadResString(PTR_PTR_026ccc64,&uStack_c);
  Genel__(uStack_c,&uStack_8);
  TAsGenelCmp_MesajBilgiExit(*(undefined4 *)PTR_DAT_026cdad8,uVar2,uStack_8);
  iVar1 = *(int *)(*(int *)(*(int *)PTR_DAT_026ccfb0 + 0x4f0) + 0x58);
  iVar4 = *(int *)(*(int *)(*(int *)PTR_DAT_026ccfb0 + 0x4f0) + 0x54);
  uVar3 = (uint)*(ushort *)(*(int *)PTR_DAT_026cdad8 + 0x6a);
  uVar2 = *(undefined4 *)(param_1 + 0x3b0);
  Genel__(&UNK_01d71e5c,&uStack_10);
  TAsGenelCmp_MesajBilgiExit(*(undefined4 *)PTR_DAT_026cdad8,iVar4 <= iVar1,uStack_10,uVar2,uVar3);
  iVar4 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccfb0 + 0x4f4) + 100))();
  uVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)PTR_DAT_026cdad8,L"WO_CRM_ISL_AKT_KYT_DSY_EKLE",1,0,iVar4,
                       iVar4 >> 0x1f);
  uVar2 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)PTR_DAT_026cdad8,L"WO_CRM_ISL_AKT_KYT_DSY_DUZENLE",1,0,uVar2);
  uVar5 = TAsWolvoxGenelCmp_YetkiKontrol(*(undefined4 *)PTR_DAT_026cdad8,L"WO_CRM_ISL_AKT_KYT_DSY_SIL",1,0,uVar2);
  uVar2 = *(undefined4 *)(*(int *)PTR_DAT_026cf5f0 + 0x418);
  uVar10 = *(undefined4 *)(*(int *)(param_1 + 0x3c8) + 0x80);
  uVar9 = 0;
  uVar8 = 0;
  uVar7 = 0;
  uVar6 = 0;
  SysUtils_IntToStr(&uStack_18);
  System__UStrCat3(&uStack_14,&UNK_01d71f7c,uStack_18,uVar6,uVar7,uVar8,uVar9,uVar10,uVar2,uVar5);
  TAsDBResDosya_ExecuteKayitForm(*(undefined4 *)PTR_DAT_026d00fc,0,uStack_14);
  *in_FS_OFFSET = uVar6;
  System__LStrArrayClr(&uStack_18,5,uVar8,&UNK_01d71e48);
  return;
}

