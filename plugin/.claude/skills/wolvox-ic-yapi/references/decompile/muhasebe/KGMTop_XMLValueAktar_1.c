// KGMTop_XMLValueAktar_1  entry=02426a5c  body=240 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x40867c  System.@LStrAddRef
//   0x4092d4  System.@UStrLAsg
//   0x242686c  K_GMTopluEntU.XMLSpecialChange
//   0x409848  System.@UStrCatN
//   0x4094d4  System.@LStrFromUStr
//   0x407e58  System.@LStrArrayClr
//   0x407e34  System.@LStrClr
// --- Referans verilen string'ler ---
//   0x2426b88  "</"



/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void KGMTop_XMLValueAktar_1(undefined4 param_1,int param_2,char param_3,char param_4)

{
  undefined1 *puVar1;
  undefined4 *in_FS_OFFSET;
  undefined *puVar2;
  undefined4 uVar3;
  undefined *puVar4;
  undefined4 uVar5;
  undefined *puVar6;
  undefined4 uVar7;
  undefined *puVar8;
  undefined4 uStack_30;
  undefined *puStack_2c;
  undefined1 *puStack_28;
  undefined4 uStack_20;
  undefined4 uStack_1c;
  undefined4 uStack_18;
  undefined4 uStack_14;
  undefined3 uStack_10;
  char cStack_d;
  int iStack_c;
  undefined4 uStack_8;
  
  uStack_14 = 0;
  uStack_18 = 0;
  uStack_1c = 0;
  uStack_20 = 0;
  uStack_10 = 0;
  puStack_28 = (undefined1 *)0x2426a82;
  iStack_c = param_2;
  uStack_8 = param_1;
  cStack_d = param_3;
  System__LStrAddRef(param_1);
  puStack_28 = (undefined1 *)0x2426a8a;
  System__LStrAddRef(iStack_c);
  puStack_2c = &UNK_02426b4c;
  uStack_30 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_30;
  puStack_28 = &stack0xfffffffc;
  if (cStack_d != '\0') {
    puStack_28 = &stack0xfffffffc;
    KGMTop_XMLSayiSifirKontrol(iStack_c,&uStack_14);
    System__UStrLAsg(&iStack_c,uStack_14);
  }
  if (((param_4 != '\0') && (iStack_c != 0)) || (param_4 == '\0')) {
    puVar8 = &UNK_02426b68;
    puVar6 = &UNK_02426b78;
    uVar7 = uStack_8;
    K_GMTopluEntU_XMLSpecialChange(iStack_c,&uStack_20);
    puVar4 = &UNK_02426b88;
    puVar2 = &UNK_02426b78;
    uVar3 = uStack_8;
    uVar5 = uStack_20;
    System__UStrCatN(&uStack_1c,7);
    System__LStrFromUStr(&uStack_18,uStack_1c,0xfde9,puVar2,uVar3,puVar4,uVar5,puVar6,uVar7,puVar8);
    KGMTop_WriteStr(_DAT_027aa608,uStack_18);
  }
  puVar1 = puStack_28;
  *in_FS_OFFSET = uStack_30;
  puStack_28 = &UNK_02426b53;
  puStack_2c = (undefined *)0x2426b2e;
  System__LStrArrayClr(&uStack_20,2,puVar1);
  puStack_2c = (undefined *)0x2426b36;
  System__LStrClr(&uStack_18);
  puStack_2c = (undefined *)0x2426b3e;
  System__LStrClr(&uStack_14);
  puStack_2c = (undefined *)0x2426b4b;
  System__LStrArrayClr(&iStack_c,2);
  return;
}

