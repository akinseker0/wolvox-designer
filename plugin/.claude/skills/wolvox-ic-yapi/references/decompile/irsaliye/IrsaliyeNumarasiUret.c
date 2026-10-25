// irs_IrsaliyeNumarasiUret  entry=01a4313c  body=545 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1e1ad14  K_IrsaliyeU.TK_IrsaliyeF.GidenIrsaliyeMi
//   0x25fab10  DmGenelU.NumaraUret2
//   0x1e1ad30  K_IrsaliyeU.TK_IrsaliyeF.GidenIrsaliyeMi2
//   0x1e1a8e8  K_IrsaliyeU.TK_IrsaliyeF.GetFormDurumu
//   0x409a08  System.@UStrEqual
//   0x409278  System.@UStrArrayClr



/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void irs_IrsaliyeNumarasiUret(undefined4 param_1,int param_2)

{
  undefined1 *puVar1;
  char cVar2;
  int iVar3;
  undefined4 uVar4;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar5;
  undefined4 uStack_34;
  undefined *puStack_30;
  undefined1 *puStack_2c;
  undefined4 uStack_24;
  undefined4 uStack_20;
  undefined4 uStack_1c;
  undefined4 uStack_18;
  undefined4 uStack_14;
  undefined4 uStack_10;
  int iStack_c;
  undefined4 uStack_8;
  
  puStack_2c = &stack0xfffffffc;
  uStack_8 = 0;
  iStack_c = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  uStack_18 = 0;
  uStack_1c = 0;
  uStack_20 = 0;
  uStack_24 = 0;
  puStack_30 = &UNK_01a4335d;
  uStack_34 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_34;
  puVar1 = &stack0xfffffffc;
  if (*(char *)(*(int *)(param_2 + 0x9b0) + 0xa1) == '\x03') {
    (**(code **)(**(int **)(param_2 + 0x9f0) + 0x74))(*(int **)(param_2 + 0x9f0),&iStack_c);
    puVar1 = puStack_2c;
    if (iStack_c == 0) {
      (**(code **)(**(int **)(param_2 + 0x9f0) + 0x74))(*(int **)(param_2 + 0x9f0),&uStack_8);
      cVar2 = TK_IrsaliyeF_GidenIrsaliyeMi(param_2);
      if (cVar2 == '\0') {
        iVar3 = (**(code **)(**(int **)(*_DAT_026ccd80 + 0x410) + 100))();
        uVar5 = iVar3 == 1;
        if ((bool)uVar5) {
          DmGenelU_NumaraUret2(*(undefined4 *)(*_DAT_026ccd80 + 0x60),0x17,
                          *(undefined4 *)(param_2 + 0x9f0),0);
        }
      }
      else {
        iVar3 = (**(code **)(**(int **)(*_DAT_026ccd80 + 0x3b4) + 100))();
        if (iVar3 == 1) {
          iVar3 = (**(code **)(**(int **)(param_2 + 0x1058) + 100))();
          if (iVar3 == 1) {
            (**(code **)(**(int **)(param_2 + 0xfb8) + 0x74))(*(int **)(param_2 + 0xfb8),&uStack_10)
            ;
            DmGenelU_NumaraUret2(*(undefined4 *)(*_DAT_026ccd80 + 0x60),0x2d,
                            *(undefined4 *)(param_2 + 0x9f0),uStack_10);
            (**(code **)(**(int **)(*_DAT_026ccd80 + 0xa0) + 0x74))
                      (*(int **)(*_DAT_026ccd80 + 0xa0),&uStack_14);
            (**(code **)(**(int **)(param_2 + 0x1060) + 0xe4))
                      (*(int **)(param_2 + 0x1060),uStack_14);
            (**(code **)(**(int **)(*_DAT_026ccd80 + 0xbb0) + 0x74))
                      (*(int **)(*_DAT_026ccd80 + 0xbb0),&uStack_18);
            (**(code **)(**(int **)(param_2 + 0x105c) + 0xe4))
                      (*(int **)(param_2 + 0x105c),uStack_18);
          }
          else {
            cVar2 = TK_IrsaliyeF_GidenIrsaliyeMi2(param_2);
            if (cVar2 == '\0') {
              cVar2 = TK_IrsaliyeF_GetFormDurumu(param_2);
              if (cVar2 == '\x03') {
                DmGenelU_NumaraUret2(*(undefined4 *)(*_DAT_026ccd80 + 0x60),0x18,
                                *(undefined4 *)(param_2 + 0x9f0),0);
              }
            }
            else {
              (**(code **)(**(int **)(param_2 + 0xfb8) + 0x74))
                        (*(int **)(param_2 + 0xfb8),&uStack_1c);
              DmGenelU_NumaraUret2(*(undefined4 *)(*_DAT_026ccd80 + 0x60),0x16,
                              *(undefined4 *)(param_2 + 0x9f0),uStack_1c);
            }
          }
        }
        iVar3 = (**(code **)(**(int **)(param_2 + 0x9b8) + 100))();
        uVar5 = true;
        if ((iVar3 == 1) || (uVar5 = iVar3 == 4, (bool)uVar5)) {
          (**(code **)(**(int **)(*_DAT_026ccd80 + 0x9fc) + 0x74))
                    (*(int **)(*_DAT_026ccd80 + 0x9fc),&uStack_20);
          (**(code **)(**(int **)(param_2 + 0xfb8) + 0xe4))(*(int **)(param_2 + 0xfb8),uStack_20);
        }
      }
      (**(code **)(**(int **)(param_2 + 0x9f0) + 0x74))(*(int **)(param_2 + 0x9f0),&uStack_24);
      System__UStrEqual(uStack_8,uStack_24);
      puVar1 = puStack_2c;
      if (!(bool)uVar5) {
        uVar4 = (**(code **)(**(int **)(*_DAT_026ccd80 + 0x88) + 100))();
        (**(code **)(**(int **)(param_2 + 0x110c) + 0xd4))(*(int **)(param_2 + 0x110c),uVar4);
        puVar1 = puStack_2c;
      }
    }
  }
  puStack_2c = puVar1;
  puVar1 = puStack_2c;
  *in_FS_OFFSET = uStack_34;
  puStack_2c = &UNK_01a43364;
  puStack_30 = (undefined *)0x1a4335c;
  System__UStrArrayClr(&uStack_24,8,puVar1);
  return;
}

