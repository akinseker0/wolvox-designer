// TD_Siparis_SiparisHareketTopla  entry=01b31234  body=245 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1b31234  D_SiparisU.TD_Siparis.SiparisHareketTopla
//   0x250b128  K_SiparisU.TK_SiparisF.SiparisDovizKullan
//   0x2602ed8  DmGenelU.GenelFaturaHareketTopla
//   0x1b30c74  D_SiparisU.TD_Siparis.SiparisHareketIslemleri
//   0x179a9c8  AsGenelU.TAsGenelCmp.DsPost
//   0x1b31574  D_SiparisU.TD_Siparis.VadeAyarla



void TD_Siparis_SiparisHareketTopla(undefined4 param_1,int param_2,undefined4 param_3,char param_4)

{
  undefined4 uVar1;
  int iVar2;
  undefined1 local_24 [16];
  undefined1 local_14 [15];
  undefined1 local_5;
  
  local_5 = (undefined1)param_3;
  if (param_4 == '\0') {
    uVar1 = TK_SiparisF_SiparisDovizKullan(param_2,param_2,param_3,*(undefined4 *)(param_2 + 0xd34),0,
                         *(undefined4 *)(param_2 + 0xd0c),*(undefined4 *)(param_2 + 0xcf8),
                         *(undefined4 *)(param_2 + 0xb14));
    DmGenelU_GenelFaturaHareketTopla(CONCAT31((int3)((uint)(param_2 + 0x1284) >> 8),3),param_2,
                 *(undefined4 *)(param_2 + 0x95c),TD_Siparis_SiparisHareketIslemleri,param_1,param_2 + 0x1284,local_24,
                 local_14,local_5,uVar1);
  }
  else {
    uVar1 = TK_SiparisF_SiparisDovizKullan(param_2,param_2,param_3,*(undefined4 *)(param_2 + 0xd34),
                         *(undefined4 *)(param_2 + 0x1170),*(undefined4 *)(param_2 + 0xd0c),
                         *(undefined4 *)(param_2 + 0xcf8),*(undefined4 *)(param_2 + 0xb14));
    DmGenelU_GenelFaturaHareketTopla(CONCAT31((int3)((uint)(param_2 + 0x1284) >> 8),3),param_2,
                 *(undefined4 *)(param_2 + 0x95c),TD_Siparis_SiparisHareketIslemleri,param_1,param_2 + 0x1284,local_24,
                 local_14,local_5,uVar1);
  }
  TAsGenelCmp_DsPost(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_2 + 0xb14));
  iVar2 = (**(code **)(**(int **)(param_2 + 0xda0) + 100))();
  if (iVar2 == 3) {
    TD_Siparis_VadeAyarla(param_1,param_2);
  }
  return;
}

