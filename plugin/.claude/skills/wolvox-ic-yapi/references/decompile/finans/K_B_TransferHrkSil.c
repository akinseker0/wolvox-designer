// TK_BankaHrkF_TransferHrkSil  entry=01b96180  body=395 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1b96180  K_BankaHrkU.TK_BankaHrkF.TransferHrkSil
//   0x409764  System.@UStrCat3
//   0x41c4b4  SysUtils.QuotedStr
//   0x41ff84  SysUtils.Format
//   0x24ed69c  Genel._
//   0x17af25c  AsGenelU.TAsGenelCmp.MesajBilgiB
//   0x25f4728  DmGenelU.GMEntegrasyonYap
//   0x197c450  GMGenelU.GMYevmiyeFisSil
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x1b9641c  "Bu harekete bağlı transfer hareketi de silindi."
//   0x1b96488  "BH_"



void TK_BankaHrkF_TransferHrkSil(int param_1)

{
  undefined1 *puVar1;
  char cVar2;
  int iVar3;
  undefined4 unaff_EBX;
  undefined4 *in_FS_OFFSET;
  undefined4 local_4c;
  undefined4 local_48;
  undefined4 local_44;
  undefined4 local_40;
  undefined4 local_3c;
  undefined4 local_38;
  undefined4 local_34;
  undefined4 local_30;
  undefined4 local_2c;
  undefined4 local_28;
  undefined1 *local_24;
  undefined1 *local_20;
  undefined4 local_1c;
  undefined *local_18;
  undefined1 *local_14;
  undefined4 local_c;
  undefined4 local_8;
  
  local_14 = &stack0xfffffffc;
  iVar3 = 9;
  do {
    local_8 = 0;
    iVar3 = iVar3 + -1;
  } while (iVar3 != 0);
  local_18 = &DAT_01b9630b;
  local_1c = *in_FS_OFFSET;
  *in_FS_OFFSET = &local_1c;
  local_20 = (undefined1 *)0x1b961ae;
  (**(code **)(**(int **)(param_1 + 0x514) + 0x74))(*(int **)(param_1 + 0x514),&local_c);
  local_20 = (undefined1 *)0x1b961be;
  System__UStrCat3(&local_8,L"UPDATE BANKAHR SET SILINDI=1 WHERE BLKODU=",local_c);
  local_20 = (undefined1 *)0x1b961cc;
  (**(code **)(**(int **)(param_1 + 0x5c4) + 0x38))(*(int **)(param_1 + 0x5c4),local_8);
  local_20 = &stack0xfffffff0;
  local_24 = (undefined1 *)0x1b961de;
  (**(code **)(**(int **)(param_1 + 0x514) + 0x74))(*(int **)(param_1 + 0x514),&local_2c);
  local_24 = (undefined1 *)0x1b961ee;
  System__UStrCat3(&local_28,L"TRSMAS",local_2c);
  local_24 = (undefined1 *)0x1b961f9;
  SysUtils_QuotedStr(local_28,&local_24);
  local_20 = local_24;
  local_1c = CONCAT31(local_1c._1_3_,0x11);
  local_24 = (undefined1 *)0x1b96211;
  (**(code **)(**(int **)(param_1 + 0x4f0) + 0x74))(*(int **)(param_1 + 0x4f0),&local_38);
  local_24 = (undefined1 *)0x1b96221;
  System__UStrCat3(&local_34,L"TRSMAS",local_38);
  local_24 = (undefined1 *)0x1b9622c;
  SysUtils_QuotedStr(local_34,&local_30);
  local_18 = (undefined *)local_30;
  local_14 = (undefined1 *)CONCAT31(local_14._1_3_,0x11);
  local_24 = (undefined1 *)0x1b96248;
  SysUtils_Format(L"UPDATE BANKAHR SET SILINDI=1 WHERE BAG_NO IN (%s, %s)",&local_20,1);
  local_20 = (undefined1 *)0x1b96256;
  (**(code **)(**(int **)(param_1 + 0x5c4) + 0x38))(*(int **)(param_1 + 0x5c4),unaff_EBX);
  local_20 = (undefined1 *)0x1b96263;
  Genel__(&DAT_01b9641c,&local_3c);
  local_20 = (undefined1 *)0x1b96278;
  TAsGenelCmp_MesajBilgiB(*(undefined4 *)PTR_DAT_026cdad8,local_3c,*(undefined4 *)(param_1 + 0x3d8));
  local_20 = (undefined1 *)0x1b9627d;
  cVar2 = DmGenelU_GMEntegrasyonYap();
  if (cVar2 != '\0') {
    local_20 = (undefined1 *)0x1b96293;
    (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 0x274) + 0x44))();
    local_20 = (undefined1 *)0x1b962a1;
    (**(code **)(**(int **)(param_1 + 0x4f0) + 0x74))(*(int **)(param_1 + 0x4f0),&local_44);
    local_20 = (undefined1 *)0x1b962b1;
    System__UStrCat3(&local_40,&LAB_01b96488,local_44);
    local_20 = (undefined1 *)0x1b962bb;
    GMGenelU_GMYevmiyeFisSil(0,local_40);
    local_20 = (undefined1 *)0x1b962c9;
    (**(code **)(**(int **)(param_1 + 0x514) + 0x74))(*(int **)(param_1 + 0x514),&local_4c);
    local_20 = (undefined1 *)0x1b962d9;
    System__UStrCat3(&local_48,&LAB_01b96488,local_4c);
    local_20 = (undefined1 *)0x1b962e3;
    GMGenelU_GMYevmiyeFisSil(0,local_48);
  }
  puVar1 = local_14;
  *in_FS_OFFSET = local_1c;
  local_14 = &LAB_01b96312;
  local_18 = (undefined *)0x1b962fd;
  System__LStrArrayClr(&local_4c,0xb,puVar1);
  local_18 = (undefined *)0x1b9630a;
  System__LStrArrayClr(&stack0xfffffff0,3);
  return;
}

