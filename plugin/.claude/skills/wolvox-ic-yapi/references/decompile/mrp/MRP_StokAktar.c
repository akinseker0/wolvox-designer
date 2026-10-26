// MRP_StokAktar  entry=01c60f60  body=327 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x617ce8  DB.TDataSet.Edit
//   0x43a294  Variants.@VarFromInt
//   0x1798c80  AsGenelU.TAsGenelCmp.DataSetAcInt
//   0x6163b0  DB.TDataSet.FieldByName
//   0x1c61960  K_MRPEmirleriU.TK_MRPEmirleriF.StoktanUrunAktar
//   0x407e58  System.@LStrArrayClr
//   0x434f1c  Variants.@VarClr
// --- Referans verilen string'ler ---
//   0x1c61188  "STOKKODU"



/* WARNING: Type propagation algorithm not settling */

void MRP_StokAktar(undefined4 param_1,undefined4 param_2,undefined4 param_3,int param_4)

{
  undefined *puVar1;
  int *piVar2;
  undefined4 uVar3;
  undefined4 uVar4;
  int *piVar5;
  int iVar6;
  undefined4 *in_FS_OFFSET;
  byte bVar7;
  int *apiStackY_1800 [1521];
  int *piStack_34;
  int *piStack_30;
  int *piStack_2c;
  int *piStack_28;
  undefined4 uStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  undefined4 uStack_8;
  
  puVar1 = PTR_DAT_026cffa8;
  bVar7 = 0;
  puStack_1c = &stack0xfffffffc;
  iVar6 = 6;
  do {
    uStack_8 = 0;
    iVar6 = iVar6 + -1;
  } while (iVar6 != 0);
  puStack_20 = &UNK_01c610a7;
  uStack_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = &stack0xffffffdc;
  piStack_28 = (int *)0x1c60f9f;
  TDataSet_Edit(*(undefined4 *)(*(int *)(*(int *)(param_4 + -4) + 0xb20) + 0x424));
  piStack_28 = (int *)0x0;
  piStack_2c = (int *)0x1c60fad;
  Variants__VarFromInt(&stack0xffffffdc,param_1,0xfc);
  piStack_2c = (int *)puVar1;
  *(undefined **)(&stack0xfffffff0 + (uint)bVar7 * -8) =
       (&stack0xffffffe0)[(uint)bVar7 * 0xfffffffe];
  *(undefined4 *)((int)&stack0xfffffff4 + ((uint)bVar7 * -2 + (uint)bVar7 * -2) * 4) =
       *(undefined4 *)((int)&stack0xffffffe4 + (uint)bVar7 * -8 + (uint)bVar7 * -8);
  ((undefined4 *)((int)&stack0xfffffff4 + ((uint)bVar7 * -2 + (uint)bVar7 * -2) * 4))
  [(uint)bVar7 * -2 + 1] =
       ((undefined4 *)((int)&stack0xffffffe4 + (uint)bVar7 * -8 + (uint)bVar7 * -8))
       [(uint)bVar7 * -2 + 1];
  piVar5 = piStack_2c;
  iVar6 = *piStack_2c;
  piStack_2c = (int *)0x1c60fd0;
  TAsGenelCmp_DataSetAcInt(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(iVar6 + 0x124),&stack0xffffffec);
  piStack_2c = (int *)0x1c60fe2;
  piVar2 = (int *)TDataSet_FieldByName(*(undefined4 *)(*piVar5 + 0x124),L"STOK_ADI");
  piStack_2c = (int *)0x1c60fea;
  (**(code **)(*piVar2 + 0x74))(piVar2,&stack0xffffffd8);
  piStack_2c = piStack_28;
  piStack_30 = (int *)0x1c61000;
  piVar2 = (int *)TDataSet_FieldByName(*(undefined4 *)(*piVar5 + 0x124),L"BIRIMI");
  piStack_30 = (int *)0x1c61008;
  (**(code **)(*piVar2 + 0x74))(piVar2,&stack0xffffffd4);
  piStack_30 = piStack_2c;
  piStack_34 = (int *)0x1c6101e;
  piVar2 = (int *)TDataSet_FieldByName(*(undefined4 *)(*piVar5 + 0x124),L"DEPO_ADI");
  piStack_34 = (int *)0x1c61026;
  (**(code **)(*piVar2 + 0x74))(piVar2,&stack0xffffffd0);
  piStack_34 = piStack_30;
  piVar2 = (int *)TDataSet_FieldByName(*(undefined4 *)(*piVar5 + 0x124),L"SERINO_KULLAN");
  uVar3 = (**(code **)(*piVar2 + 100))();
  piVar2 = (int *)TDataSet_FieldByName(*(undefined4 *)(*piVar5 + 0x124),L"SERILOT_MALIYET_ESLESTIR");
  uVar4 = (**(code **)(*piVar2 + 100))();
  piVar5 = (int *)TDataSet_FieldByName(*(undefined4 *)(*piVar5 + 0x124),&UNK_01c61188);
  (**(code **)(*piVar5 + 0x74))(piVar5,&stack0xffffffcc,*piVar5,uVar4,uVar3);
  TK_MRPEmirleriF_StoktanUrunAktar(*(undefined4 *)(param_4 + -4),param_1,piStack_34);
  piVar5 = piStack_34;
  *in_FS_OFFSET = uVar4;
  piStack_34 = (int *)&UNK_01c610ae;
  System__LStrArrayClr(&stack0xffffffcc,4,piVar5);
  Variants__VarClr(&stack0xffffffdc);
  return;
}

