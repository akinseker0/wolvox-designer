// KPers_GetPersonelEkSart  entry=0256a560  body=232 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x409280  System.@UStrAsg
//   0x409764  System.@UStrCat3
//   0x429ccc  SysUtils.StringReplace
//   0x409a70  System.@UStrCopy
//   0x409a08  System.@UStrEqual
//   0x409b40  System.@UStrDelete
//   0x407e34  System.@LStrClr
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x256a668  "0,"
//   0x256a68c  "\n"



void KPers_GetPersonelEkSart(int param_1,int *param_2)

{
  int *piVar1;
  int iVar2;
  undefined1 *puVar3;
  undefined4 uVar4;
  int *in_FS_OFFSET;
  undefined1 uVar5;
  undefined4 *puStack_28;
  undefined *puStack_24;
  undefined1 *puStack_20;
  undefined4 uStack_14;
  int iStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_20 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  iStack_10 = 0;
  uStack_14 = 0;
  puStack_24 = &UNK_0256a648;
  puStack_28 = (undefined4 *)*in_FS_OFFSET;
  *in_FS_OFFSET = (int)&puStack_28;
  System__UStrAsg(param_2,0);
  if (*(char *)(*(int *)(param_1 + 0x600) + 100) == '\0') {
    piVar1 = *(int **)(*(int *)(param_1 + 0x448) + 0x348);
    iVar2 = *piVar1;
    (**(code **)(iVar2 + 0x1c))(piVar1,&uStack_c,iVar2,param_2,1);
    puStack_28 = (undefined4 *)0x256a5c3;
    System__UStrCat3(&uStack_8,&UNK_0256a668,uStack_c);
    puStack_28 = (undefined4 *)0x256a5d5;
    SysUtils_StringReplace(uStack_8,&UNK_0256a68c,&UNK_0256a67c);
    iStack_10 = *param_2;
    uVar5 = iStack_10 == 0;
    uVar4 = 0;
    if (!(bool)uVar5) {
      uVar5 = (undefined4 *)(iStack_10 + -4) == (undefined4 *)0x0;
      uVar4 = *(undefined4 *)(iStack_10 + -4);
    }
    puStack_28 = &uStack_14;
    System__UStrCopy(*param_2,uVar4,1);
    System__UStrEqual(uStack_14,&UNK_0256a67c);
    if ((bool)uVar5) {
      iStack_10 = *param_2;
      uVar4 = 0;
      if (iStack_10 != 0) {
        uVar4 = *(undefined4 *)(iStack_10 + -4);
      }
      System__UStrDelete(param_2,uVar4,1);
    }
  }
  puVar3 = puStack_20;
  *in_FS_OFFSET = (int)puStack_28;
  puStack_20 = &UNK_0256a64f;
  puStack_24 = (undefined *)0x256a63a;
  System__LStrClr(&uStack_14,puStack_28,puVar3);
  puStack_24 = (undefined *)0x256a647;
  System__LStrArrayClr(&uStack_c,2);
  return;
}

