// TK_MRPEmirleriF_MaliyetHesaplaPlan  entry=01c4d5bc  body=347 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1c4d5bc  K_MRPEmirleriU.TK_MRPEmirleriF.MaliyetHesaplaPlan
//   0x24ed69c  Genel._
//   0x17bd480  AsGenelU.TAsGenelCmp.FFormFiltreBasla
//   0x17b1978  AsGenelU.TAsGenelCmp.QueryCreate
//   0x1c5293c  K_MRPEmirleriU.TK_MRPEmirleriF.MaliyetBirimFiyatAktar
//   0x43a294  Variants.@VarFromInt
//   0x179a894  AsGenelU.TAsGenelCmp.DsLocate
//   0x1c4ca80  K_MRPEmirleriU.MlytHesapla
//   0x406a0c  System.TObject.Free
//   0x17bd728  AsGenelU.TAsGenelCmp.FFormFiltreBitir
// --- Referans verilen string'ler ---
//   0x1c4d758  "Planlama maliyeti hesaplanıyor..."



/* WARNING: Type propagation algorithm not settling */

void TK_MRPEmirleriF_MaliyetHesaplaPlan(int param_1)

{
  int iVar1;
  int iVar2;
  float10 fVar3;
  undefined1 *puVar4;
  undefined1 *puVar5;
  char cVar6;
  DWORD DVar7;
  undefined4 uVar8;
  undefined2 extraout_var;
  undefined4 extraout_EDX;
  undefined4 *in_FS_OFFSET;
  byte bVar9;
  float10 in_ST0;
  undefined1 *apuStackY_180c [1510];
  undefined4 uVar10;
  undefined1 *puVar11;
  undefined4 uVar12;
  undefined4 *puVar13;
  undefined4 uStack_54;
  undefined *puStack_50;
  undefined1 *puStack_4c;
  undefined4 uStack_48;
  undefined *puStack_44;
  undefined1 *puStack_40;
  undefined4 local_30;
  undefined4 local_2c;
  undefined4 local_28;
  undefined4 local_24;
  undefined4 local_20;
  undefined4 local_10;
  undefined4 local_c;
  int local_8;
  
  bVar9 = 0;
  puStack_40 = &stack0xfffffffc;
  puStack_4c = &stack0xfffffffc;
  puVar11 = &stack0xfffffffc;
  local_30 = 0;
  local_2c = 0;
  local_28 = 0;
  local_24 = 0;
  local_10 = 0;
  puStack_44 = &DAT_01c4d73c;
  uStack_48 = *in_FS_OFFSET;
  *in_FS_OFFSET = &stack0xffffffb8;
  puStack_50 = &DAT_01c4d717;
  uStack_54 = *in_FS_OFFSET;
  *in_FS_OFFSET = &stack0xffffffac;
  puVar4 = &stack0xfffffffc;
  puVar5 = &stack0xfffffffc;
  local_8 = param_1;
  if (*(char *)(param_1 + 0x1ea) != '\0') {
    Genel__(&DAT_01c4d758,&stack0xfffffff0);
    TAsGenelCmp_FFormFiltreBasla(*(undefined4 *)PTR_DAT_026cdad8,local_8,*(undefined4 *)(local_8 + 0x398),local_10);
    puVar4 = puStack_4c;
    puVar5 = puStack_40;
  }
  puStack_40 = puVar5;
  puStack_4c = puVar4;
  local_c = TAsGenelCmp_QueryCreate(*(undefined4 *)PTR_DAT_026cdad8,
                         *(undefined4 *)(*(int *)PTR_DAT_026ccd80 + 0x60),
                         L"SELECT BLKODU, ELEKTRIK_TUKETIMI, PERSONEL_MALIYETI, DOGALGAZ_TUKETIMI FROM MRP_MAKINE"
                         ,0,0);
  TK_MRPEmirleriF_MaliyetBirimFiyatAktar(local_8);
  DVar7 = GetTickCount();
  *(DWORD *)PTR_DAT_026cc8b8 = DVar7;
  iVar1 = *(int *)(local_8 + 0xb20);
  Variants__VarFromInt(&stack0xffffffd0,0,1);
  local_20 = local_30;
  *(undefined4 *)((int)&stack0xffffffe4 + (uint)bVar9 * 0xfffffffe * 4) =
       (&stack0xffffffd4)[(uint)bVar9 * 0xfffffffe];
  *(undefined4 *)(&stack0xffffffe8 + (uint)bVar9 * -8 + (uint)bVar9 * -8) =
       *(undefined4 *)((int)&stack0xffffffd8 + (uint)bVar9 * -8 + (uint)bVar9 * -8);
  *(undefined4 *)
   ((int)(&stack0xffffffe8 + (uint)bVar9 * -8 + (uint)bVar9 * -8) + ((uint)bVar9 * -2 + 1) * 4) =
       ((undefined4 *)((int)&stack0xffffffd8 + (uint)bVar9 * -8 + (uint)bVar9 * -8))
       [(uint)bVar9 * -2 + 1];
  puVar13 = &stack0xffffffe0;
  uVar12 = 0;
  cVar6 = TAsGenelCmp_DsLocate(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(iVar1 + 0x424),
                       L"BLPARENTKODU",0,0);
  if (cVar6 != '\0') {
    uVar8 = (**(code **)(**(int **)(iVar1 + 0x428) + 0x68))();
    uVar10 = extraout_EDX;
    K_MRPEmirleriU_MlytHesapla(0);
    iVar2 = **(int **)(iVar1 + 0x430);
    (**(code **)(iVar2 + 0x5c))(*(int **)(iVar1 + 0x430),iVar2,uVar8,uVar10,puVar11);
    fVar3 = (float10)0.0;
    if ((in_ST0 == fVar3) != 0) {
      K_MRPEmirleriU_MlytHesapla(CONCAT31((int3)(CONCAT22(extraout_var,
                                            (ushort)(in_ST0 < fVar3) << 8 |
                                            (ushort)(NAN(in_ST0) || NAN(fVar3)) << 10 |
                                            (ushort)(in_ST0 == fVar3) << 0xe) >> 8),1));
    }
  }
  *in_FS_OFFSET = uVar12;
  TObject_Free(local_c,uVar12,puVar13,&LAB_01c4d71e);
  if (*(char *)(local_8 + 0x1ea) != '\0') {
    TAsGenelCmp_FFormFiltreBitir(*(undefined4 *)PTR_DAT_026cdad8,local_8,*(undefined4 *)(local_8 + 0x398));
  }
  return;
}

