// K_BasitUretimU_StokHrEkle  entry=01b11ee8  body=803 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1b11ee8  K_BasitUretimU.StokHrEkle
//   0x40867c  System.@LStrAddRef
//   0x25f76d8  DmGenelU.KPBSimge
//   0x409a08  System.@UStrEqual
//   0x25f0e1c  DmGenelU.KurHesaplaCus
//   0x416370  Math.IfThen
//   0x5aa3d4  Mask.TCustomMaskEdit.GetText
//   0x4092d4  System.@UStrLAsg
//   0x409764  System.@UStrCat3
//   0x18183c8  WolvoxGenel.TStokGenel.SQLStokHrEkle
//   0x407e58  System.@LStrArrayClr
//   0x407e34  System.@LStrClr



void K_BasitUretimU_StokHrEkle(undefined4 param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4,
                 undefined4 param_5,undefined4 param_6,undefined4 param_7,undefined4 param_8,
                 undefined4 param_9,undefined2 param_10,undefined4 param_11,undefined4 param_12,
                 undefined2 param_13,undefined4 param_14,undefined4 param_15,undefined2 param_16,
                 undefined4 param_17,undefined4 param_18,longlong param_19,int param_20)

{
  int *piVar1;
  int iVar2;
  bool bVar3;
  undefined4 uVar4;
  undefined4 uVar5;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar6;
  float10 in_ST0;
  float10 fVar7;
  undefined4 uVar8;
  undefined4 uVar9;
  undefined4 uVar10;
  undefined4 uVar11;
  undefined4 uVar12;
  undefined4 uVar13;
  undefined4 uVar14;
  undefined4 uVar15;
  undefined4 uStack_84;
  undefined *puStack_80;
  undefined1 *puStack_7c;
  undefined4 local_6c;
  undefined4 local_68;
  undefined4 local_64;
  undefined4 local_60;
  undefined1 local_5c [8];
  undefined2 uStack_54;
  undefined1 local_4c [8];
  undefined2 uStack_44;
  undefined4 local_3c;
  undefined4 local_38;
  undefined2 local_34;
  undefined4 local_2c;
  undefined4 local_28;
  undefined2 local_24;
  undefined4 local_1c;
  undefined4 local_18;
  undefined4 local_14;
  undefined4 local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  local_68 = 0;
  local_6c = 0;
  local_64 = 0;
  local_10 = 0;
  local_18 = 0;
  local_14 = 0;
  puStack_7c = (undefined1 *)0x1b11f16;
  local_1c = param_1;
  local_c = param_3;
  local_8 = param_2;
  System__LStrAddRef(param_2);
  puStack_7c = (undefined1 *)0x1b11f1e;
  System__LStrAddRef(local_c);
  puStack_7c = (undefined1 *)0x1b11f26;
  System__LStrAddRef(param_7);
  puStack_7c = (undefined1 *)0x1b11f2e;
  System__LStrAddRef(param_6);
  puStack_7c = (undefined1 *)0x1b11f36;
  System__LStrAddRef(param_5);
  puStack_7c = (undefined1 *)0x1b11f3e;
  System__LStrAddRef(param_4);
  uVar6 = 1;
  puStack_80 = &DAT_01b1220b;
  uStack_84 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_84;
  puStack_7c = &stack0xfffffffc;
  DmGenelU_KPBSimge(&local_64);
  System__UStrEqual(param_4,local_64);
  bVar3 = !(bool)uVar6;
  if (bVar3) {
    local_3c = param_8;
    local_38 = param_9;
    local_34 = param_10;
    _local_5c = (float10)CONCAT28(param_16,CONCAT44(param_15,param_14)) *
                (float10)CONCAT28(param_10,CONCAT44(param_9,param_8));
    DmGenelU_KurHesaplaCus(0,CONCAT31((uint3)(byte)((ushort)*(undefined2 *)(param_20 + -0x18) >> 8),1),
                 &local_2c,*(undefined4 *)(param_20 + -0x20),*(undefined4 *)(param_20 + -0x1c),
                 *(undefined2 *)(param_20 + -0x18),(short)*(undefined4 *)(param_20 + -0x10),
                 *(undefined4 *)(param_20 + -0xc),*(undefined2 *)(param_20 + -8),&local_3c);
    DmGenelU_KurHesaplaCus(0,CONCAT31((uint3)(byte)((ushort)*(undefined2 *)(param_20 + -0x18) >> 8),1),
                 local_4c,*(undefined4 *)(param_20 + -0x20),*(undefined4 *)(param_20 + -0x1c),
                 *(undefined2 *)(param_20 + -0x18),(short)*(undefined4 *)(param_20 + -0x10),
                 *(undefined4 *)(param_20 + -0xc),*(undefined2 *)(param_20 + -8),local_5c);
  }
  else {
    local_2c = param_8;
    local_28 = param_9;
    local_24 = param_10;
    _local_4c = (float10)CONCAT28(param_16,CONCAT44(param_15,param_14)) *
                (float10)CONCAT28(param_10,CONCAT44(param_9,param_8));
    local_3c = 0;
    local_38 = 0;
    local_34 = 0;
    _local_5c = (float10)(unkuint10)0;
  }
  local_60 = Math_IfThen(bVar3,1,0);
  uVar4 = Math_IfThen(bVar3,0,1);
  uVar5 = Math_IfThen(bVar3,1,0);
  piVar1 = *(int **)(*(int *)(param_20 + -4) + 0x620);
  (**(code **)(*piVar1 + 0x74))(piVar1,&local_14);
  TCustomMaskEdit_GetText(*(undefined4 *)(*(int *)(param_20 + -4) + 0x4d8),&local_18);
  if (bVar3) {
    System__UStrLAsg(&local_10,param_4);
  }
  else {
    System__UStrLAsg(&local_10,0);
  }
  fVar7 = (float10)param_19;
  piVar1 = *(int **)(*(int *)(param_20 + -4) + 0x614);
  iVar2 = *piVar1;
  (**(code **)(iVar2 + 0x74))
            (piVar1,&local_6c,iVar2,local_c,local_10,0,local_8,local_18,local_14,0,1,0,0,uVar5,uVar4
             ,0,0,0,param_11,param_12,param_13,*(undefined4 *)(param_20 + -0x20),
             *(undefined4 *)(param_20 + -0x1c),*(undefined2 *)(param_20 + -0x18),
             *(undefined4 *)(param_20 + -0x10),*(undefined4 *)(param_20 + -0xc),
             *(undefined2 *)(param_20 + -8),local_5c._0_4_,local_5c._4_4_,uStack_54,local_3c,
             local_38,local_34,local_4c._0_4_,local_4c._4_4_,uStack_44,local_2c,local_28,local_24,
             param_14,param_15,param_16,SUB104(fVar7,0),(int)((unkuint10)fVar7 >> 0x20),
             (short)((unkuint10)fVar7 >> 0x40),0,0,0);
  System__UStrCat3(&local_68,L"BUR_",local_6c);
  uVar14 = 0;
  uVar13 = 0;
  uVar12 = 0;
  uVar11 = 0;
  uVar4 = *(undefined4 *)(*(int *)(*(int *)PTR_DAT_026d0c60 + 0x690) + 0x88);
  uVar5 = param_5;
  uVar10 = param_6;
  uVar15 = local_68;
  (**(code **)(**(int **)(*(int *)(param_20 + -4) + 0x6f4) + 0x54))();
  uVar9 = 0;
  uVar8 = 0;
  TStokGenel_SQLStokHrEkle(&DAT_018075c0,local_1c,local_60,0,*(undefined4 *)(*(int *)(param_20 + -4) + 0x9c8),0,
               0,0,param_17,param_18,0,0,0,0,0,0,0,0,0,
               *(undefined4 *)(*(int *)PTR_DAT_026cdad8 + 0x3c0),(double)in_ST0,uVar4,uVar5,uVar10,
               uVar11,uVar12,uVar13,uVar14,uVar15);
  *in_FS_OFFSET = uVar8;
  System__LStrArrayClr(&local_6c,3,uVar9,&LAB_01b12212);
  System__LStrClr(&local_18);
  System__LStrArrayClr(&local_14,4);
  System__LStrArrayClr(&param_4,4);
  return;
}

