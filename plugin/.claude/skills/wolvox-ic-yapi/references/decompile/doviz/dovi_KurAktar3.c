// TK_DovizBurosu2F_KurAktar3  entry=024977b0  body=526 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x24977b0  K_DovizBurosu2U.TK_DovizBurosu2F.KurAktar3
//   0xb2a340  JvBaseEdits.TJvCustomNumEdit.SetValue
//   0x71cad0  sToolEdit.TsCustomDateEdit.GetDate
//   0x4fbf90  Controls.TControl.GetText
//   0x25b85e0  AnaFormU.TAnaF.Doviz_BirimKontrol
//   0x24ed69c  Genel._
//   0x40d030  System.LoadResString
//   0x409848  System.@UStrCatN
//   0x17af0d0  AsGenelU.TAsGenelCmp.MesajBilgi
//   0x25b91c0  AnaFormU.TAnaF.Doviz_KurKontrol
//   0x17b60e0  AsGenelU.TAsGenelCmp.SetFocus
//   0x407e58  System.@LStrArrayClr
//   0x407e34  System.@LStrClr
// --- Referans verilen string'ler ---
//   0x2497a38  "Bu hareket için gerekli olan para birimi bulunamadı."
//   0x2497ab0  "\n"
//   0x24979dc  "Öncelikle işlem tarihini girmelisiniz."



void TK_DovizBurosu2F_KurAktar3(int param_1)

{
  undefined1 *puVar1;
  char cVar2;
  int iVar3;
  undefined4 *in_FS_OFFSET;
  float10 in_ST0;
  undefined4 uVar4;
  undefined *puVar5;
  undefined8 uVar6;
  undefined4 uStack_30;
  undefined *puStack_2c;
  undefined1 *puStack_28;
  undefined4 local_20;
  undefined4 local_1c;
  undefined4 local_18;
  undefined4 local_14;
  undefined4 local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_28 = &stack0xfffffffc;
  local_8 = 0;
  local_c = 0;
  local_10 = 0;
  local_14 = 0;
  local_18 = 0;
  local_1c = 0;
  local_20 = 0;
  puStack_2c = &DAT_024979be;
  uStack_30 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_30;
  iVar3 = (**(code **)(**(int **)(param_1 + 0x418) + 0xec))();
  if (iVar3 == -1) {
    TJvCustomNumEdit_SetValue(*(undefined4 *)(param_1 + 0x420));
    TJvCustomNumEdit_SetValue(*(undefined4 *)(param_1 + 0x428));
  }
  else {
    TsCustomDateEdit_GetDate(*(undefined4 *)(param_1 + 0x40c));
    if ((float10)0.0 < in_ST0) {
      TControl_GetText(*(undefined4 *)(param_1 + 0x418),&local_c);
      cVar2 = TAnaF_Doviz_BirimKontrol(*(undefined4 *)PTR_DAT_026d0c60,local_c,0);
      if (cVar2 == '\0') {
        TJvCustomNumEdit_SetValue(*(undefined4 *)(param_1 + 0x420));
        TJvCustomNumEdit_SetValue(*(undefined4 *)(param_1 + 0x428));
        uVar4 = *(undefined4 *)(param_1 + 0x418);
        Genel__(&DAT_02497a38,&local_18);
        uVar6 = CONCAT44(uVar4,local_18);
        puVar5 = &DAT_02497ab0;
        System_LoadResString(PTR_PTR_026ce000,&local_20);
        Genel__(local_20,&local_1c);
        uVar4 = local_1c;
        System__UStrCatN(&local_14,3);
        TAsGenelCmp_MesajBilgi(*(undefined4 *)PTR_DAT_026cdad8,local_14,
                     *(undefined2 *)(*(int *)PTR_DAT_026cdad8 + 0x6a),uVar4,puVar5,uVar6);
      }
      else {
        TsCustomDateEdit_GetDate(*(undefined4 *)(param_1 + 0x40c));
        TControl_GetText(*(undefined4 *)(param_1 + 0x418),&local_10);
        TAnaF_Doviz_KurKontrol(*(undefined4 *)PTR_DAT_026d0c60,local_10);
        TJvCustomNumEdit_SetValue(*(undefined4 *)(param_1 + 0x420));
        TJvCustomNumEdit_SetValue(*(undefined4 *)(param_1 + 0x428));
      }
    }
    else {
      TAsGenelCmp_SetFocus(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x40c));
      Genel__(&DAT_024979dc,&local_8);
      TAsGenelCmp_MesajBilgi(*(undefined4 *)PTR_DAT_026cdad8,local_8,
                   *(undefined2 *)(*(int *)PTR_DAT_026cdad8 + 0x6a));
      TJvCustomNumEdit_SetValue(*(undefined4 *)(param_1 + 0x420));
      TJvCustomNumEdit_SetValue(*(undefined4 *)(param_1 + 0x428));
    }
  }
  puVar1 = puStack_28;
  *in_FS_OFFSET = uStack_30;
  puStack_28 = &LAB_024979c5;
  puStack_2c = (undefined *)0x24979a8;
  System__LStrArrayClr(&local_20,4,puVar1);
  puStack_2c = (undefined *)0x24979b5;
  System__LStrArrayClr(&local_10,2);
  puStack_2c = (undefined *)0x24979bd;
  System__LStrClr(&local_8);
  return;
}

