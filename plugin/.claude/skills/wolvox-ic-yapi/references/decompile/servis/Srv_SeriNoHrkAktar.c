// Srv_SeriNoHrkAktar  entry=01e9e19c  body=574 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x6178cc  DB.TDataSet.First
//   0x41c2c0  SysUtils.Trim
//   0x24ed69c  Genel._
//   0x18130b8  WolvoxGenel.TSeriLot.GetEntBagKodu
//   0x4096a4  System.@UStrCat
//   0x1814d70  WolvoxGenel.TSeriLot.SQLSeriNoHrkEkle
//   0x617be8  DB.TDataSet.Next
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x1e9e3f4  "Servis Fişi"



void Srv_SeriNoHrkAktar(undefined4 param_1,int param_2)

{
  int iVar1;
  undefined1 *puVar2;
  undefined4 uVar3;
  undefined4 uVar4;
  undefined4 extraout_EDX;
  undefined4 extraout_EDX_00;
  undefined4 unaff_EBX;
  undefined4 *in_FS_OFFSET;
  float10 in_ST0;
  float10 in_ST1;
  float10 in_ST2;
  float10 in_ST3;
  float10 in_ST4;
  float10 fVar5;
  float10 in_ST5;
  float10 fVar6;
  float10 in_ST6;
  float10 in_ST7;
  undefined8 uVar7;
  undefined2 uVar8;
  double dVar9;
  double dVar10;
  undefined *puVar11;
  undefined4 *puVar12;
  undefined4 uStack_40;
  undefined *puStack_3c;
  undefined1 *puStack_38;
  undefined4 uStack_34;
  undefined4 uStack_30;
  undefined4 uStack_2c;
  undefined4 uStack_28;
  undefined4 uStack_24;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  int iStack_10;
  int iStack_c;
  undefined4 uStack_8;
  
  puStack_18 = &stack0xfffffffc;
  iStack_10 = 7;
  do {
    uStack_8 = 0;
    iStack_10 = iStack_10 + -1;
  } while (iStack_10 != 0);
  puStack_1c = &UNK_01e9e3da;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  uStack_24 = 0x1e9e1c8;
  TDataSet_First(*(undefined4 *)(param_2 + 0xcd4));
  while (puVar2 = puStack_18, *(char *)(*(int *)(param_2 + 0xcd4) + 0xa5) == '\0') {
    uStack_24 = 0x1e9e1db;
    (**(code **)(**(int **)(param_2 + 0xcfc) + 0x74))(*(int **)(param_2 + 0xcfc),&iStack_10);
    uStack_24 = 0x1e9e1e6;
    SysUtils_Trim(iStack_10,&iStack_c);
    if (iStack_c == 0) {
      uStack_24 = 0x1e9e209;
      Genel__(&UNK_01e9e3f4,&uStack_8);
    }
    else {
      uStack_24 = 0x1e9e1fa;
      (**(code **)(**(int **)(param_2 + 0xcfc) + 0x74))(*(int **)(param_2 + 0xcfc),&uStack_8);
    }
    uStack_24 = 0x1e9e214;
    uStack_28 = (**(code **)(**(int **)(param_2 + 0xb74) + 0x68))();
    uStack_2c = 0x1e9e221;
    uStack_24 = extraout_EDX;
    uStack_30 = (**(code **)(**(int **)(param_2 + 0xb6c) + 0x68))();
    uStack_34 = 0x1e9e231;
    uStack_2c = extraout_EDX_00;
    (**(code **)(**(int **)(param_2 + 0xcf0) + 0x74))(*(int **)(param_2 + 0xcf0),&stack0xffffffec);
    puStack_38 = (undefined1 *)0x1e9e243;
    uStack_34 = unaff_EBX;
    (**(code **)(**(int **)(param_2 + 0x9ac) + 0x74))(*(int **)(param_2 + 0x9ac),&puStack_18);
    puStack_38 = puStack_18;
    puStack_3c = (undefined *)0x1e9e255;
    (**(code **)(**(int **)(param_2 + 0xcf8) + 0x74))(*(int **)(param_2 + 0xcf8),&puStack_1c);
    puStack_3c = puStack_1c;
    uStack_40 = uStack_8;
    (**(code **)(**(int **)(param_2 + 0x9dc) + 0x74))(*(int **)(param_2 + 0x9dc),&uStack_20);
    iVar1 = **(int **)(param_2 + 0x9dc);
    (**(code **)(iVar1 + 0x74))(*(int **)(param_2 + 0x9dc),&uStack_24,iVar1,uStack_20);
    TSeriLot_GetEntBagKodu(&LAB_0180aa28,2,&uStack_28,uStack_24);
    puVar12 = &uStack_28;
    (**(code **)(**(int **)(param_2 + 0x9a0) + 0x74))(*(int **)(param_2 + 0x9a0),&uStack_2c);
    System__UStrCat(puVar12,uStack_2c);
    iVar1 = **(int **)(param_2 + 0xa8c);
    (**(code **)(iVar1 + 0x74))(*(int **)(param_2 + 0xa8c),&uStack_30,iVar1,uStack_28);
    iVar1 = **(int **)(param_2 + 0xbc8);
    (**(code **)(iVar1 + 0x74))(*(int **)(param_2 + 0xbc8),&uStack_34,iVar1,uStack_30);
    (**(code **)(**(int **)(param_2 + 0xa38) + 0x54))();
    dVar10 = (double)in_ST0;
    in_ST0 = in_ST5;
    fVar6 = in_ST7;
    (**(code **)(**(int **)(param_2 + 0xd00) + 0x54))();
    iVar1 = **(int **)(param_2 + 0xa2c);
    fVar5 = fVar6;
    (**(code **)(iVar1 + 0x74))
              (*(int **)(param_2 + 0xa2c),&puStack_38,iVar1,0,0,0,0,(double)in_ST1,dVar10,uStack_34)
    ;
    iVar1 = **(int **)(param_2 + 0xa30);
    (**(code **)(iVar1 + 0x74))(*(int **)(param_2 + 0xa30),&puStack_3c,iVar1,puStack_38);
    in_ST1 = in_ST6;
    puVar11 = puStack_3c;
    (**(code **)(**(int **)(param_2 + 0xee4) + 0x54))();
    dVar10 = (double)in_ST2;
    in_ST2 = in_ST7;
    in_ST5 = fVar5;
    (**(code **)(**(int **)(param_2 + 0xa28) + 0x54))();
    dVar9 = (double)in_ST3;
    in_ST3 = fVar6;
    in_ST6 = in_ST5;
    (**(code **)(**(int **)(param_2 + 0xea0) + 0x5c))();
    uVar7 = SUB108(in_ST4,0);
    uVar8 = (undefined2)((unkuint10)in_ST4 >> 0x40);
    in_ST7 = in_ST6;
    uVar3 = (**(code **)(**(int **)(param_2 + 0xe9c) + 100))();
    iVar1 = **(int **)(param_2 + 0xcec);
    (**(code **)(iVar1 + 0x74))
              (*(int **)(param_2 + 0xcec),&uStack_40,iVar1,*(undefined4 *)(param_2 + 0x1270),
               *(undefined4 *)(param_2 + 0xcd4),0,0,uVar3,uVar7,uVar8,dVar9,dVar10,puVar11);
    uVar4 = (**(code **)(**(int **)(param_2 + 0xce8) + 100))();
    uVar3 = uStack_24;
    uStack_24 = 0x1e9e3a1;
    TSeriLot_SQLSeriNoHrkEkle(&LAB_0180aa28,uVar4,uVar3);
    uStack_24 = 0x1e9e3ac;
    TDataSet_Next(*(undefined4 *)(param_2 + 0xcd4));
    in_ST4 = fVar5;
  }
  *in_FS_OFFSET = uStack_20;
  puStack_18 = &UNK_01e9e3e1;
  puStack_1c = (undefined *)0x1e9e3d9;
  System__LStrArrayClr(&uStack_40,0xf,puVar2);
  return;
}

