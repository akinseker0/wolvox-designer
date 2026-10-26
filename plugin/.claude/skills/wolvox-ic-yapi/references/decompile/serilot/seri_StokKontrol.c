// TK_SeriNoF_StokKontrol  entry=01e45fac  body=213 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1e45fac  K_SeriNoU.TK_SeriNoF.StokKontrol
//   0x61517c  DB.TDataSet.GetActive
//   0x6163b0  DB.TDataSet.FieldByName
//   0x43a294  Variants.@VarFromInt
//   0x43f290  Variants.@VarCmpLT
//   0x40d030  System.LoadResString
//   0x24ed69c  Genel._
//   0x17af2b0  AsGenelU.TAsGenelCmp.MesajBilgiExit
//   0x407e58  System.@LStrArrayClr
//   0x40a20c  System.@FinalizeArray



void TK_SeriNoF_StokKontrol(int param_1,undefined4 param_2)

{
  undefined1 *puVar1;
  undefined4 uVar2;
  int *piVar3;
  int iVar4;
  undefined4 *in_FS_OFFSET;
  char cVar5;
  char cVar6;
  undefined1 *local_2c;
  undefined4 local_28;
  uint local_24;
  undefined1 *puStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  
  puStack_18 = &stack0xfffffffc;
  iVar4 = 5;
  do {
    iVar4 = iVar4 + -1;
  } while (iVar4 != 0);
  puStack_1c = &DAT_01e46081;
  puStack_20 = (undefined1 *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_20;
  local_24 = (uint)*(ushort *)(*(int *)PTR_DAT_026cdad8 + 0x6a);
  local_2c = (undefined1 *)0x1e45fe7;
  local_28 = param_2;
  uVar2 = TDataSet_GetActive(*(undefined4 *)(param_1 + 0x3a8));
  cVar6 = '\0';
  cVar5 = (char)uVar2 < '\0';
  if ((char)uVar2 != '\0') {
    local_2c = (undefined1 *)0x1e45ffb;
    piVar3 = (int *)TDataSet_FieldByName(*(undefined4 *)(param_1 + 0x3a8),L"BLKODU");
    local_2c = (undefined1 *)0x1e46006;
    (**(code **)(*piVar3 + 0x84))(piVar3,&stack0xffffffec);
    local_2c = &stack0xffffffec;
    Variants__VarFromInt(&local_24,1,1);
    puVar1 = local_2c;
    local_2c = (undefined1 *)0x1e46022;
    uVar2 = Variants__VarCmpLT(puVar1,&local_24);
    if (cVar6 == cVar5) {
      local_2c = (undefined1 *)0x0;
      goto LAB_01e4602a;
    }
  }
  local_2c = (undefined1 *)CONCAT31((int3)((uint)uVar2 >> 8),1);
LAB_01e4602a:
  System_LoadResString(PTR_PTR_026ce5b0,&local_2c);
  Genel__(local_2c,&local_28);
  puVar1 = local_2c;
  local_2c = (undefined1 *)0x1e46053;
  TAsGenelCmp_MesajBilgiExit(*(undefined4 *)PTR_DAT_026cdad8,puVar1,local_28);
  puVar1 = puStack_20;
  *in_FS_OFFSET = local_28;
  puStack_20 = &LAB_01e46088;
  local_24 = 0x1e4606d;
  System__LStrArrayClr(&local_2c,2,puVar1);
  local_24 = 0x1e46080;
  System__FinalizeArray(&local_24,&DAT_00401304,2);
  return;
}

