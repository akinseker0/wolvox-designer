// TK_DovizBurosu2F_KurlaCarp  entry=02496e6c  body=433 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x2496e6c  K_DovizBurosu2U.TK_DovizBurosu2F.KurlaCarp
//   0xb2a2a8  JvBaseEdits.TJvCustomNumEdit.GetValue
//   0xb2a340  JvBaseEdits.TJvCustomNumEdit.SetValue
//   0x17b56ac  AsGenelU.TAsGenelCmp.SayiYuvarla



void TK_DovizBurosu2F_KurlaCarp(int param_1)

{
  undefined4 uVar1;
  undefined4 extraout_ECX;
  undefined4 extraout_ECX_00;
  float10 in_ST0;
  float10 in_ST1;
  float10 in_ST2;
  float10 in_ST3;
  float10 in_ST4;
  float10 in_ST5;
  
  *(undefined1 *)(param_1 + 0x480) = 1;
  if (*(int *)(*(int *)(param_1 + 0x3d0) + 0x2a8) == 0) {
    TJvCustomNumEdit_GetValue(*(undefined4 *)(param_1 + 0x3c0));
    if (in_ST0 == (float10)0.0) {
      TJvCustomNumEdit_SetValue(*(undefined4 *)(param_1 + 0x3cc));
    }
    TJvCustomNumEdit_GetValue(*(undefined4 *)(param_1 + 0x3dc));
    if (in_ST1 != (float10)0.0) {
      in_ST2 = in_ST4;
      in_ST3 = in_ST5;
      TJvCustomNumEdit_GetValue(*(undefined4 *)(param_1 + 0x3c0));
      TJvCustomNumEdit_GetValue(*(undefined4 *)(param_1 + 0x3dc));
      TJvCustomNumEdit_SetValue(*(undefined4 *)(param_1 + 0x3cc));
    }
    TJvCustomNumEdit_GetValue(*(undefined4 *)(param_1 + 0x3cc));
    if ((float10)0.0 < in_ST2) {
      uVar1 = *(undefined4 *)(param_1 + 0x3cc);
      TJvCustomNumEdit_GetValue(uVar1);
      TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0,extraout_ECX,
                   SUB108((float10)*(short *)PTR_DAT_026cf5ec,0),
                   (short)((unkuint10)(float10)*(short *)PTR_DAT_026cf5ec >> 0x40),SUB104(in_ST3,0),
                   (int)((unkuint10)in_ST3 >> 0x20),(short)((unkuint10)in_ST3 >> 0x40));
      TJvCustomNumEdit_SetValue(uVar1);
    }
  }
  else {
    TJvCustomNumEdit_GetValue(*(undefined4 *)(param_1 + 0x3cc));
    if (in_ST0 == (float10)0.0) {
      TJvCustomNumEdit_SetValue(*(undefined4 *)(param_1 + 0x3c0));
    }
    TJvCustomNumEdit_GetValue(*(undefined4 *)(param_1 + 0x3cc));
    TJvCustomNumEdit_GetValue(*(undefined4 *)(param_1 + 0x3d8));
    TJvCustomNumEdit_SetValue(*(undefined4 *)(param_1 + 0x3c0));
    TJvCustomNumEdit_GetValue(*(undefined4 *)(param_1 + 0x3c0));
    if ((float10)0.0 < in_ST3) {
      uVar1 = *(undefined4 *)(param_1 + 0x3c0);
      TJvCustomNumEdit_GetValue(uVar1);
      TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0,extraout_ECX_00,
                   SUB108((float10)*(short *)PTR_DAT_026d0dd4,0),
                   (short)((unkuint10)(float10)*(short *)PTR_DAT_026d0dd4 >> 0x40),SUB104(in_ST4,0),
                   (int)((unkuint10)in_ST4 >> 0x20),(short)((unkuint10)in_ST4 >> 0x40));
      TJvCustomNumEdit_SetValue(uVar1);
    }
  }
  *(undefined1 *)(param_1 + 0x482) = 0;
  *(undefined1 *)(param_1 + 0x480) = 0;
  return;
}

