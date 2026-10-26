// FBank_FindIBANNo  entry=021610dc  body=572 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x40867c  System.@LStrAddRef
//   0x409280  System.@UStrAsg
//   0x17b1b30  AsGenelU.TAsGenelCmp.QueryCreateT
//   0x41c4b4  SysUtils.QuotedStr
//   0x41ff84  SysUtils.Format
//   0x409764  System.@UStrCat3
//   0x17b7a34  AsGenelU.TAsGenelCmp.SQLCalistir2
//   0x6163b0  DB.TDataSet.FieldByName
//   0x41c2c0  SysUtils.Trim
//   0x406a0c  System.TObject.Free
// --- Referans verilen string'ler ---
//   0x2161450  "BLKODU"



/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FBank_FindIBANNo(undefined4 param_1,undefined4 param_2,undefined4 param_3,undefined4 *param_4,
                     int *param_5)

{
  undefined *puVar1;
  undefined4 uVar2;
  int *piVar3;
  int iVar4;
  int extraout_EDX;
  int extraout_EDX_00;
  int extraout_EDX_01;
  int extraout_EDX_02;
  undefined4 unaff_ESI;
  undefined4 unaff_EDI;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_58;
  undefined4 uStack_54;
  undefined4 uStack_50;
  undefined1 uStack_4c;
  undefined4 uStack_48;
  undefined4 uStack_44;
  undefined4 uStack_40;
  undefined4 *puStack_3c;
  undefined4 uStack_38;
  undefined4 uStack_34;
  undefined *puStack_30;
  undefined1 *puStack_2c;
  undefined4 uStack_28;
  undefined *puStack_24;
  undefined1 *puStack_20;
  
  iVar4 = 10;
  do {
    iVar4 = iVar4 + -1;
  } while (iVar4 != 0);
  LOCK();
  UNLOCK();
  puStack_20 = (undefined1 *)0x2161108;
  System__LStrAddRef(param_2);
  puStack_24 = &UNK_0216135c;
  uStack_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_28;
  _ImgDelayDescr_Module_Handle_00000000 = 0;
  *param_5 = 0;
  param_5[1] = 0;
  puStack_2c = (undefined1 *)0x2161134;
  puStack_20 = &stack0xfffffffc;
  System__UStrAsg(param_4,0);
  puStack_30 = &UNK_02161318;
  uStack_34 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_34;
  uStack_38 = 0;
  puStack_3c = (undefined4 *)0x2161155;
  puStack_2c = &stack0xfffffffc;
  uVar2 = TAsGenelCmp_QueryCreateT(*(undefined4 *)PTR_DAT_026ce67c,param_1,0);
  puStack_3c = (undefined4 *)&stack0xffffffe4;
  uStack_40 = 0x2161167;
  SysUtils_QuotedStr(param_2,&puStack_30);
  puStack_2c = puStack_30;
  uStack_28 = CONCAT31(uStack_28._1_3_,0x11);
  uStack_40 = 0x216117c;
  SysUtils_QuotedStr(param_2,&uStack_34);
  puStack_24 = (undefined *)uStack_34;
  puStack_20 = (undefined1 *)CONCAT31(puStack_20._1_3_,0x11);
  uStack_40 = 0x2161198;
  SysUtils_Format(L"BANKA_1_IBAN=%s OR BANKA_2_IBAN=%s",&puStack_2c,1);
  puStack_3c = (undefined4 *)0x21611a8;
  System__UStrCat3(&stack0xffffffe8,L"SELECT BLKODU, TICARI_UNVANI, ADI_SOYADI FROM CARI WHERE ",
               unaff_EDI);
  puStack_3c = (undefined4 *)0x21611ba;
  TAsGenelCmp_SQLCalistir2(*(undefined4 *)PTR_DAT_026ce67c,uVar2,unaff_ESI);
  puStack_3c = (undefined4 *)0x21611c7;
  piVar3 = (int *)TDataSet_FieldByName(uVar2,&UNK_02161450);
  puStack_3c = (undefined4 *)0x21611cc;
  iVar4 = (**(code **)(*piVar3 + 0x68))();
  if (extraout_EDX == 0) {
    if (iVar4 != 0) {
LAB_021611da:
      _ImgDelayDescr_Module_Handle_00000000 = 1;
      puStack_3c = (undefined4 *)0x21611ed;
      piVar3 = (int *)TDataSet_FieldByName(uVar2,&UNK_02161450);
      puStack_3c = (undefined4 *)0x21611f2;
      iVar4 = (**(code **)(*piVar3 + 0x68))();
      *param_5 = iVar4;
      param_5[1] = extraout_EDX_00;
      puStack_3c = (undefined4 *)0x2161204;
      piVar3 = (int *)TDataSet_FieldByName(uVar2,L"TICARI_UNVANI");
      puStack_3c = (undefined4 *)0x216120c;
      (**(code **)(*piVar3 + 0x74))(piVar3,&uStack_38);
      puStack_3c = (undefined4 *)0x2161216;
      System__UStrAsg(param_4,uStack_38);
      puStack_3c = (undefined4 *)0x2161220;
      SysUtils_Trim(*param_4,&puStack_3c);
      if (puStack_3c == (undefined4 *)0x0) {
        puStack_3c = (undefined4 *)0x2161233;
        piVar3 = (int *)TDataSet_FieldByName(uVar2,L"ADI_SOYADI");
        puStack_3c = (undefined4 *)0x216123b;
        (**(code **)(*piVar3 + 0x74))(piVar3,&uStack_40);
        puStack_3c = (undefined4 *)0x2161245;
        System__UStrAsg(param_4,uStack_40);
      }
    }
  }
  else if (0 < extraout_EDX) goto LAB_021611da;
  if (param_5[1] == 0) {
    if (*param_5 != 0) goto LAB_02161302;
  }
  else if (-1 < param_5[1]) goto LAB_02161302;
  puStack_3c = &uStack_48;
  uStack_40 = 0x216126b;
  SysUtils_QuotedStr(param_2,&uStack_54);
  uStack_50 = uStack_54;
  uStack_4c = 0x11;
  uStack_40 = 0x2161284;
  SysUtils_Format(L"IBAN_NO=%s",&uStack_50,0);
  puStack_3c = (undefined4 *)0x2161294;
  System__UStrCat3(&uStack_44,L"SELECT BLKODU, TANIMI FROM BANKA_HESAP WHERE ",uStack_48);
  puStack_3c = (undefined4 *)0x21612a6;
  TAsGenelCmp_SQLCalistir2(*(undefined4 *)PTR_DAT_026ce67c,uVar2,uStack_44);
  puStack_3c = (undefined4 *)0x21612b3;
  piVar3 = (int *)TDataSet_FieldByName(uVar2,&UNK_02161450);
  puStack_3c = (undefined4 *)0x21612b8;
  iVar4 = (**(code **)(*piVar3 + 0x68))();
  if (extraout_EDX_01 == 0) {
    if (iVar4 == 0) goto LAB_02161302;
  }
  else if (extraout_EDX_01 < 1) goto LAB_02161302;
  _ImgDelayDescr_Module_Handle_00000000 = 2;
  puStack_3c = (undefined4 *)0x21612d9;
  piVar3 = (int *)TDataSet_FieldByName(uVar2,&UNK_02161450);
  puStack_3c = (undefined4 *)0x21612de;
  iVar4 = (**(code **)(*piVar3 + 0x68))();
  *param_5 = iVar4;
  param_5[1] = extraout_EDX_02;
  puStack_3c = (undefined4 *)0x21612f0;
  piVar3 = (int *)TDataSet_FieldByName(uVar2,L"TANIMI");
  puStack_3c = (undefined4 *)0x21612f8;
  (**(code **)(*piVar3 + 0x74))(piVar3,&uStack_58);
  puStack_3c = (undefined4 *)0x2161302;
  System__UStrAsg(param_4,uStack_58);
LAB_02161302:
  puVar1 = puStack_30;
  *in_FS_OFFSET = uStack_38;
  puStack_30 = &UNK_0216131f;
  uStack_34 = 0x2161317;
  TObject_Free(uVar2,uStack_38,puVar1);
  return;
}

