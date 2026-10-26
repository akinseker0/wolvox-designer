// TK_TeklifF_HareketTopla  entry=01d34570  body=230 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1d34570  K_TeklifU.TK_TeklifF.HareketTopla
//   0x1a193b0  D_TeklifU.TD_Teklif.TeklifHareketIslemleri
//   0x1d39264  K_TeklifU.TK_TeklifF.VerilenTeklifMi
//   0x1a19738  D_TeklifU.TD_Teklif.TeklifHareketTopla



void TK_TeklifF_HareketTopla(int param_1,undefined4 param_2)

{
  char cVar1;
  int iVar2;
  float10 in_ST0;
  float10 in_ST1;
  
  if (*(char *)(param_1 + 0x102b) == '\0') {
    if ((char)param_2 == '\0') {
      *(undefined1 *)(param_1 + 0x102a) = 1;
      TD_Teklif_TeklifHareketIslemleri(*(undefined4 *)PTR_DAT_026cfdc0,param_1);
      *(undefined1 *)(param_1 + 0x102a) = 0;
    }
    cVar1 = TK_TeklifF_VerilenTeklifMi(param_1);
    if (cVar1 == '\0') {
      TD_Teklif_TeklifHareketTopla(*(undefined4 *)PTR_DAT_026cfdc0,param_1,param_2,1);
    }
    else {
      iVar2 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0xb68) + 100))();
      if ((iVar2 == 1) &&
         (cVar1 = (**(code **)(**(int **)(param_1 + 0xf7c) + 0xec))(), cVar1 != '\0')) {
        TD_Teklif_TeklifHareketTopla(*(undefined4 *)PTR_DAT_026cfdc0,param_1,param_2,0);
        (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0xb6c) + 0x5c))();
        (**(code **)(**(int **)(param_1 + 0xa94) + 0x5c))();
        if (in_ST1 < (float10)(double)in_ST0) {
          return;
        }
        TD_Teklif_TeklifHareketTopla(*(undefined4 *)PTR_DAT_026cfdc0,param_1,param_2,1);
        return;
      }
      TD_Teklif_TeklifHareketTopla(*(undefined4 *)PTR_DAT_026cfdc0,param_1,param_2,1);
    }
  }
  return;
}

