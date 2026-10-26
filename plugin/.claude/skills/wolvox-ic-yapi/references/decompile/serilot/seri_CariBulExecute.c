// seri_CariBulExecute  entry=01e46424  body=317 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x61517c  DB.TDataSet.GetActive
//   0x24ed69c  Genel._
//   0x17af0d0  AsGenelU.TAsGenelCmp.MesajBilgi
//   0x17c3094  AsGenelU.TAsWolvoxGenelCmp.LisansKontrolGet
//   0x17af2b0  AsGenelU.TAsGenelCmp.MesajBilgiExit
//   0x24ed260  Genel.FormGosterModal
//   0x617ce8  DB.TDataSet.Edit
//   0x406a0c  System.TObject.Free
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x1e465f4  "Öncelikle stok kartı seçmelisiniz."
//   0x1e4657c  "Cari lisansınız olmadığı için cari aktarma yapılamaz."



void seri_CariBulExecute(int param_1)

{
  undefined *puVar1;
  char cVar2;
  uint uVar3;
  uint *in_FS_OFFSET;
  bool bVar4;
  undefined4 uVar5;
  undefined4 uVar6;
  uint uStack_24;
  uint uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_18 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  puStack_1c = &UNK_01e46561;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = (uint)&uStack_20;
  cVar2 = TDataSet_GetActive(*(undefined4 *)(param_1 + 0x3a8));
  if (cVar2 == '\0') {
    uStack_24 = *(uint *)(param_1 + 0x42c);
    Genel__(&UNK_01e465f4,&uStack_10);
    TAsGenelCmp_MesajBilgi(*(undefined4 *)PTR_DAT_026cdad8,uStack_10,
                 *(undefined2 *)(*(int *)PTR_DAT_026cdad8 + 0x6a));
  }
  else {
    uStack_24 = (uint)*(ushort *)(*(int *)PTR_DAT_026cdad8 + 0x6a);
    uVar6 = *(undefined4 *)(param_1 + 0x488);
    Genel__(&UNK_01e4657c,&uStack_8);
    uVar5 = uStack_8;
    uVar3 = TAsWolvoxGenelCmp_LisansKontrolGet(*(undefined4 *)PTR_DAT_026cdad8,1);
    TAsGenelCmp_MesajBilgiExit(*(undefined4 *)PTR_DAT_026cdad8,uVar3 ^ 1,uVar5,uVar6);
    Genel_FormGosterModal(&PTR_FUN_01ffcd34,PTR_DAT_026ce12c,0,0,0xffffffff,0);
    (**(code **)(**(int **)PTR_DAT_026ce12c + 0x110))();
    bVar4 = false;
    if (*(int *)(PTR_DAT_026cd740 + 4) == -1) {
      bVar4 = *(int *)PTR_DAT_026cd740 == -1;
    }
    if (!bVar4) {
      TDataSet_Edit(*(undefined4 *)(param_1 + 0x4ac));
      (**(code **)(**(int **)(*(int *)PTR_DAT_026ce12c + 0x3e0) + 0x74))
                (*(int **)(*(int *)PTR_DAT_026ce12c + 0x3e0),&uStack_c);
      (**(code **)(**(int **)(param_1 + 0x4c8) + 0xe4))(*(int **)(param_1 + 0x4c8),uStack_c);
    }
    uVar6 = *(undefined4 *)PTR_DAT_026ce12c;
    *(undefined4 *)PTR_DAT_026ce12c = 0;
    TObject_Free(uVar6);
  }
  puVar1 = puStack_1c;
  *in_FS_OFFSET = uStack_24;
  puStack_1c = &UNK_01e46568;
  uStack_20 = 0x1e46560;
  System__LStrArrayClr(&uStack_10,3,puVar1);
  return;
}

