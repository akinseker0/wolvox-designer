// TK_KasaHrkF_KurlaCarp  entry=019faaac  body=153 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x19faaac  K_KasaHrkU.TK_KasaHrkF.KurlaCarp
//   0x179a73c  AsGenelU.TAsGenelCmp.DsKontrol
//   0x25bd0ec  AnaFormU.DovizKullan
//   0x25f0fe4  DmGenelU.KurHesaplaComp



void TK_KasaHrkF_KurlaCarp(int param_1)

{
  char cVar1;
  int iVar2;
  int iVar3;
  unkbyte10 in_ST0;
  unkbyte10 in_ST1;
  undefined8 uVar4;
  undefined2 uVar5;
  undefined8 uVar6;
  undefined2 uVar7;
  undefined4 uVar8;
  
  *(undefined1 *)(param_1 + 0x57c) = 1;
  cVar1 = TAsGenelCmp_DsKontrol(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x4b8),0);
  if (cVar1 != '\0') {
    cVar1 = AnaFormU_DovizKullan();
    if (cVar1 != '\0') {
      iVar2 = (**(code **)(**(int **)(param_1 + 0x4d8) + 100))();
      if (iVar2 == 1) {
        uVar8 = *(undefined4 *)(param_1 + 0x40c);
        (**(code **)(**(int **)(param_1 + 0x4e0) + 0x5c))();
        uVar6 = (undefined8)in_ST0;
        uVar7 = (undefined2)((unkuint10)in_ST0 >> 0x40);
        (**(code **)(**(int **)(param_1 + 0x4e4) + 0x5c))();
        uVar4 = (undefined8)in_ST1;
        uVar5 = (undefined2)((unkuint10)in_ST1 >> 0x40);
        iVar2 = (**(code **)(**(int **)(param_1 + 0x4e8) + 100))();
        iVar3 = (**(code **)(**(int **)(param_1 + 0x4e8) + 100))();
        DmGenelU_KurHesaplaComp(CONCAT31((int3)((uint)(iVar3 + -1) >> 8),iVar3 + -1 == 0),iVar2 == 0,
                     *(undefined4 *)(param_1 + 0x41c),uVar4,uVar5,uVar6,uVar7,uVar8);
      }
    }
  }
  *(undefined1 *)(param_1 + 0x57c) = 0;
  return;
}

