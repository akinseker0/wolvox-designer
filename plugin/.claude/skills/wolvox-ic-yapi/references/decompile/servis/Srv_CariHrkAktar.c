// Srv_CariHrkAktar  entry=01e9d49c  body=649 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x4092d4  System.@UStrLAsg
//   0x43a5cc  Variants.@VarFromUStr
//   0x409764  System.@UStrCat3
//   0x181f9c8  WolvoxGenel.TCariGenel.SQLCariHrkEkle
//   0x407e58  System.@LStrArrayClr
//   0x434f1c  Variants.@VarClr
//   0x407e34  System.@LStrClr
// --- Referans verilen string'ler ---
//   0x1e9d76c  "SRV_"



void Srv_CariHrkAktar(undefined4 param_1,int param_2)

{
  undefined4 uVar1;
  undefined4 uVar2;
  undefined4 uVar3;
  int iVar4;
  undefined4 extraout_EDX;
  undefined4 *in_FS_OFFSET;
  unkbyte10 in_ST0;
  unkbyte10 in_ST1;
  unkbyte10 in_ST2;
  unkbyte10 in_ST3;
  float10 in_ST4;
  float10 in_ST5;
  float10 in_ST6;
  float10 in_ST7;
  double dVar5;
  undefined4 uVar6;
  undefined4 uVar7;
  undefined4 uVar8;
  undefined4 uVar9;
  undefined4 uStack_7c;
  undefined4 uStack_78;
  uint uStack_74;
  undefined4 uStack_70;
  undefined4 uStack_6c;
  uint uStack_68;
  undefined4 uStack_64;
  undefined4 uStack_60;
  uint uStack_5c;
  undefined4 uStack_58;
  undefined4 uStack_54;
  uint uStack_50;
  undefined8 uStack_4c;
  undefined2 uStack_44;
  undefined2 uStack_42;
  undefined4 uStack_40;
  ushort uStack_3c;
  undefined2 uStack_3a;
  undefined2 uStack_38;
  undefined2 uStack_36;
  undefined4 uStack_34;
  undefined4 uStack_30;
  ushort uStack_2c;
  undefined2 uStack_2a;
  undefined4 uStack_28;
  undefined4 uStack_24;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  ushort uStack_c;
  undefined4 uStack_8;
  
  puStack_18 = &stack0xfffffffc;
  iVar4 = 0xf;
  do {
    uStack_8 = 0;
    iVar4 = iVar4 + -1;
  } while (iVar4 != 0);
  puStack_1c = &UNK_01e9d725;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  uStack_24 = 0x1e9d4c8;
  iVar4 = (**(code **)(**(int **)(param_2 + 0x9ec) + 100))();
  if (iVar4 == 1) {
    uStack_24 = 0x1e9d4d6;
    (**(code **)(**(int **)(param_2 + 0x9ec) + 100))();
    uStack_24 = 0x1e9d4e1;
    (**(code **)(**(int **)(param_2 + 0xc00) + 100))();
    uStack_24 = 0x1e9d4ef;
    (**(code **)(**(int **)(param_2 + 0xba8) + 0x74))(*(int **)(param_2 + 0xba8),&uStack_8);
    uStack_24 = 0x1e9d4fa;
    (**(code **)(**(int **)(param_2 + 0xb0c) + 100))();
  }
  else {
    uStack_24 = 0x1e9d506;
    System__UStrLAsg(&uStack_8,0);
  }
  uStack_44 = 0;
  uStack_42 = 0;
  uStack_40 = 0;
  uStack_3c = 0;
  uStack_24 = 0x1e9d51d;
  (**(code **)(**(int **)(param_2 + 0xa0c) + 0x5c))();
  uStack_24 = 0x1e9d52c;
  (**(code **)(**(int **)(param_2 + 0xa24) + 0x5c))();
  uStack_34 = (undefined4)in_ST1;
  uStack_30 = (undefined4)((unkuint10)in_ST1 >> 0x20);
  uStack_2c = (ushort)((unkuint10)in_ST1 >> 0x40);
  uStack_24 = 0;
  uStack_28 = 0x1e9d546;
  (**(code **)(**(int **)(param_2 + 0x9f0) + 0x74))(*(int **)(param_2 + 0x9f0),&uStack_58);
  uStack_28 = 0x1e9d551;
  Variants__VarFromUStr(&uStack_54,uStack_58);
  uStack_28 = 0x1e9d567;
  (**(code **)(**(int **)(param_2 + 0xcc4) + 0x298))
            (*(int **)(param_2 + 0xcc4),L"DOVIZ_BIRIMI",&uStack_54);
  uStack_28 = 0;
  uStack_2c = 0;
  uStack_2a = 0;
  uStack_30 = 0x1e9d576;
  uStack_34 = (**(code **)(**(int **)(param_2 + 0x9a8) + 0x68))();
  uStack_38 = 0xd583;
  uStack_36 = 0x1e9;
  uStack_30 = extraout_EDX;
  (**(code **)(**(int **)(param_2 + 0xccc) + 0x5c))();
  uStack_40 = (undefined4)in_ST2;
  uStack_3c = (ushort)((unkuint10)in_ST2 >> 0x20);
  uStack_3a = (undefined2)((unkuint10)in_ST2 >> 0x30);
  uStack_38 = (undefined2)((unkuint10)in_ST2 >> 0x40);
  uStack_44 = 0xd595;
  uStack_42 = 0x1e9;
  (**(code **)(**(int **)(param_2 + 0xcd0) + 0x5c))();
  uStack_4c = (undefined8)in_ST3;
  uStack_44 = (undefined2)((unkuint10)in_ST3 >> 0x40);
  uStack_c = (ushort)((unkuint10)in_ST0 >> 0x40);
  uStack_50 = (uint)uStack_c;
  uStack_54 = (undefined4)((unkuint10)in_ST0 >> 0x20);
  uStack_58 = (undefined4)in_ST0;
  uStack_5c = (uint)puStack_1c & 0xffff;
  uStack_60 = uStack_20;
  uStack_64 = uStack_24;
  uStack_68 = (uint)uStack_2c;
  uStack_6c = uStack_30;
  uStack_70 = uStack_34;
  uStack_74 = (uint)uStack_3c;
  uStack_78 = uStack_40;
  uStack_7c = CONCAT22(uStack_42,uStack_44);
  (**(code **)(**(int **)(param_2 + 0x9dc) + 0x74))(*(int **)(param_2 + 0x9dc),&uStack_5c);
  iVar4 = **(int **)(param_2 + 0x9f0);
  (**(code **)(iVar4 + 0x74))(*(int **)(param_2 + 0x9f0),&uStack_60,iVar4,uStack_5c);
  iVar4 = **(int **)(param_2 + 0xb5c);
  (**(code **)(iVar4 + 0x74))(*(int **)(param_2 + 0xb5c),&uStack_64,iVar4,uStack_60);
  iVar4 = **(int **)(param_2 + 0x9a0);
  (**(code **)(iVar4 + 0x74))(*(int **)(param_2 + 0x9a0),&uStack_6c,iVar4,uStack_64);
  System__UStrCat3(&uStack_68,&UNK_01e9d76c,uStack_6c);
  uVar1 = (**(code **)(**(int **)(param_2 + 0x9ec) + 100))();
  uVar2 = (**(code **)(**(int **)(param_2 + 0x9f4) + 100))();
  uVar3 = (**(code **)(**(int **)(param_2 + 0xb08) + 100))();
  uVar9 = 0;
  uVar8 = 0;
  uVar7 = 0;
  uVar6 = 0;
  (**(code **)(**(int **)(param_2 + 0xa38) + 0x54))();
  dVar5 = (double)in_ST4;
  (**(code **)(**(int **)(param_2 + 0xa38) + 0x54))();
  iVar4 = **(int **)(param_2 + 0xa2c);
  (**(code **)(iVar4 + 0x74))
            (*(int **)(param_2 + 0xa2c),&uStack_70,iVar4,(double)in_ST5,dVar5,uVar6,uVar7,uVar8,
             uVar9,uVar3,uVar2,uVar1);
  iVar4 = **(int **)(param_2 + 0xa30);
  (**(code **)(iVar4 + 0x74))(*(int **)(param_2 + 0xa30),&uStack_74,iVar4,uStack_70);
  iVar4 = **(int **)(param_2 + 0xa8c);
  (**(code **)(iVar4 + 0x74))(*(int **)(param_2 + 0xa8c),&uStack_78,iVar4,uStack_74);
  uVar1 = uStack_78;
  (**(code **)(**(int **)(param_2 + 0xee4) + 0x54))();
  dVar5 = (double)in_ST6;
  (**(code **)(**(int **)(param_2 + 0xa28) + 0x54))();
  uVar3 = 0;
  uVar2 = 0xffffffff;
  iVar4 = **(int **)(param_2 + 0x9d4);
  (**(code **)(iVar4 + 0x74))
            (*(int **)(param_2 + 0x9d4),&uStack_7c,iVar4,0xffffffff,
             *(undefined4 *)(param_2 + 0x1270),0,(double)in_ST7,dVar5,uVar1);
  TCariGenel_SQLCariHrkEkle(&DAT_018097d8,*(undefined4 *)PTR_DAT_026d0268,uStack_7c);
  *in_FS_OFFSET = uVar2;
  System__LStrArrayClr(&uStack_7c,10,uVar3,&UNK_01e9d72c);
  Variants__VarClr(&uStack_54);
  System__LStrClr(&uStack_8);
  return;
}

