// TK_DovizBurosuF_HareketAc  entry=019f53fc  body=991 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x19f53fc  K_DovizBurosuU.TK_DovizBurosuF.HareketAc
//   0x24ed260  Genel.FormGosterModal
//   0x43a3dc  Variants.@VarFromInt64
//   0x1798c80  AsGenelU.TAsGenelCmp.DataSetAcInt
//   0x17af0d0  AsGenelU.TAsGenelCmp.MesajBilgi
//   0x4fbeb0  Controls.TControl.SetVisible
//   0x5199c4  ActnList.TCustomAction.SetVisible
//   0x5196b8  ActnList.TCustomAction.SetEnabled
//   0x6163b0  DB.TDataSet.FieldByName
//   0xb2a340  JvBaseEdits.TJvCustomNumEdit.SetValue
//   0x4fbfc8  Controls.TControl.SetText
//   0x71cba4  sToolEdit.TsCustomDateEdit.SetDate
//   0xb56094  sGroupBox.TsRadioGroup.SetItemIndex
//   0x5aa468  Mask.TCustomMaskEdit.SetText
//   0x406a0c  System.TObject.Free
// --- Referans verilen string'ler ---
//   0x19f5a88  "Döviz Bürosu hareket kaydı bulunamadı"



/* WARNING: Type propagation algorithm not settling */

void TK_DovizBurosuF_HareketAc(void)

