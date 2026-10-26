// MRP_EmirUretilebilirMikHesapla  entry=01c7688c  body=122 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x616e14  DB.TDataSet.DisableControls
//   0x6178cc  DB.TDataSet.First
//   0x1c76210  K_MRPEmirDsU.Hesapla
//   0x616e34  DB.TDataSet.EnableControls



void MRP_EmirUretilebilirMikHesapla(int param_1)

{
  *PTR_DAT_026cfcac = 1;
  TDataSet_DisableControls(*(undefined4 *)(param_1 + 0x424));
  TDataSet_First(*(undefined4 *)(param_1 + 0x424));
  (**(code **)(**(int **)(param_1 + 0x428) + 0x68))();
  K_MRPEmirDsU_Hesapla();
  *PTR_DAT_026cfcac = 0;
  TDataSet_First(*(undefined4 *)(param_1 + 0x424));
  TDataSet_EnableControls(*(undefined4 *)(param_1 + 0x424));
  return;
}

