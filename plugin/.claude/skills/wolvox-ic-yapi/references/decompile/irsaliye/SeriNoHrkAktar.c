// irs_SeriNoHrkAktar  entry=01a478d8  body=662 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x41c2c0  SysUtils.Trim
//   0x1e1a8e8  K_IrsaliyeU.TK_IrsaliyeF.GetFormDurumu
//   0x4092d4  System.@UStrLAsg
//   0x18130b8  WolvoxGenel.TSeriLot.GetEntBagKodu
//   0x4096a4  System.@UStrCat
//   0x1814d70  WolvoxGenel.TSeriLot.SQLSeriNoHrkEkle
//   0x409278  System.@UStrArrayClr



void irs_SeriNoHrkAktar(undefined4 param_1,int param_2)

{
  undefined4 ***pppuVar1;
  char cVar2;
  undefined4 uVar3;
  undefined4 uVar4;
  int iVar5;
  undefined4 extraout_EDX;
  undefined4 unaff_EBX;
  undefined4 *in_FS_OFFSET;
  float10 in_ST0;
  float10 in_ST1;
  float10 in_ST2;
  float10 in_ST3;
  float10 in_ST4;
  float10 in_ST5;
  unkbyte10 in_ST6;
  undefined4 uVar6;
  undefined4 uVar7;
  undefined4 uVar8;
  undefined4 uVar9;
  undefined8 uVar10;
  undefined2 uVar11;
  double dVar12;
  double dVar13;
  undefined8 uStack_60;
  undefined4 uStack_58;
  undefined4 uStack_54;
  undefined4 ***pppuStack_50;
  undefined1 *puStack_4c;
  undefined1 *puStack_48;
  undefined4 uStack_44;
  undefined *puStack_40;
  undefined4 uStack_3c;
  undefined4 uStack_38;
  undefined4 uStack_34;
  undefined4 uStack_2c;
  undefined4 uStack_28;
  undefined4 uStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_1c = &stack0xfffffffc;
  iVar5 = 0xb;
  do {
    uStack_8 = 0;
    iVar5 = iVar5 + -1;
  } while (iVar5 != 0);
  puStack_20 = &UNK_01a47b6e;
  uStack_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_24;
  uStack_28 = 0x1a47908;
  (**(code **)(**(int **)(param_2 + 0xd2c) + 0x74))(*(int **)(param_2 + 0xd2c),&uStack_44);
  uStack_28 = 0x1a47913;
  SysUtils_Trim(uStack_44,&puStack_40);
  if (puStack_40 == (undefined *)0x0) {
    uStack_28 = 0x1a47937;
    (**(code **)(**(int **)(param_2 + 0xd2c) + 0x74))(*(int **)(param_2 + 0xd2c),&uStack_8);
  }
  else {
    uStack_28 = 0x1a47927;
    (**(code **)(**(int **)(param_2 + 0xd2c) + 0x74))(*(int **)(param_2 + 0xd2c),&uStack_8);
  }
  uStack_28 = 0x1a47942;
  uStack_3c = (**(code **)(**(int **)(param_2 + 0xb94) + 0x68))();
  uStack_28 = 0x1a47953;
  uStack_38 = extraout_EDX;
  uStack_34 = (**(code **)(**(int **)(param_2 + 0xb8c) + 0x68))();
  uStack_28 = 0x1a47967;
  (**(code **)(**(int **)(param_2 + 0xd1c) + 0x74))(*(int **)(param_2 + 0xd1c),&uStack_2c);
  uStack_28 = 0x1a47975;
  (**(code **)(**(int **)(param_2 + 0xd20) + 0x74))(*(int **)(param_2 + 0xd20),&uStack_28);
  uStack_28 = 0x1a47983;
  (**(code **)(**(int **)(param_2 + 0x9c0) + 0x74))(*(int **)(param_2 + 0x9c0),&uStack_24);
  uStack_28 = 0x1a47991;
  (**(code **)(**(int **)(param_2 + 0xd28) + 0x74))(*(int **)(param_2 + 0xd28),&puStack_20);
  uStack_28 = 0x1a4799f;
  (**(code **)(**(int **)(param_2 + 0xd34) + 0x74))(*(int **)(param_2 + 0xd34),&puStack_1c);
  uStack_28 = 0x1a479ad;
  (**(code **)(**(int **)(param_2 + 0x9f0) + 0x74))(*(int **)(param_2 + 0x9f0),&stack0xffffffe8);
  uStack_28 = 0x1a479bb;
  (**(code **)(**(int **)(param_2 + 0xb24) + 0x74))(*(int **)(param_2 + 0xb24),&stack0xffffffec);
  uStack_28 = 0x1a479c2;
  cVar2 = TK_IrsaliyeF_GetFormDurumu(param_2);
  uStack_28 = 0x1a479d5;
  (**(code **)(**(int **)(param_2 + 0xb34) + 0x74))(*(int **)(param_2 + 0xb34),&puStack_48);
  uStack_28 = 0x1a479e6;
  (**(code **)(**(int **)(param_2 + 0xc3c) + 0x74))(*(int **)(param_2 + 0xc3c),&uStack_c);
  if (cVar2 == '\x03') {
    puStack_4c = puStack_48;
    uStack_28 = 0x1a479f8;
    System__UStrLAsg(&stack0xfffffff0,puStack_48);
  }
  else {
    uStack_28 = 0x1a47a05;
    System__UStrLAsg(&stack0xfffffff0,uStack_c);
  }
  uStack_28 = uStack_38;
  uStack_2c = uStack_3c;
  uStack_3c = uStack_24;
  puStack_40 = puStack_20;
  uStack_44 = uStack_8;
  puStack_48 = puStack_1c;
  pppuStack_50 = (undefined4 ***)0x1a47a38;
  TSeriLot_GetEntBagKodu(&UNK_0180aa28,1,&pppuStack_50);
  pppuStack_50 = &pppuStack_50;
  uStack_54 = 0x1a47a4a;
  (**(code **)(**(int **)(param_2 + 0x9b4) + 0x74))(*(int **)(param_2 + 0x9b4),&uStack_54);
  pppuVar1 = pppuStack_50;
  pppuStack_50 = (undefined4 ***)0x1a47a53;
  System__UStrCat(pppuVar1,uStack_54);
  uStack_60 = (double)CONCAT44(0x1a47a6a,(undefined4)uStack_60);
  uStack_58 = unaff_EBX;
  (**(code **)(**(int **)(param_2 + 0x9f4) + 0x54))();
  uStack_60 = (double)in_ST0;
  (**(code **)(**(int **)(param_2 + 0xd30) + 0x54))();
  dVar13 = (double)in_ST1;
  (**(code **)(**(int **)(param_2 + 0xeb4) + 0x54))();
  dVar12 = (double)in_ST2;
  (**(code **)(**(int **)(param_2 + 0x127c) + 0x54))();
  iVar5 = **(int **)(param_2 + 0xafc);
  (**(code **)(iVar5 + 0x74))
            (*(int **)(param_2 + 0xafc),&uStack_58,iVar5,(double)in_ST3,dVar12,dVar13);
  iVar5 = **(int **)(param_2 + 0xb00);
  (**(code **)(iVar5 + 0x74))(*(int **)(param_2 + 0xb00),(int)&uStack_60 + 4,iVar5,uStack_58);
  (**(code **)(**(int **)(param_2 + 0xf04) + 0x54))();
  dVar13 = (double)in_ST4;
  (**(code **)(**(int **)(param_2 + 0xaf8) + 0x54))();
  dVar12 = (double)in_ST5;
  (**(code **)(**(int **)(param_2 + 0xeb0) + 0x5c))();
  uVar10 = (undefined8)in_ST6;
  uVar11 = (undefined2)((unkuint10)in_ST6 >> 0x40);
  uVar3 = (**(code **)(**(int **)(param_2 + 0xeb8) + 100))();
  uVar9 = 0;
  uVar8 = 0;
  uVar7 = *(undefined4 *)(param_2 + 0xd04);
  uVar6 = *(undefined4 *)(param_2 + 0x12c4);
  uVar4 = (**(code **)(**(int **)(param_2 + 0xd18) + 100))();
  TSeriLot_SQLSeriNoHrkEkle(&UNK_0180aa28,uVar4,uStack_2c,uVar6,uVar7,uVar8,uVar9,uVar3,uVar10,uVar11,dVar12,
                  dVar13);
  *in_FS_OFFSET = uVar6;
  System__UStrArrayClr((int)&uStack_60 + 4,4,uVar8,&UNK_01a47b75);
  System__UStrArrayClr(&puStack_48,3);
  System__UStrArrayClr(&uStack_2c,10);
  return;
}

