// TD_Servis_FisHareketTopla  entry=01e994dc  body=118 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1e994dc  D_ServisU.TD_Servis.FisHareketTopla
//   0x1e84b84  K_ServisU.TK_ServisF.ServisDovizKullan
//   0x2602ed8  DmGenelU.GenelFaturaHareketTopla
//   0x1e98f28  D_ServisU.TD_Servis.FisHareketIslemleri
//   0x179a9c8  AsGenelU.TAsGenelCmp.DsPost



void TD_Servis_FisHareketTopla(undefined4 param_1,int param_2,undefined4 param_3)

{
  undefined4 uVar1;
  undefined1 local_2c [16];
  undefined1 local_1c [12];
  
  uVar1 = TK_ServisF_ServisDovizKullan(param_2,param_2,param_3,*(undefined4 *)(param_2 + 0xd94),0,
                       *(undefined4 *)(param_2 + 0x1088),*(undefined4 *)(param_2 + 0xcc4),
                       *(undefined4 *)(param_2 + 0xb68));
  DmGenelU_GenelFaturaHareketTopla(CONCAT31((int3)((uint)(param_2 + 0x1282) >> 8),4),param_2,
               *(undefined4 *)(param_2 + 0x99c),TD_Servis_FisHareketIslemleri,param_1,param_2 + 0x1282,local_1c,
               local_2c,param_3,uVar1);
  TAsGenelCmp_DsPost(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_2 + 0xb68));
  return;
}

