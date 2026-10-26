// TK_CariHrkF_KurlaCarp  entry=01ff1604  body=558 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1ff1604  K_CariHrkU.TK_CariHrkF.KurlaCarp
//   0x179a73c  AsGenelU.TAsGenelCmp.DsKontrol
//   0x25bd0ec  AnaFormU.DovizKullan
//   0x6163b0  DB.TDataSet.FieldByName
//   0x25f0fe4  DmGenelU.KurHesaplaComp
//   0x409a08  System.@UStrEqual
//   0x1ff1f6c  K_CariHrkU.TK_CariHrkF.GetFormDurumu
//   0xb2a2a8  JvBaseEdits.TJvCustomNumEdit.GetValue
//   0x17b56ac  AsGenelU.TAsGenelCmp.SayiYuvarla
//   0x407e58  System.@LStrArrayClr



void TK_CariHrkF_KurlaCarp(int param_1)

{
  undefined1 *puVar1;
  char cVar2;
  int *piVar3;
  int iVar4;
  int iVar5;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar6;
  unkbyte10 in_ST0;
  unkbyte10 in_ST1;
  float10 in_ST2;
  float10 in_ST3;
  float10 in_ST4;
  undefined4 uVar7;
  undefined4 uVar8;
  undefined2 uVar9;
  undefined2 uVar10;
  undefined4 uVar11;
  undefined2 uVar12;
  undefined2 uVar13;
  undefined4 uStack_34;
  undefined *puStack_30;
  undefined1 *puStack_2c;
  undefined4 local_1c;
  undefined4 local_18;
  undefined1 local_14 [16];
  
  puStack_2c = &stack0xfffffffc;
  local_18 = 0;
  local_1c = 0;
  puStack_30 = &DAT_01ff1832;
  uStack_34 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_34;
  *(undefined1 *)(param_1 + 0x758) = 1;
  cVar2 = TAsGenelCmp_DsKontrol(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x550),0);
  if (cVar2 != '\0') {
    cVar2 = AnaFormU_DovizKullan();
    if (cVar2 != '\0') {
      piVar3 = (int *)TDataSet_FieldByName(*(undefined4 *)(param_1 + 0x3d8),L"DOVIZ_KULLAN");
      iVar4 = (**(code **)(*piVar3 + 100))();
      if (iVar4 == 1) {
        iVar4 = (**(code **)(**(int **)(param_1 + 0x578) + 100))();
        if (iVar4 == 1) {
          uVar13 = (undefined2)*(undefined4 *)(param_1 + 0x438);
          (**(code **)(**(int **)(param_1 + 0x57c) + 0x5c))();
          uVar10 = (undefined2)in_ST0;
          uVar11 = (undefined4)((unkuint10)in_ST0 >> 0x20);
          uVar12 = (undefined2)((unkuint10)in_ST0 >> 0x40);
          (**(code **)(**(int **)(param_1 + 0x580) + 0x5c))();
          uVar7 = (undefined4)in_ST1;
          uVar8 = (undefined4)((unkuint10)in_ST1 >> 0x20);
          uVar9 = (undefined2)((unkuint10)in_ST1 >> 0x40);
          iVar4 = (**(code **)(**(int **)(param_1 + 0x58c) + 100))();
          iVar5 = (**(code **)(**(int **)(param_1 + 0x584) + 100))();
          DmGenelU_KurHesaplaComp(CONCAT31((int3)((uint)(iVar5 + -1) >> 8),iVar5 + -1 == 0),
                       CONCAT31((int3)((uint)(iVar4 + -1) >> 8),iVar4 + -1 == 0),
                       *(undefined4 *)(param_1 + 0x44c),uVar7,uVar8,uVar9,uVar10,uVar11,uVar12,
                       uVar13);
          iVar4 = (**(code **)(**(int **)(*(int *)PTR_DAT_026ccd80 + 0x638) + 100))();
          if (iVar4 == 1) {
            uVar6 = 1;
            local_14._8_2_ = 0x3fff;
            local_14._0_8_ = 0x8000000000000000;
            (**(code **)(**(int **)(param_1 + 0x588) + 0x74))(*(int **)(param_1 + 0x588),&local_18);
            uVar9 = (undefined2)local_18;
            (**(code **)(**(int **)(param_1 + 0x604) + 0x74))(*(int **)(param_1 + 0x604),&local_1c);
            System__UStrEqual(uVar9,local_1c);
            if (!(bool)uVar6) {
              (**(code **)(**(int **)(param_1 + 0x5fc) + 0x5c))();
              if (in_ST2 <= (float10)0.0) {
                local_14._0_10_ = ZEXT810(0);
              }
              else {
                (**(code **)(**(int **)(param_1 + 0x580) + 0x5c))();
                (**(code **)(**(int **)(param_1 + 0x5fc) + 0x5c))();
                local_14._0_10_ = (float10)(double)in_ST3 / in_ST4;
              }
            }
            cVar2 = TK_CariHrkF_GetFormDurumu(param_1);
            if (cVar2 == '\x01') {
              TJvCustomNumEdit_GetValue(*(undefined4 *)(param_1 + 0x438));
              TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
              (**(code **)(**(int **)(param_1 + 0x5f8) + 0xcc))();
            }
            else {
              TJvCustomNumEdit_GetValue(*(undefined4 *)(param_1 + 0x438));
              TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
              (**(code **)(**(int **)(param_1 + 0x5f4) + 0xcc))();
            }
          }
        }
      }
    }
  }
  puVar1 = puStack_2c;
  *(undefined1 *)(param_1 + 0x758) = 0;
  *in_FS_OFFSET = uStack_34;
  puStack_2c = &LAB_01ff1839;
  puStack_30 = (undefined *)0x1ff1831;
  System__LStrArrayClr(&local_1c,2,puVar1);
  return;
}

