// TK_IskontoKistTanimF_GridAyarla  entry=021f4a5c  body=388 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x21f4a5c  K_IskontoKistTanimU.TK_IskontoKistTanimF.GridAyarla
//   0x17a8460  AsGenelU.TAsGenelCmp.GriddeAlanSaklaA
//   0x17a8388  AsGenelU.TAsGenelCmp.GriddeAlanSakla
//   0x4fbeb0  Controls.TControl.SetVisible



void TK_IskontoKistTanimF_GridAyarla(int param_1)

{
  undefined *puVar1;
  undefined4 uVar2;
  undefined4 uVar3;
  wchar_t *pwStack_34;
  undefined4 uStack_30;
  wchar_t *pwStack_2c;
  undefined4 uStack_28;
  wchar_t *pwStack_24;
  undefined4 uStack_20;
  wchar_t *pwStack_1c;
  undefined4 uStack_18;
  wchar_t *pwStack_14;
  wchar_t *pwStack_10;
  
  puVar1 = PTR_DAT_026cdad8;
  uStack_18 = 1;
  pwStack_1c = L"롐䯬ȟ䒉ࠤಸὌ褂⑄贌⑌謈謆ᒓ\x05\xe800㧃｛j莋Ә";
  pwStack_1c = (wchar_t *)(**(code **)(**(int **)(param_1 + 0x4d4) + 0xec))();
  pwStack_14 = L"STOKKODU";
  pwStack_10 = L"STOK_ADI";
  uStack_20 = 0x21f4a9d;
  TAsGenelCmp_GriddeAlanSaklaA(*(undefined4 *)puVar1,*(undefined4 *)(param_1 + 0x514),&pwStack_14);
  uStack_20 = 0;
  pwStack_24 = L"롐䰬ȟ䒉ဤ䲍ဤڋ鎋Ԕ";
  pwStack_24 = (wchar_t *)(**(code **)(**(int **)(param_1 + 0x4d8) + 0xec))();
  pwStack_14 = L"GRUBU";
  uStack_28 = 0x21f4ac8;
  TAsGenelCmp_GriddeAlanSaklaA(*(undefined4 *)puVar1,*(undefined4 *)(param_1 + 0x514),&pwStack_14);
  uStack_28 = 0;
  pwStack_2c = L"롐䱄ȟ䒉ဤ䲍ဤڋ鎋Ԕ";
  pwStack_2c = (wchar_t *)(**(code **)(**(int **)(param_1 + 0x4dc) + 0xec))();
  pwStack_1c = L"ARA_GRUBU";
  uStack_30 = 0x21f4af3;
  TAsGenelCmp_GriddeAlanSaklaA(*(undefined4 *)puVar1,*(undefined4 *)(param_1 + 0x514),&pwStack_1c);
  uStack_30 = 0;
  pwStack_34 = L"롐䱤ȟ䒉ဤ䲍ဤڋ鎋Ԕ";
  pwStack_34 = (wchar_t *)(**(code **)(**(int **)(param_1 + 0x4e0) + 0xec))();
  pwStack_24 = L"ALT_GRUBU";
  TAsGenelCmp_GriddeAlanSaklaA(*(undefined4 *)puVar1,*(undefined4 *)(param_1 + 0x514),&pwStack_24);
  uVar3 = 0;
  uVar2 = (**(code **)(**(int **)(param_1 + 0x4e4) + 0xec))();
  pwStack_2c = L"MARKA";
  TAsGenelCmp_GriddeAlanSaklaA(*(undefined4 *)puVar1,*(undefined4 *)(param_1 + 0x514),&pwStack_2c,uVar2,uVar3);
  uVar3 = 0;
  uVar2 = (**(code **)(**(int **)(param_1 + 0x4e8) + 0xec))();
  pwStack_34 = L"MODEL";
  TAsGenelCmp_GriddeAlanSaklaA(*(undefined4 *)puVar1,*(undefined4 *)(param_1 + 0x514),&pwStack_34,uVar2,uVar3);
  if (*(char *)(*(int *)(param_1 + 0x544) + 0x86) != '\0') {
    uVar2 = (**(code **)(**(int **)(param_1 + 0x4d4) + 0xec))();
    TAsGenelCmp_GriddeAlanSakla(*(undefined4 *)puVar1,*(undefined4 *)(param_1 + 0x514),L"VARYANT_KODU",uVar2);
  }
  uVar2 = (**(code **)(**(int **)(param_1 + 0x4d4) + 0xec))();
  TControl_SetVisible(*(undefined4 *)(param_1 + 0x508),uVar2);
  uVar2 = (**(code **)(**(int **)(param_1 + 0x4d4) + 0xec))();
  TControl_SetVisible(*(undefined4 *)(param_1 + 0x524),uVar2);
  return;
}

