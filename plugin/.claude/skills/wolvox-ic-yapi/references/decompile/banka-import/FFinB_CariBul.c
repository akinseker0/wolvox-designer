// FFinB_CariBul  entry=0209842c  body=333 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x24ed260  Genel.FormGosterModal
//   0xb56094  sGroupBox.TsRadioGroup.SetItemIndex
//   0x4fbeb0  Controls.TControl.SetVisible
//   0x25d5034  AnaFormU.GetSubeKodu
//   0x409280  System.@UStrAsg
//   0x406a0c  System.TObject.Free
//   0x407e34  System.@LStrClr



void FFinB_CariBul(void)

{
  undefined *puVar1;
  undefined *puVar2;
  undefined4 uVar3;
  int *in_FS_OFFSET;
  undefined4 *puVar4;
  wchar_t *pwVar5;
  undefined *puStack_1c;
  undefined *puStack_18;
  undefined1 *puStack_14;
  undefined4 uStack_8;
  
  puVar2 = PTR_DAT_026ce12c;
  puStack_14 = &stack0xfffffffc;
  uStack_8 = 0;
  puStack_18 = &UNK_02098579;
  puStack_1c = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = (int)&puStack_1c;
  Genel_FormGosterModal(&PTR_FUN_01ffcd34,puVar2,0,0,0xffffffff,0);
  *(undefined1 *)(*(int *)puVar2 + 0x760) = 0;
  *(undefined1 *)(*(int *)puVar2 + 0x75f) = 0;
  *(undefined1 *)(*(int *)puVar2 + 0x775) = 0;
  *(undefined1 *)(*(int *)puVar2 + 0x761) = 0;
  TsRadioGroup_SetItemIndex(*(undefined4 *)(*(int *)puVar2 + 0x430),0);
  TControl_SetVisible(*(undefined4 *)(*(int *)puVar2 + 0x430),0);
  (**(code **)(**(int **)(*(int *)puVar2 + 0x744) + 0x158))
            (*(int **)(*(int *)puVar2 + 0x744),&UNK_02098594);
  TControl_SetVisible(*(undefined4 *)(*(int *)puVar2 + 0x744),0);
  pwVar5 = L"SUBE_KODU";
  puVar4 = &uStack_8;
  uVar3 = (**(code **)(**(int **)(*(int *)(*(int *)(*(int *)PTR_DAT_026d0c60 + 0x690) + 0xd8) +
                                 0x18c) + 100))();
  AnaFormU_GetSubeKodu(uVar3,0,*(undefined4 *)(*(int *)(*(int *)PTR_DAT_026d0c60 + 0x690) + 0x88),puVar4,
               pwVar5);
  System__UStrAsg(*(int *)puVar2 + 0x770,uStack_8);
  *(bool *)(*(int *)puVar2 + 0x774) = *(int *)(*(int *)puVar2 + 0x770) == 0;
  puVar1 = PTR_DAT_026cd740;
  *(undefined4 *)PTR_DAT_026cd740 = 0;
  *(undefined4 *)(puVar1 + 4) = 0;
  (**(code **)(**(int **)puVar2 + 0x110))();
  uVar3 = *(undefined4 *)puVar2;
  *(undefined4 *)puVar2 = 0;
  TObject_Free(uVar3);
  puVar1 = puStack_1c;
  *in_FS_OFFSET = (int)puVar4;
  puStack_1c = &UNK_02098580;
  System__LStrClr(&uStack_8,puVar4,puVar1);
  return;
}

