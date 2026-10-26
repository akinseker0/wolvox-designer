// IthH_TumuneDagit  entry=021fbc90  body=167 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x24ed69c  Genel._
//   0x4092d4  System.@UStrLAsg
//   0x409280  System.@UStrAsg
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x21fbd54  "Evet"
//   0x21fbd6c  "Hayır"



void IthH_TumuneDagit(int param_1,int *param_2,undefined4 param_3)

{
  undefined1 *puVar1;
  undefined4 uVar2;
  int iVar3;
  int extraout_EDX;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_2c;
  undefined *puStack_28;
  undefined1 *puStack_24;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_24 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  puStack_28 = &UNK_021fbd37;
  uStack_2c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_2c;
  iVar3 = (**(code **)(**(int **)(param_1 + 0x3e4) + 0x68))();
  if (extraout_EDX == 0) {
    if (iVar3 == 0) goto LAB_021fbd1c;
  }
  else if (extraout_EDX < 1) goto LAB_021fbd1c;
  iVar3 = (**(code **)(*param_2 + 100))();
  Genel__(&UNK_021fbd54,&uStack_10);
  uVar2 = uStack_10;
  Genel__(&UNK_021fbd6c,&uStack_8);
  if (iVar3 == 1) {
    System__UStrLAsg(&uStack_c,uVar2);
  }
  else {
    System__UStrLAsg(&uStack_c,uStack_8);
  }
  System__UStrAsg(param_3,uStack_c);
LAB_021fbd1c:
  puVar1 = puStack_24;
  *in_FS_OFFSET = uStack_2c;
  puStack_24 = &UNK_021fbd3e;
  puStack_28 = (undefined *)0x21fbd36;
  System__LStrArrayClr(&uStack_10,3,puVar1);
  return;
}

