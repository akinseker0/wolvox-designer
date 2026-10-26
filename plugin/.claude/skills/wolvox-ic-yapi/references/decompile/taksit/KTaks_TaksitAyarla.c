// KTaks_TaksitAyarla  entry=01be40ec  body=648 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0xb2a2a8  JvBaseEdits.TJvCustomNumEdit.GetValue
//   0xb2a340  JvBaseEdits.TJvCustomNumEdit.SetValue
//   0x17b56ac  AsGenelU.TAsGenelCmp.SayiYuvarla



void KTaks_TaksitAyarla(int param_1)

{
  int iVar1;
  undefined4 extraout_ECX;
  undefined4 extraout_ECX_00;
  undefined4 extraout_ECX_01;
  undefined4 extraout_ECX_02;
  ushort uVar2;
  float10 in_ST0;
  float10 fVar3;
  float10 fVar4;
  float10 fVar5;
  float10 fVar6;
  float10 in_ST1;
  float10 fVar7;
  float10 fVar8;
  float10 in_ST2;
  float10 in_ST3;
  float10 in_ST5;
  unkbyte10 in_ST6;
  float10 in_ST7;
  undefined8 uVar9;
  undefined2 uVar10;
  undefined4 uVar11;
  undefined4 uVar12;
  undefined4 uVar13;
  undefined2 uVar14;
  undefined2 uStack_5a;
  undefined2 uVar15;
  
  if (*(int *)(param_1 + 0x520) != 0) {
    TJvCustomNumEdit_GetValue(*(undefined4 *)(param_1 + 0x3c0));
    if (in_ST0 <= (float10)0.0) {
      TJvCustomNumEdit_SetValue(*(undefined4 *)(param_1 + 0x3b8));
      TJvCustomNumEdit_SetValue(*(undefined4 *)(param_1 + 0x3bc));
    }
    else {
      fVar8 = in_ST7;
      iVar1 = (**(code **)(**(int **)(*(int *)(param_1 + 0x520) + 0x4a4) + 100))();
      if (iVar1 == 1) {
        uVar2 = *(ushort *)PTR_DAT_026d0dd4;
      }
      else {
        uVar2 = *(ushort *)PTR_DAT_026cf5ec;
      }
      TJvCustomNumEdit_SetValue(*(undefined4 *)(param_1 + 0x3bc));
      TJvCustomNumEdit_GetValue(*(undefined4 *)(param_1 + 0x3b0));
      TJvCustomNumEdit_GetValue(*(undefined4 *)(param_1 + 0x3f0));
      fVar7 = fVar8;
      TJvCustomNumEdit_GetValue(*(undefined4 *)(param_1 + 0x3c0));
      in_ST3 = (in_ST1 - in_ST2) / in_ST3;
      fVar3 = (float10)uVar2;
      fVar4 = fVar7;
      TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,1,extraout_ECX,SUB104(fVar3,0),
                   (int)((unkuint10)fVar3 >> 0x20),(short)((unkuint10)fVar3 >> 0x40),
                   SUB104(in_ST3,0),(int)((unkuint10)in_ST3 >> 0x20),
                   (short)((unkuint10)in_ST3 >> 0x40));
      fVar3 = fVar4;
      TJvCustomNumEdit_SetValue(*(undefined4 *)(param_1 + 0x3b8));
      TJvCustomNumEdit_GetValue(*(undefined4 *)(param_1 + 0x3b4));
      if (in_ST5 <= (float10)0.0) {
        TJvCustomNumEdit_GetValue(*(undefined4 *)(param_1 + 0x3b0));
        TJvCustomNumEdit_GetValue(*(undefined4 *)(param_1 + 0x3b8));
        TJvCustomNumEdit_GetValue(*(undefined4 *)(param_1 + 0x3c0));
        TJvCustomNumEdit_GetValue(*(undefined4 *)(param_1 + 0x3f0));
        TJvCustomNumEdit_SetValue(*(undefined4 *)(param_1 + 0x3bc));
      }
      else {
        uVar13 = *(undefined4 *)(param_1 + 0x3b8);
        fVar5 = fVar3;
        TJvCustomNumEdit_GetValue(uVar13);
        uVar11 = (undefined4)in_ST6;
        uVar12 = (undefined4)((unkuint10)in_ST6 >> 0x20);
        uVar10 = (undefined2)((unkuint10)in_ST6 >> 0x40);
        TJvCustomNumEdit_GetValue(*(undefined4 *)(param_1 + 0x3b4));
        fVar6 = fVar5;
        TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0,extraout_ECX_00,0,0,0,
                     SUB102((float10)CONCAT28(uVar10,CONCAT44(uVar12,uVar11)) / in_ST7,0));
        uVar11 = SUB104(fVar8,0);
        uVar12 = (undefined4)((unkuint10)fVar8 >> 0x20);
        uVar10 = (undefined2)((unkuint10)fVar8 >> 0x40);
        TJvCustomNumEdit_GetValue(*(undefined4 *)(param_1 + 0x3b4));
        fVar7 = (float10)CONCAT28(uVar10,CONCAT44(uVar12,uVar11)) * fVar7;
        TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0,extraout_ECX_01,(float10)uVar2,
                     SUB108(fVar7,0),(short)((unkuint10)fVar7 >> 0x40));
        TJvCustomNumEdit_SetValue(uVar13);
        TJvCustomNumEdit_GetValue(*(undefined4 *)(param_1 + 0x3b0));
        TJvCustomNumEdit_GetValue(*(undefined4 *)(param_1 + 0x3f0));
        uVar9 = SUB108(fVar4 - fVar3,0);
        uVar10 = (undefined2)((unkuint10)(fVar4 - fVar3) >> 0x40);
        TJvCustomNumEdit_GetValue(*(undefined4 *)(param_1 + 0x3b8));
        uVar13 = SUB104(fVar5,0);
        uVar14 = (undefined2)((unkuint10)fVar5 >> 0x20);
        uStack_5a = (undefined2)((unkuint10)fVar5 >> 0x30);
        uVar15 = (undefined2)((unkuint10)fVar5 >> 0x40);
        TJvCustomNumEdit_GetValue(*(undefined4 *)(param_1 + 0x3c0));
        fVar8 = (float10)CONCAT28(uVar10,uVar9) -
                (float10)CONCAT28(uVar15,CONCAT26(uStack_5a,CONCAT24(uVar14,uVar13))) * fVar6;
        TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0,extraout_ECX_02,SUB108((float10)uVar2,0),
                     (short)((unkuint10)(float10)uVar2 >> 0x40),SUB108(fVar8,0),
                     (short)((unkuint10)fVar8 >> 0x40));
        TJvCustomNumEdit_SetValue(*(undefined4 *)(param_1 + 0x3bc));
      }
    }
  }
  return;
}

