// KStok_StokHrkAktar  entry=01cb9f28  body=1070 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x40867c  System.@LStrAddRef
//   0x17b56ac  AsGenelU.TAsGenelCmp.SayiYuvarla
//   0x617e34  DB.TDataSet.Append
//   0x25f76d8  DmGenelU.KPBSimge
//   0x409a08  System.@UStrEqual
//   0x4051d8  System.Int
//   0x25f1ec0  DmGenelU.KurAktarG
//   0x25f18bc  DmGenelU.KurHesaplaFat
//   0x407e58  System.@LStrArrayClr



void KStok_StokHrkAktar(undefined4 param_1,undefined4 param_2,int param_3,float10 param_4)

{
  undefined *puVar1;
  undefined4 uVar2;
  int iVar3;
  int iVar4;
  undefined4 extraout_EDX;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar5;
  float10 in_ST0;
  float10 in_ST1;
  float10 in_ST2;
  unkbyte10 in_ST3;
  unkbyte10 in_ST4;
  unkbyte10 in_ST5;
  unkbyte10 in_ST6;
  undefined4 uVar6;
  undefined4 uVar7;
  undefined8 uVar8;
  undefined2 uVar9;
  undefined8 uVar10;
  undefined2 uVar11;
  undefined4 uVar12;
  undefined2 uVar13;
  double dStack_8c;
  double dVar14;
  double dVar15;
  undefined4 uStack_2c;
  undefined *puStack_28;
  undefined1 *puStack_24;
  undefined4 uStack_1c;
  undefined4 uStack_18;
  undefined4 uStack_14;
  undefined4 uStack_10;
  int iStack_c;
  undefined4 uStack_8;
  
  uStack_10 = 0;
  uStack_14 = 0;
  uStack_18 = 0;
  uStack_1c = 0;
  puStack_24 = (undefined1 *)0x1cb9f46;
  iStack_c = param_3;
  uStack_8 = param_2;
  System__LStrAddRef(param_2);
  puStack_24 = (undefined1 *)0x1cb9f4e;
  System__LStrAddRef(iStack_c);
  puVar1 = PTR_DAT_026cffa8;
  puStack_28 = &UNK_01cba356;
  uStack_2c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_2c;
  puStack_24 = &stack0xfffffffc;
  TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
  TDataSet_Append(*(undefined4 *)(*(int *)puVar1 + 0x68));
  dVar15 = (double)in_ST0;
  (**(code **)(**(int **)(*(int *)puVar1 + 0x2cc) + 0xcc))();
  dVar14 = (double)in_ST0;
  (**(code **)(**(int **)(*(int *)puVar1 + 0x304) + 0xcc))();
  iVar3 = **(int **)(*(int *)PTR_DAT_026d08c0 + 0x8c4);
  (**(code **)(iVar3 + 0x74))
            (*(int **)(*(int *)PTR_DAT_026d08c0 + 0x8c4),&uStack_10,iVar3,dVar14,dVar15);
  (**(code **)(**(int **)(*(int *)puVar1 + 0x35c) + 0xe4))
            (*(int **)(*(int *)puVar1 + 0x35c),uStack_10);
  uVar2 = (**(code **)(**(int **)(*(int *)PTR_DAT_026d08c0 + 0x8a4) + 0x68))();
  uVar7 = extraout_EDX;
  (**(code **)(**(int **)(*(int *)puVar1 + 0x2b8) + 0xd8))();
  uVar12 = *(undefined4 *)(*(int *)PTR_DAT_026cdad8 + 0x38c);
  uVar6 = *(undefined4 *)(*(int *)PTR_DAT_026cdad8 + 0x388);
  (**(code **)(**(int **)(*(int *)puVar1 + 0x2c0) + 0xc4))();
  iVar3 = **(int **)(*(int *)puVar1 + 700);
  (**(code **)(iVar3 + 0xd4))(*(int **)(*(int *)puVar1 + 700),1,iVar3,uVar6,uVar12,uVar2,uVar7);
  (**(code **)(**(int **)(*(int *)puVar1 + 0x32c) + 0xd4))(*(int **)(*(int *)puVar1 + 0x32c),1);
  (**(code **)(**(int **)(*(int *)PTR_DAT_026d08c0 + 0x958) + 0x74))
            (*(int **)(*(int *)PTR_DAT_026d08c0 + 0x958),&uStack_14);
  (**(code **)(**(int **)(*(int *)puVar1 + 0x360) + 0xe4))
            (*(int **)(*(int *)puVar1 + 0x360),uStack_14);
  uVar5 = iStack_c == 0;
  if ((bool)uVar5) {
    (**(code **)(**(int **)(*(int *)puVar1 + 0x300) + 0x118))();
  }
  else {
    (**(code **)(**(int **)(*(int *)puVar1 + 0x300) + 0xe4))
              (*(int **)(*(int *)puVar1 + 0x300),iStack_c);
  }
  DmGenelU_KPBSimge(&uStack_18);
  System__UStrEqual(uStack_8,uStack_18);
  if ((bool)uVar5) {
    (**(code **)(**(int **)(*(int *)puVar1 + 0x2e8) + 0xd4))(*(int **)(*(int *)puVar1 + 0x2e8),0);
    (**(code **)(**(int **)(*(int *)puVar1 + 0x2ec) + 0xd4))(*(int **)(*(int *)puVar1 + 0x2ec),1);
    (**(code **)(**(int **)(*(int *)puVar1 + 0x2f0) + 0x118))();
    (**(code **)(**(int **)(*(int *)puVar1 + 0x2f4) + 0xd4))(*(int **)(*(int *)puVar1 + 0x2f4),0);
    TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
    (**(code **)(**(int **)(*(int *)puVar1 + 0x2d4) + 0xcc))();
    (**(code **)(**(int **)(*(int *)puVar1 + 0x2d0) + 0xcc))();
  }
  else {
    (**(code **)(**(int **)(*(int *)puVar1 + 0x2e8) + 0xd4))(*(int **)(*(int *)puVar1 + 0x2e8),1);
    (**(code **)(**(int **)(*(int *)puVar1 + 0x2ec) + 0xd4))(*(int **)(*(int *)puVar1 + 0x2ec),0);
    (**(code **)(**(int **)(*(int *)puVar1 + 0x2f0) + 0xe4))
              (*(int **)(*(int *)puVar1 + 0x2f0),uStack_8);
    (**(code **)(**(int **)(*(int *)puVar1 + 0x2f4) + 0xd4))(*(int **)(*(int *)puVar1 + 0x2f4),1);
    TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
    (**(code **)(**(int **)(*(int *)puVar1 + 0x2dc) + 0xcc))();
    (**(code **)(**(int **)(*(int *)puVar1 + 0x2d8) + 0xcc))();
    System_Int();
    uVar2 = SUB84((double)in_ST2,0);
    uVar13 = (undefined2)((ulonglong)(double)in_ST2 >> 0x20);
    iVar3 = **(int **)(*(int *)puVar1 + 0x2f0);
    (**(code **)(iVar3 + 0x74))(*(int **)(*(int *)puVar1 + 0x2f0),&uStack_1c,iVar3,uVar2,uVar13);
    DmGenelU_KurAktarG(*(undefined4 *)(*(int *)puVar1 + 0x68),uStack_1c);
    uVar12 = *(undefined4 *)(*(int *)puVar1 + 0x2dc);
    (**(code **)(**(int **)(*(int *)puVar1 + 0x2f8) + 0x5c))();
    uVar10 = (undefined8)in_ST3;
    uVar11 = (undefined2)((unkuint10)in_ST3 >> 0x40);
    (**(code **)(**(int **)(*(int *)puVar1 + 0x2fc) + 0x5c))();
    uVar8 = (undefined8)in_ST4;
    uVar9 = (undefined2)((unkuint10)in_ST4 >> 0x40);
    uVar7 = 1;
    uVar6 = 0xffffffff;
    iVar3 = (**(code **)(**(int **)(*(int *)puVar1 + 0x2f4) + 100))();
    iVar4 = (**(code **)(**(int **)(*(int *)puVar1 + 0x2ec) + 100))();
    DmGenelU_KurHesaplaFat(CONCAT31((int3)((uint)(iVar4 + -1) >> 8),iVar4 + -1 == 0),
                 CONCAT31((int3)((uint)(iVar3 + -1) >> 8),iVar3 + -1 == 0),
                 *(undefined4 *)(*(int *)puVar1 + 0x2d4),uVar6,uVar7,uVar8,uVar9,uVar10,uVar11,
                 uVar12);
    uVar12 = *(undefined4 *)(*(int *)puVar1 + 0x2d8);
    (**(code **)(**(int **)(*(int *)puVar1 + 0x2f8) + 0x5c))();
    uVar10 = (undefined8)in_ST5;
    uVar11 = (undefined2)((unkuint10)in_ST5 >> 0x40);
    (**(code **)(**(int **)(*(int *)puVar1 + 0x2fc) + 0x5c))();
    uVar8 = (undefined8)in_ST6;
    uVar9 = (undefined2)((unkuint10)in_ST6 >> 0x40);
    uVar6 = 1;
    (**(code **)(**(int **)(*(int *)puVar1 + 0x2f4) + 100))();
    iVar3 = (**(code **)(**(int **)(*(int *)puVar1 + 0x2ec) + 100))();
    DmGenelU_KurHesaplaFat(CONCAT31((int3)((uint)(iVar3 + -1) >> 8),iVar3 + -1 == 0),uVar6,
                 *(undefined4 *)(*(int *)puVar1 + 0x2d0),uVar8,uVar9,uVar10,uVar11,uVar12,uVar2,
                 uVar13);
  }
  dStack_8c = (double)param_4;
  (**(code **)(**(int **)(*(int *)puVar1 + 0x68) + 0x2a4))();
  *in_FS_OFFSET = dStack_8c._0_4_;
  System__LStrArrayClr(&uStack_1c,6,SUB84((double)in_ST1,0),&UNK_01cba35d);
  return;
}

