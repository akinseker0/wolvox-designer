// TD_Teklif_TeklifHareketTopla  entry=01a19738  body=218 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1a19738  D_TeklifU.TD_Teklif.TeklifHareketTopla
//   0x1d2b654  K_TeklifU.TK_TeklifF.TeklifDovizKullan
//   0x2602ed8  DmGenelU.GenelFaturaHareketTopla
//   0x1a193b0  D_TeklifU.TD_Teklif.TeklifHareketIslemleri
//   0x179a9c8  AsGenelU.TAsGenelCmp.DsPost



void TD_Teklif_TeklifHareketTopla(undefined4 param_1,int param_2,undefined4 param_3,char param_4)

{
  undefined4 uVar1;
  undefined1 local_24 [16];
  undefined1 local_14 [15];
  undefined1 local_5;
  
  local_5 = (undefined1)param_3;
  if (param_4 == '\0') {
    uVar1 = TK_TeklifF_TeklifDovizKullan(param_2,param_2,param_3,*(undefined4 *)(param_2 + 0xd18),0,
                         *(undefined4 *)(param_2 + 0xd04),*(undefined4 *)(param_2 + 0xcf4),
                         *(undefined4 *)(param_2 + 0xb4c));
    DmGenelU_GenelFaturaHareketTopla(CONCAT31((int3)((uint)(param_2 + 0x102a) >> 8),2),param_2,
                 *(undefined4 *)(param_2 + 0x9ac),TD_Teklif_TeklifHareketIslemleri,param_1,param_2 + 0x102a,local_24,
                 local_14,local_5,uVar1);
  }
  else {
    uVar1 = TK_TeklifF_TeklifDovizKullan(param_2,param_2,param_3,*(undefined4 *)(param_2 + 0xd18),
                         *(undefined4 *)(param_2 + 0xf80),*(undefined4 *)(param_2 + 0xd04),
                         *(undefined4 *)(param_2 + 0xcf4),*(undefined4 *)(param_2 + 0xb4c));
    DmGenelU_GenelFaturaHareketTopla(CONCAT31((int3)((uint)(param_2 + 0x102a) >> 8),2),param_2,
                 *(undefined4 *)(param_2 + 0x9ac),TD_Teklif_TeklifHareketIslemleri,param_1,param_2 + 0x102a,local_24,
                 local_14,local_5,uVar1);
  }
  TAsGenelCmp_DsPost(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_2 + 0xb4c));
  return;
}

