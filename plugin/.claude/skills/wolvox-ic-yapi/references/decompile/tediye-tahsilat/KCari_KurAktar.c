// TK_CariHrkF_KurAktar  entry=01ff150c  body=235 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1ff150c  K_CariHrkU.TK_CariHrkF.KurAktar
//   0x260dde0  DmGenelU.HareketKurAktarComp
//   0x409a08  System.@UStrEqual
//   0x407e58  System.@LStrArrayClr



void TK_CariHrkF_KurAktar(int param_1)

{
  undefined4 uVar1;
  undefined1 *puVar2;
  int iVar3;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar4;
  undefined4 uVar5;
  undefined1 *puStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  undefined4 local_14;
  undefined4 local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_1c = &stack0xfffffffc;
  local_8 = 0;
  local_c = 0;
  local_10 = 0;
  local_14 = 0;
  puStack_20 = &DAT_01ff15f7;
  puStack_24 = (undefined1 *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_24;
  uVar5 = *(undefined4 *)(param_1 + 0x580);
  iVar3 = **(int **)(param_1 + 0x588);
  (**(code **)(iVar3 + 0x74))
            (*(int **)(param_1 + 0x588),&local_8,iVar3,uVar5,*(undefined4 *)(param_1 + 0x57c));
  uVar1 = local_8;
  iVar3 = (**(code **)(**(int **)(param_1 + 0x578) + 100))();
  DmGenelU_HareketKurAktarComp(CONCAT31((int3)((uint)(iVar3 + -1) >> 8),iVar3 + -1 == 0),
               *(undefined4 *)(param_1 + 0x450),uVar1);
  iVar3 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x638) + 100))();
  uVar4 = iVar3 == 1;
  if ((bool)uVar4) {
    (**(code **)(**(int **)(param_1 + 0x588) + 0x74))(*(int **)(param_1 + 0x588),&local_c);
    uVar1 = local_c;
    (**(code **)(**(int **)(param_1 + 0x604) + 0x74))(*(int **)(param_1 + 0x604),&local_10);
    System__UStrEqual(uVar1,local_10);
    if (!(bool)uVar4) {
      uVar1 = *(undefined4 *)(param_1 + 0x600);
      iVar3 = **(int **)(param_1 + 0x604);
      (**(code **)(iVar3 + 0x74))
                (*(int **)(param_1 + 0x604),&local_14,iVar3,*(undefined4 *)(param_1 + 0x5fc));
      iVar3 = (**(code **)(**(int **)(param_1 + 0x578) + 100))();
      DmGenelU_HareketKurAktarComp(CONCAT31((int3)((uint)(iVar3 + -1) >> 8),iVar3 + -1 == 0),
                   *(undefined4 *)(param_1 + 0x450),uVar1);
    }
  }
  puVar2 = puStack_24;
  *in_FS_OFFSET = uVar5;
  puStack_24 = &LAB_01ff15fe;
  System__LStrArrayClr(&local_14,4,puVar2);
  return;
}

