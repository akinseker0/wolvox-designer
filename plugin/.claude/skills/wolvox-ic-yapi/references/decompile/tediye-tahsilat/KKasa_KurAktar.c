// K_K_KurAktar  entry=019fab48  body=93 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x25bd0ec  AnaFormU.DovizKullan
//   0x260dde0  DmGenelU.HareketKurAktarComp
//   0x407e34  System.@LStrClr



void K_K_KurAktar(int param_1)

{
  int iVar1;
  undefined *puVar2;
  undefined4 uVar3;
  undefined4 uVar4;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar5;
  undefined *puStack_18;
  undefined *puStack_14;
  undefined1 *puStack_10;
  undefined4 uStack_8;
  
  puStack_10 = &stack0xfffffffc;
  uStack_8 = 0;
  puStack_14 = &UNK_019faba5;
  puStack_18 = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_18;
  uVar5 = *(undefined4 *)(param_1 + 0x4e4);
  iVar1 = **(int **)(param_1 + 0x4dc);
  (**(code **)(iVar1 + 0x74))
            (*(int **)(param_1 + 0x4dc),&uStack_8,iVar1,uVar5,*(undefined4 *)(param_1 + 0x4e0));
  uVar3 = uStack_8;
  uVar4 = AnaFormU_DovizKullan();
  DmGenelU_HareketKurAktarComp(uVar4,*(undefined4 *)(param_1 + 0x420),uVar3);
  puVar2 = puStack_18;
  *in_FS_OFFSET = uVar5;
  puStack_18 = &UNK_019fabac;
  System__LStrClr(&uStack_8,uVar5,puVar2);
  return;
}

