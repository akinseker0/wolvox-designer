// stok_DepoHareketTopla  entry=01e57d98  body=409 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x409268  System.@UStrAddRef
//   0x405110  System.Randomize
//   0x405138  System.Random
//   0x41d048  SysUtils.IntToStr
//   0x409764  System.@UStrCat3
//   0x41c2c0  SysUtils.Trim
//   0x41c4b4  SysUtils.QuotedStr
//   0x41ff84  SysUtils.Format
//   0x409848  System.@UStrCatN
//   0x25f76d8  DmGenelU.KPBSimge
//   0x1834c6c  WolvoxGenel.TDepoGenel.ExecuteDepoEnvanteri
//   0x409278  System.@UStrArrayClr
// --- Referans verilen string'ler ---
//   0x1e57f4c  "AND S.BLKODU = "
//   0x1e57f78  " AND (S.ANA_STOKKODU=%s OR S.STOKKODU=%s)"



/* WARNING: Type propagation algorithm not settling */
/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void stok_DepoHareketTopla
               (int param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4,
               undefined4 param_5,undefined4 param_6)

{
  uint uVar1;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar2;
  undefined4 uVar3;
  undefined4 uVar4;
  undefined4 uVar5;
  undefined4 uVar6;
  undefined4 uVar7;
  undefined4 uVar8;
  undefined4 uVar9;
  int iVar10;
  undefined4 *puVar11;
  int iVar12;
  undefined4 uStack_60;
  undefined *puStack_5c;
  undefined1 *puStack_58;
  undefined4 uStack_4c;
  int aiStack_48 [6];
  undefined1 uStack_30;
  undefined4 uStack_2c;
  undefined1 uStack_28;
  int iStack_24;
  undefined4 uStack_20;
  int iStack_1c;
  int iStack_18;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  uStack_4c = 0;
  aiStack_48[0] = 0;
  aiStack_48[1] = 0;
  aiStack_48[2] = 0;
  aiStack_48[4] = 0;
  aiStack_48[3] = 0;
  iStack_24 = 0;
  uStack_20 = 0;
  uStack_10 = 0;
  puStack_58 = (undefined1 *)0x1e57dcd;
  uStack_c = param_3;
  uStack_8 = param_2;
  System__UStrAddRef(param_2);
  puStack_58 = (undefined1 *)0x1e57dd5;
  System__UStrAddRef(uStack_c);
  puStack_5c = &UNK_01e57f31;
  uStack_60 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_60;
  puStack_58 = &stack0xfffffffc;
  System_Randomize();
  iStack_1c = System_Random(1000000);
  iStack_18 = iStack_1c >> 0x1f;
  SysUtils_IntToStr(&uStack_20);
  System__UStrCat3(&uStack_10,&UNK_01e57f4c,uStack_20,param_5,param_6);
  SysUtils_Trim(uStack_c,&iStack_24);
  if (iStack_24 != 0) {
    puVar11 = &uStack_10;
    SysUtils_QuotedStr(uStack_c,aiStack_48 + 4);
    aiStack_48[5] = aiStack_48[4];
    uStack_30 = 0x11;
    SysUtils_QuotedStr(uStack_c,aiStack_48 + 3);
    uStack_2c = aiStack_48[3];
    uStack_28 = 0x11;
    SysUtils_Format(&UNK_01e57f78,aiStack_48 + 5,1,puVar11);
  }
  SysUtils_Trim(uStack_8,aiStack_48 + 2);
  if (aiStack_48[2] != 0) {
    SysUtils_QuotedStr(uStack_8,aiStack_48 + 1);
    System__UStrCatN(&uStack_10,3);
  }
  SysUtils_Trim(uStack_c,aiStack_48);
  uVar1 = (uint)(aiStack_48[0] != 0);
  uVar9 = 0xffffffff;
  uVar8 = 0;
  uVar7 = 1;
  uVar6 = 0;
  uVar5 = 1;
  uVar4 = uStack_10;
  iVar10 = iStack_1c;
  iVar12 = iStack_18;
  DmGenelU_KPBSimge(&uStack_4c);
  uVar3 = 0;
  uVar2 = 0;
  TDepoGenel_ExecuteDepoEnvanteri(&UNK_01809164,*_DAT_026cdad8,*(undefined4 *)(param_1 + 0x60),0,1,0,0,0,0,0,0,0,
                  uStack_4c,uVar4,uVar5,uVar6,uVar1,uVar7,uVar8,uVar9,iVar10,iVar12);
  *in_FS_OFFSET = uVar2;
  System__UStrArrayClr(&uStack_4c,6,uVar3,&UNK_01e57f38);
  System__UStrArrayClr(&iStack_24,2);
  System__UStrArrayClr(&uStack_10,3);
  return;
}

