// KYevmi_FormCreate  entry=0246eef4  body=70 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x91d2e0  uADCompClient.TADCustomQuery.GetSQL



void KYevmi_FormCreate(int param_1)

{
  int iVar1;
  int *piVar2;
  
  iVar1 = (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 300) + 100))();
  if (iVar1 == 1) {
    piVar2 = (int *)TADCustomQuery_GetSQL(*(undefined4 *)(param_1 + 0x478));
    (**(code **)(*piVar2 + 0x2c))
              (piVar2,L"SELECT * FROM YEVMIYEHR WHERE BLMASKODU=:P1 ORDER BY SIRA,HESAP_KODU");
    return;
  }
  piVar2 = (int *)TADCustomQuery_GetSQL(*(undefined4 *)(param_1 + 0x478));
  (**(code **)(*piVar2 + 0x2c))(piVar2,L"SELECT * FROM YEVMIYEHR WHERE BLMASKODU=:P1");
  return;
}

