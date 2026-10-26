// KTaks_RxTaksitlerCalcFields  entry=01beb584  body=464 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x408608  System.@LStrEqual
//   0x409a08  System.@UStrEqual
//   0x42233c  SysUtils.FormatFloat
//   0x25f76d8  DmGenelU.KPBSimge
//   0x71cad0  sToolEdit.TsCustomDateEdit.GetDate
//   0x4052b4  System.@TRUNC
//   0x4091c4  System.StringOfChar
//   0x4096a4  System.@UStrCat
//   0x407e58  System.@LStrArrayClr
//   0x407e34  System.@LStrClr



void KTaks_RxTaksitlerCalcFields(int param_1)

{
  double dVar1;
  undefined4 *puVar2;
  undefined4 uVar3;
  int iVar4;
  undefined4 unaff_EBX;
  undefined4 unaff_ESI;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar5;
  unkbyte10 in_ST0;
  float10 in_ST1;
  undefined4 uStack_3c;
  undefined4 uStack_38;
  undefined4 *puStack_34;
  undefined4 *puStack_30;
  undefined4 uStack_2c;
  undefined4 uStack_28;
  undefined2 uStack_24;
  undefined2 uStack_22;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_18 = &stack0xfffffffc;
  iVar4 = 7;
  do {
    uStack_8 = 0;
    iVar4 = iVar4 + -1;
  } while (iVar4 != 0);
  uVar5 = 1;
  puStack_1c = &UNK_01beb754;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  uStack_24 = 0xb5b3;
  uStack_22 = 0x1be;
  (**(code **)(**(int **)(param_1 + 0x508) + 0x7c))(*(int **)(param_1 + 0x508),&uStack_8);
  uStack_24 = 0xb5c0;
  uStack_22 = 0x1be;
  System__LStrEqual(uStack_8,&UNK_01beb770);
  if ((bool)uVar5) {
    uStack_24 = 0xb5d0;
    uStack_22 = 0x1be;
    (**(code **)(**(int **)(param_1 + 0x51c) + 0x74))(*(int **)(param_1 + 0x51c),&uStack_c);
    uStack_24 = 0xb5dd;
    uStack_22 = 0x1be;
    System__UStrEqual(uStack_c,&UNK_01beb780);
    if ((bool)uVar5) {
      uStack_24 = 0xb5ed;
      uStack_22 = 0x1be;
      (**(code **)(**(int **)(param_1 + 0x578) + 0x74))(*(int **)(param_1 + 0x578),&stack0xfffffff0)
      ;
      uStack_24 = 0xb5fe;
      uStack_22 = 0x1be;
      (**(code **)(**(int **)(param_1 + 0x598) + 0xe4))(*(int **)(param_1 + 0x598),unaff_EBX);
      uStack_24 = 0xb609;
      uStack_22 = 0x1be;
      (**(code **)(**(int **)(param_1 + 0x57c) + 0x5c))();
      uStack_2c = (undefined4)in_ST0;
      uStack_28 = (undefined4)((unkuint10)in_ST0 >> 0x20);
      uStack_24 = (undefined2)((unkuint10)in_ST0 >> 0x40);
      puStack_30 = (undefined4 *)0x1beb61f;
      SysUtils_FormatFloat(*(undefined4 *)PTR_DAT_026cce64,&stack0xffffffec);
      puStack_30 = (undefined4 *)0x1beb630;
      (**(code **)(**(int **)(param_1 + 0x59c) + 0xe4))(*(int **)(param_1 + 0x59c),unaff_ESI);
      goto LAB_01beb67d;
    }
  }
  uStack_24 = 0xb63a;
  uStack_22 = 0x1be;
  DmGenelU_KPBSimge(&puStack_18);
  uStack_24 = 0xb64b;
  uStack_22 = 0x1be;
  (**(code **)(**(int **)(param_1 + 0x598) + 0xe4))(*(int **)(param_1 + 0x598),puStack_18);
  uStack_24 = 0xb656;
  uStack_22 = 0x1be;
  (**(code **)(**(int **)(param_1 + 0x57c) + 0x5c))();
  uStack_2c = (undefined4)in_ST0;
  uStack_28 = (undefined4)((unkuint10)in_ST0 >> 0x20);
  uStack_24 = (undefined2)((unkuint10)in_ST0 >> 0x40);
  puStack_30 = (undefined4 *)0x1beb66c;
  SysUtils_FormatFloat(*(undefined4 *)PTR_DAT_026ce6c0,&puStack_1c);
  puStack_30 = (undefined4 *)0x1beb67d;
  (**(code **)(**(int **)(param_1 + 0x59c) + 0xe4))(*(int **)(param_1 + 0x59c),puStack_1c);
LAB_01beb67d:
  puStack_30 = (undefined4 *)0x1beb688;
  (**(code **)(**(int **)(param_1 + 0x574) + 0x54))();
  dVar1 = (double)in_ST1;
  uStack_24 = SUB82(dVar1,0);
  uStack_22 = (undefined2)((ulonglong)dVar1 >> 0x10);
  uStack_20 = (undefined4)((ulonglong)dVar1 >> 0x20);
  puStack_30 = (undefined4 *)0x1beb697;
  TsCustomDateEdit_GetDate(*(undefined4 *)(param_1 + 0x748));
  puStack_30 = (undefined4 *)0x1beb69c;
  uStack_2c = System__TRUNC();
  puStack_30 = (undefined4 *)0x1beb6ad;
  uVar3 = System__TRUNC();
  puStack_30 = (undefined4 *)0x1beb6bd;
  (**(code **)(**(int **)(param_1 + 0x688) + 0xd4))(*(int **)(param_1 + 0x688),uVar3);
  puStack_30 = (undefined4 *)0x1beb6cb;
  (**(code **)(**(int **)(param_1 + 0x56c) + 0x74))(*(int **)(param_1 + 0x56c),&puStack_30);
  puStack_34 = puStack_30;
  iVar4 = 0;
  if (puStack_30 != (undefined4 *)0x0) {
    iVar4 = puStack_30[-1];
  }
  puStack_30 = (undefined4 *)0x1beb6f0;
  System_StringOfChar(0x30,8 - iVar4,&uStack_38);
  puStack_30 = &uStack_38;
  puStack_34 = (undefined4 *)0x1beb702;
  (**(code **)(**(int **)(param_1 + 0x56c) + 0x74))(*(int **)(param_1 + 0x56c),&uStack_3c);
  puVar2 = puStack_30;
  puStack_30 = (undefined4 *)0x1beb70b;
  System__UStrCat(puVar2,uStack_3c);
  puStack_30 = (undefined4 *)0x1beb71c;
  (**(code **)(**(int **)(param_1 + 0x73c) + 0xe4))(*(int **)(param_1 + 0x73c),uStack_38);
  uVar3 = CONCAT22(uStack_22,uStack_24);
  *in_FS_OFFSET = uStack_2c;
  uStack_24 = 0xb75b;
  uStack_22 = 0x1be;
  uStack_28 = 0x1beb736;
  System__LStrArrayClr(&uStack_3c,2,uVar3);
  uStack_28 = 0x1beb73e;
  System__LStrClr(&puStack_30);
  uStack_28 = 0x1beb74b;
  System__LStrArrayClr(&puStack_1c,5);
  uStack_28 = 0x1beb753;
  System__LStrClr(&uStack_8);
  return;
}

