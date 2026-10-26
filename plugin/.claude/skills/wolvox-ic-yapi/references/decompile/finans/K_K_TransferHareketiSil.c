// K_K_TransferHareketiSil  entry=019fc254  body=206 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x409764  System.@UStrCat3
//   0x25f4728  DmGenelU.GMEntegrasyonYap
//   0x197c450  GMGenelU.GMYevmiyeFisSil
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x19fc39c  "KH_"



void K_K_TransferHareketiSil(int param_1)

{
  undefined1 *puVar1;
  char cVar2;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_2c;
  undefined *puStack_28;
  undefined1 *puStack_24;
  undefined4 uStack_1c;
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
  uStack_1c = 0;
  puStack_28 = &UNK_019fc322;
  uStack_2c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_2c;
  (**(code **)(**(int **)(param_1 + 0x504) + 0x74))(*(int **)(param_1 + 0x504),&uStack_c);
  System__UStrCat3(&uStack_8,L"UPDATE KASAHR SET SILINDI=1 WHERE BLKODU=",uStack_c);
  (**(code **)(**(int **)(param_1 + 0x578) + 0x38))(*(int **)(param_1 + 0x578),uStack_8);
  cVar2 = DmGenelU_GMEntegrasyonYap();
  if (cVar2 != '\0') {
    (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 0x274) + 0x44))();
    (**(code **)(**(int **)(param_1 + 0x4bc) + 0x74))(*(int **)(param_1 + 0x4bc),&uStack_14);
    System__UStrCat3(&uStack_10,&UNK_019fc39c,uStack_14);
    GMGenelU_GMYevmiyeFisSil(0,uStack_10);
    (**(code **)(**(int **)(param_1 + 0x504) + 0x74))(*(int **)(param_1 + 0x504),&uStack_1c);
    System__UStrCat3(&uStack_18,&UNK_019fc39c,uStack_1c);
    GMGenelU_GMYevmiyeFisSil(0,uStack_18);
  }
  puVar1 = puStack_24;
  *in_FS_OFFSET = uStack_2c;
  puStack_24 = &UNK_019fc329;
  puStack_28 = (undefined *)0x19fc321;
  System__LStrArrayClr(&uStack_1c,6,puVar1);
  return;
}