{
  double dVar1;
  int iVar2;
  undefined1 *puVar3;
  char cVar4;
  int *piVar5;
  undefined4 uVar6;
  int iVar7;
  undefined2 extraout_var;
  int *in_FS_OFFSET;
  byte bVar8;
  unkbyte10 in_ST0;
  unkbyte10 in_ST1;
  float10 in_ST2;
  undefined4 in_stack_00000004;
  int in_stack_00000008;
  undefined4 auStack_1808 [1522];
  undefined2 local_40;
  undefined2 uStack_3e;
  undefined4 local_3c;
  int local_38;
  undefined4 local_34;
  undefined1 *local_30;
  undefined *local_2c;
  undefined1 *apuStack_28 [4];
  int *local_c;
  undefined4 uStack_8;
  
  bVar8 = 0;
  apuStack_28[3] = &stack0xfffffffc;
  iVar7 = 8;
  do {
    uStack_8 = 0;
    iVar7 = iVar7 + -1;
  } while (iVar7 != 0);
  apuStack_28[2] = &DAT_019f5805;
  apuStack_28[1] = (undefined1 *)*in_FS_OFFSET;
  *in_FS_OFFSET = (int)(apuStack_28 + 1);
  apuStack_28[0] = (undefined1 *)0x0;
  local_2c = (undefined *)0xffffffff;
  local_30 = (undefined1 *)0x0;
  local_34 = 0x19f5431;
  Genel_FormGosterModal(&PTR_FUN_019f3108,&local_c,0);
  local_2c = &DAT_019f57db;
  local_30 = (undefined1 *)*in_FS_OFFSET;
  *in_FS_OFFSET = (int)&local_30;
  local_34 = 0;
  local_38 = in_stack_00000008;
  local_3c = in_stack_00000004;
  local_40 = 0x5451;
  uStack_3e = 0x19f;
  apuStack_28[0] = &stack0xfffffffc;
  Variants__VarFromInt64(&local_2c);
  apuStack_28[3] = local_2c;
  *(undefined1 **)(&stack0xffffffe8 + (uint)bVar8 * -8) = apuStack_28[(uint)bVar8 * -2];
  *(undefined1 **)(&stack0xffffffec + (uint)bVar8 * -8 + (uint)bVar8 * -8) =
       apuStack_28[(uint)bVar8 * 0xfffffffe + (uint)bVar8 * 0xfffffffe + 1];
  *(undefined1 **)
   ((int)(&stack0xffffffec + (uint)bVar8 * -8 + (uint)bVar8 * -8) + ((uint)bVar8 * -2 + 1) * 4) =
       (apuStack_28 + (uint)bVar8 * 0xfffffffe + (uint)bVar8 * 0xfffffffe + 1)[(uint)bVar8 * -2 + 1]
  ;
  local_38 = 0x19f5473;
  cVar4 = TAsGenelCmp_DataSetAcInt(*(undefined4 *)PTR_DAT_026cdad8,local_c[0x140],apuStack_28 + 3);
  if (cVar4 == '\0') {
    local_38 = 0;
    local_3c = 0x19f57c0;
    TAsGenelCmp_MesajBilgi(*(undefined4 *)PTR_DAT_026cdad8,&DAT_019f5a88,CONCAT22(extraout_var,1));
  }
  else {
    iVar7 = local_c[0x140];
    local_38 = 0x19f5494;
    TControl_SetVisible(local_c[0x141],1);
    iVar2 = local_c[0xec];
    *(undefined4 *)(iVar2 + 0x110) = 0;
    *(undefined4 *)(iVar2 + 0x114) = 0;
    local_38 = 0;
    local_3c = 0;
    local_40 = 0x54bd;
    uStack_3e = 0x19f;
    (**(code **)(*(int *)local_c[0x111] + 0x38))();
    *(undefined1 *)(local_c + 0x142) = 1;
    local_40 = 0x54d7;
    uStack_3e = 0x19f;
    TCustomAction_SetVisible(local_c[0x111],0);
    local_40 = 0x54e7;
    uStack_3e = 0x19f;
    TCustomAction_SetEnabled(local_c[0x111],0);
    local_40 = 0x54f7;
    uStack_3e = 0x19f;
    TCustomAction_SetVisible(local_c[0x112],0);
    local_40 = 0x5507;
    uStack_3e = 0x19f;
    TCustomAction_SetEnabled(local_c[0x112],0);
    local_40 = 0x5517;
    uStack_3e = 0x19f;
    TCustomAction_SetEnabled(local_c[0x132],0);
    local_40 = 0x5527;
    uStack_3e = 0x19f;
    TCustomAction_SetVisible(local_c[0x132],0);
    local_40 = 0x5537;
    uStack_3e = 0x19f;
    TControl_SetVisible(local_c[0x10a],0);
    local_40 = 0x5547;
    uStack_3e = 0x19f;
    TControl_SetVisible(local_c[0xee],0);
    local_40 = 0x5553;
    uStack_3e = 0x19f;
    piVar5 = (int *)TDataSet_FieldByName(iVar7,L"DOVIZ_ALIS");
    local_40 = 0x5558;
    uStack_3e = 0x19f;
    (**(code **)(*piVar5 + 0x5c))();
    auStack_1808[0x5f1] = (undefined4)((unkuint10)in_ST0 >> 0x20);
    local_40 = (undefined2)((unkuint10)in_ST0 >> 0x40);
    TJvCustomNumEdit_SetValue(local_c[0xf5]);
    local_40 = 0x5579;
    uStack_3e = 0x19f;
    piVar5 = (int *)TDataSet_FieldByName(iVar7,L"DOVIZ_SATIS");
    local_40 = 0x557e;
    uStack_3e = 0x19f;
    (**(code **)(*piVar5 + 0x5c))();
    auStack_1808[0x5f1] = (undefined4)((unkuint10)in_ST1 >> 0x20);
    local_40 = (undefined2)((unkuint10)in_ST1 >> 0x40);
    TJvCustomNumEdit_SetValue(local_c[0xf7]);
    local_40 = 0x559f;
    uStack_3e = 0x19f;
    piVar5 = (int *)TDataSet_FieldByName(iVar7,L"CIKAN_KASA");
    local_40 = 0x55a7;
    uStack_3e = 0x19f;
    (**(code **)(*piVar5 + 0x74))(piVar5,&local_30);
    local_40 = 0x55b8;
    uStack_3e = 0x19f;
    TControl_SetText(local_c[0xf1],local_30);
    local_40 = 0x55c4;
    uStack_3e = 0x19f;
    piVar5 = (int *)TDataSet_FieldByName(iVar7,L"GIREN_KASA");
    local_40 = 0x55cc;
    uStack_3e = 0x19f;
    (**(code **)(*piVar5 + 0x74))(piVar5,&local_34);
    local_40 = 0x55dd;
    uStack_3e = 0x19f;
    TControl_SetText(local_c[0xf2],local_34);
    local_40 = 0x55e9;
    uStack_3e = 0x19f;
    piVar5 = (int *)TDataSet_FieldByName(iVar7,L"ISLEM_TARIHI");
    local_40 = 0x55ee;
    uStack_3e = 0x19f;
    (**(code **)(*piVar5 + 0x54))();
    dVar1 = (double)in_ST2;
    auStack_1808[0x5f1] = SUB84(dVar1,0);
    local_40 = (undefined2)((ulonglong)dVar1 >> 0x20);
    uStack_3e = (undefined2)((ulonglong)dVar1 >> 0x30);
    TsCustomDateEdit_SetDate(local_c[0xed]);
    piVar5 = (int *)TDataSet_FieldByName(iVar7,L"DOVIZ_TUTARI");
    (**(code **)(*piVar5 + 0x5c))();
    TJvCustomNumEdit_SetValue(local_c[0xeb]);
    piVar5 = (int *)TDataSet_FieldByName(iVar7,L"DOVIZ_BIRIMI");
    (**(code **)(*piVar5 + 0x74))(piVar5,&local_38);
    TControl_SetText(local_c[0xf4],local_38);
    piVar5 = (int *)TDataSet_FieldByName(iVar7,L"KPB_TUTARI");
    (**(code **)(*piVar5 + 0x5c))();
    TJvCustomNumEdit_SetValue(local_c[0xfd]);
    piVar5 = (int *)TDataSet_FieldByName(iVar7,L"YUVARLAMA_TUTARI");
    (**(code **)(*piVar5 + 0x5c))();
    TJvCustomNumEdit_SetValue(local_c[0xff]);
    piVar5 = (int *)TDataSet_FieldByName(iVar7,L"ALINACAK_TUTAR");
    (**(code **)(*piVar5 + 0x5c))();
    TJvCustomNumEdit_SetValue(local_c[0x101]);
    piVar5 = (int *)TDataSet_FieldByName(iVar7,L"ALINAN_TUTAR");
    (**(code **)(*piVar5 + 0x5c))();
    TJvCustomNumEdit_SetValue(local_c[0x105]);
    piVar5 = (int *)TDataSet_FieldByName(iVar7,L"PARA_USTU");
    (**(code **)(*piVar5 + 0x5c))();
    TJvCustomNumEdit_SetValue(local_c[0xfd]);
    piVar5 = (int *)TDataSet_FieldByName(iVar7,L"TUTAR_TURU");
    uVar6 = (**(code **)(*piVar5 + 100))();
    TsRadioGroup_SetItemIndex(local_c[0xec],uVar6);
    piVar5 = (int *)TDataSet_FieldByName(iVar7,L"CARIKODU");
    (**(code **)(*piVar5 + 0x74))(piVar5,&local_3c);
    TCustomMaskEdit_SetText(local_c[0x12d],local_3c);
    piVar5 = (int *)TDataSet_FieldByName(iVar7,L"ADI_SOYADI");
    (**(code **)(*piVar5 + 0x74))(piVar5,&local_40);
    TControl_SetText(local_c[0x12f],CONCAT22(uStack_3e,local_40));
    piVar5 = (int *)TDataSet_FieldByName(iVar7,L"TICARI_UNVANI");
    (**(code **)(*piVar5 + 0x74))(piVar5,auStack_1808 + 0x5f1);
    TControl_SetText(local_c[0x131],auStack_1808[0x5f1]);
    (**(code **)(*local_c + 0x110))();
  }
  piVar5 = local_c;
  puVar3 = local_30;
  *in_FS_OFFSET = local_38;
  local_30 = &LAB_019f57e2;
  local_c = (int *)0x0;
  local_34 = 0x19f57da;
  TObject_Free(piVar5,0,puVar3);
  return;
}

