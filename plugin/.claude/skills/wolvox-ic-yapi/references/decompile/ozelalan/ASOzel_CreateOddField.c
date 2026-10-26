// ASOzel_CreateOddField  entry=016511d8  body=245 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x40867c  System.@LStrAddRef
//   0x41ff84  SysUtils.Format
//   0x1651160  ASOzelAlan.GetVarchar
//   0x41ce04  SysUtils.IntToStr
//   0x409848  System.@UStrCatN
//   0x4096a4  System.@UStrCat
//   0x16510f0  ASOzelAlan.GetDateTime
//   0x43a294  Variants.@VarFromInt
//   0x409764  System.@UStrCat3
//   0x17b76dc  AsGenelU.TAsGenelCmp.SQLCalistir1
//   0x407e34  System.@LStrClr
//   0x40a20c  System.@FinalizeArray
//   0x407e58  System.@LStrArrayClr



void ASOzel_CreateOddField
               (undefined4 param_1,int param_2,undefined4 param_3,undefined4 param_4,
               undefined4 **param_5,undefined4 param_6,undefined4 param_7)

{
  undefined4 uVar1;
  undefined *puVar2;
  undefined1 **ppuVar3;
  int iVar4;
  int *in_FS_OFFSET;
  undefined4 uStack_54;
  undefined1 *apuStack_50 [4];
  undefined1 auStack_40 [8];
  undefined4 uStack_38;
  undefined *puStack_34;
  undefined1 **ppuStack_30;
  undefined *puStack_2c;
  undefined4 **ppuStack_28;
  undefined1 **ppuStack_24;
  wchar_t *pwStack_20;
  undefined1 **ppuStack_1c;
  undefined1 **ppuStack_c;
  int iStack_8;
  
  iVar4 = 9;
  do {
    ppuStack_c = (undefined1 **)0x0;
    iVar4 = iVar4 + -1;
  } while (iVar4 != 0);
  LOCK();
  UNLOCK();
  ppuStack_1c = (undefined1 **)0x16511fa;
  iStack_8 = param_2;
  System__LStrAddRef(param_5);
  ppuStack_1c = (undefined1 **)0x1651202;
  System__LStrAddRef(param_4);
  uVar1 = param_4;
  pwStack_20 = (wchar_t *)&UNK_016513ca;
  ppuStack_24 = (undefined1 **)*in_FS_OFFSET;
  *in_FS_OFFSET = (int)&ppuStack_24;
  ppuStack_28 = &ppuStack_c;
  ppuStack_1c = (undefined1 **)param_5;
  puStack_2c = (undefined *)0x165123a;
  SysUtils_Format(L"ALTER TABLE %s ADD OZELALANTANIM_%s ",&ppuStack_1c,1);
  switch(param_7) {
  case 1:
    ppuStack_28 = (undefined4 **)ppuStack_c;
    puStack_2c = &UNK_0165143c;
    puStack_34 = &UNK_01651282;
    ppuStack_30 = (undefined1 **)&stack0xfffffffc;
    ASOzelAlan_GetVarchar(&pwStack_20);
    ppuStack_1c = (undefined1 **)&UNK_01651296;
    SysUtils_IntToStr(param_6,&ppuStack_24,uVar1);
    ppuStack_1c = ppuStack_24;
    pwStack_20 = L") COLLATE ";
    ppuStack_24 = *(undefined1 ***)(iStack_8 + 0x44);
    ppuStack_28 = (undefined4 **)&UNK_016512b1;
    System__UStrCatN(&ppuStack_c,7);
    break;
  case 2:
    ppuStack_28 = (undefined4 **)&UNK_016512c3;
    System__UStrCat(&ppuStack_c,L" INTEGER");
    break;
  case 3:
    ppuStack_28 = (undefined4 **)&UNK_016512d5;
    System__UStrCat(&ppuStack_c,L" DOUBLE PRECISION");
    break;
  case 4:
  case 5:
    ppuStack_28 = (undefined4 **)ppuStack_c;
    puStack_2c = &UNK_0165143c;
    puStack_34 = &UNK_016512e8;
    ppuStack_30 = (undefined1 **)&stack0xfffffffc;
    ASOzelAlan_GetDateTime(&ppuStack_28);
    ppuVar3 = ppuStack_24;
    ppuStack_24 = (undefined1 **)ppuStack_28;
    ppuStack_28 = (undefined4 **)&UNK_016512f9;
    System__UStrCatN(&ppuStack_c,3,ppuVar3);
    break;
  case 6:
    ppuStack_28 = (undefined4 **)&UNK_01651308;
    System__UStrCat(&ppuStack_c,L" SMALLINT");
    break;
  case 7:
  case 8:
    ppuStack_28 = (undefined4 **)ppuStack_c;
    puStack_2c = &UNK_0165143c;
    puStack_34 = &UNK_0165131b;
    ppuStack_30 = (undefined1 **)&stack0xfffffffc;
    ASOzelAlan_GetVarchar(&puStack_2c);
    ppuStack_1c = (undefined1 **)&UNK_0165132f;
    SysUtils_IntToStr(param_6,&ppuStack_30,uVar1);
    ppuStack_1c = ppuStack_30;
    pwStack_20 = L") COLLATE ";
    ppuStack_24 = *(undefined1 ***)(iStack_8 + 0x44);
    ppuStack_28 = (undefined4 **)0x165134a;
    System__UStrCatN(&ppuStack_c,7);
  }
  ppuStack_28 = (undefined4 **)0x1651356;
  Variants__VarFromInt(apuStack_50,0,1);
  ppuStack_28 = (undefined4 **)apuStack_50;
  puStack_2c = (undefined *)0x0;
  ppuStack_30 = (undefined1 **)0x0;
  puStack_34 = auStack_40;
  uStack_38 = 0x1651372;
  System__UStrCat3(&uStack_54,ppuStack_c,&UNK_016514f0);
  uStack_38 = 0x165137f;
  TAsGenelCmp_SQLCalistir1(iStack_8,0,uStack_54);
  puVar2 = puStack_2c;
  *in_FS_OFFSET = (int)puStack_34;
  puStack_2c = &UNK_016513d1;
  ppuStack_30 = (undefined1 **)0x1651394;
  System__LStrClr(&uStack_54,puStack_34,puVar2);
  ppuStack_30 = (undefined1 **)0x16513a7;
  System__FinalizeArray(apuStack_50,&DAT_00401304,2);
  ppuStack_30 = (undefined1 **)0x16513b4;
  System__LStrArrayClr(&ppuStack_30,5);
  ppuStack_30 = (undefined1 **)0x16513bc;
  System__LStrClr(&ppuStack_c);
  ppuStack_30 = (undefined1 **)0x16513c9;
  System__LStrArrayClr(&param_4,2);
  return;
}

