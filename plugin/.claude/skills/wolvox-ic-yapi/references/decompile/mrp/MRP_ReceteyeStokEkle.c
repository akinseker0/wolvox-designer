// TK_MRPEmirleriF_ReceteyeStokEkle  entry=01c434e0  body=739 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1c434e0  K_MRPEmirleriU.TK_MRPEmirleriF.ReceteyeStokEkle
//   0x6163b0  DB.TDataSet.FieldByName
//   0x24ed69c  Genel._
//   0x17af43c  AsGenelU.TAsGenelCmp.MesajBilgiExitF
//   0x1c430b8  K_MRPEmirleriU.StokOncedenEklenmisMi
//   0x617d7c  DB.TDataSet.Insert
//   0x617ce8  DB.TDataSet.Edit
//   0x1c61960  K_MRPEmirleriU.TK_MRPEmirleriF.StoktanUrunAktar
//   0x1c432f0  K_MRPEmirleriU.AddTree
//   0x540874  ComCtrls.TCustomTreeView.FullExpand
//   0x43a3dc  Variants.@VarFromInt64
//   0x179a894  AsGenelU.TAsGenelCmp.DsLocate
//   0x17af25c  AsGenelU.TAsGenelCmp.MesajBilgiB
//   0x434f1c  Variants.@VarClr
//   0x407e58  System.@LStrArrayClr
// --- Referans verilen string'ler ---
//   0x1c437fc  "Aynı ürünü alt alta ekleyemezsiniz!.."
//   0x1c43854  "Aynı ürün daha önce eklenmiş!"



/* WARNING: Type propagation algorithm not settling */

void TK_MRPEmirleriF_ReceteyeStokEkle(int param_1,int param_2,int param_3,float10 param_4)

{
  int iVar1;
  undefined4 *puVar2;
  char cVar3;
  uint uVar4;
  int *piVar5;
  int iVar6;
  uint uVar7;
  undefined4 uVar8;
  undefined4 uVar9;
  int extraout_EDX;
  undefined1 *extraout_EDX_00;
  int extraout_EDX_01;
  int *in_FS_OFFSET;
  byte bVar10;
  undefined1 *apuStackY_1840 [1512];
  undefined4 uStack_98;
  double dVar11;
  int iVar12;
  undefined4 *puStack_7c;
  undefined *puStack_78;
  undefined1 *puStack_74;
  undefined4 local_64;
  undefined4 local_60;
  undefined4 local_5c;
  undefined4 local_58;
  undefined4 local_54;
  undefined4 local_44;
  undefined4 local_40;
  undefined4 local_3c;
  undefined4 local_38;
  undefined4 local_34;
  undefined4 local_30;
  int local_2c;
  int local_28;
  undefined4 local_1c;
  undefined1 *local_18;
  int local_14;
  int local_10;
  char local_9;
  int local_8;
  
  bVar10 = 0;
  puStack_74 = &stack0xfffffffc;
  local_64 = 0;
  local_60 = 0;
  local_5c = 0;
  local_58 = 0;
  local_38 = 0;
  local_3c = 0;
  local_40 = 0;
  local_44 = 0;
  local_34 = 0;
  local_30 = 0;
  puStack_78 = &DAT_01c437c3;
  puStack_7c = (undefined4 *)*in_FS_OFFSET;
  *in_FS_OFFSET = (int)&stack0xffffff84;
  if ((*(int *)(param_1 + 0x7c4) == param_2) || (*(int *)(param_1 + 0x9e8) == param_2)) {
    local_9 = '\x01';
  }
  else {
    local_9 = '\0';
  }
  iVar1 = *(int *)(param_1 + 0xb20);
  local_14 = param_2;
  local_10 = param_3;
  local_8 = param_1;
  (**(code **)(**(int **)(iVar1 + 0x430) + 0x68))();
  local_2c = (**(code **)(**(int **)(iVar1 + 0x464) + 0x68))();
  local_28 = extraout_EDX;
  local_1c = (**(code **)(**(int **)(iVar1 + 0x428) + 0x68))();
  if (local_10 == 0) {
    local_10 = *(int *)(*(int *)PTR_DAT_026cfd30 + 0x3c0);
  }
  uVar4 = (uint)*(ushort *)(*(int *)PTR_DAT_026cdad8 + 0x6a);
  iVar12 = *(int *)(local_8 + 0x518);
  local_18 = extraout_EDX_00;
  piVar5 = (int *)TDataSet_FieldByName(local_10,L"BLKODU");
  iVar6 = (**(code **)(*piVar5 + 0x68))();
  uVar7 = (uint)(extraout_EDX_01 == local_28 && iVar6 == local_2c);
  Genel__(&DAT_01c437fc,&stack0xffffffd0);
  cVar3 = TAsGenelCmp_MesajBilgiExitF(*(undefined4 *)PTR_DAT_026cdad8,uVar7,local_30,iVar12,uVar4);
  if (cVar3 != '\0') {
    cVar3 = K_MRPEmirleriU_StokOncedenEklenmisMi();
    if (cVar3 == '\0') {
      *(undefined1 *)(iVar1 + 0xc0b) = 1;
      if (local_9 == '\0') {
        TDataSet_Insert(*(undefined4 *)(iVar1 + 0x424));
        (**(code **)(**(int **)(iVar1 + 0x460) + 0xd4))(*(int **)(iVar1 + 0x460),0);
      }
      else {
        TDataSet_Edit(*(undefined4 *)(iVar1 + 0x424));
      }
      (**(code **)(**(int **)(iVar1 + 0xb44) + 0xd4))(*(int **)(iVar1 + 0xb44),0);
      *(undefined1 *)(iVar1 + 0xc0b) = 0;
      if (local_9 == '\0') {
        (**(code **)(**(int **)(iVar1 + 0x430) + 0xd8))();
      }
      dVar11 = (double)param_4;
      (**(code **)(**(int **)(iVar1 + 0x434) + 0xcc))();
      piVar5 = (int *)TDataSet_FieldByName(local_10,L"STOK_ADI");
      (**(code **)(*piVar5 + 0x74))(piVar5,&stack0xffffffc8,*piVar5,dVar11);
      uVar8 = local_38;
      piVar5 = (int *)TDataSet_FieldByName(local_10,L"BIRIMI");
      (**(code **)(*piVar5 + 0x74))(piVar5,&stack0xffffffc4,*piVar5,uVar8);
      uStack_98 = 0x1c436dc;
      uVar8 = local_3c;
      piVar5 = (int *)TDataSet_FieldByName(local_10,L"DEPO_ADI");
      uStack_98 = 0x1c436e4;
      (**(code **)(*piVar5 + 0x74))(piVar5,&stack0xffffffc0,*piVar5,uVar8);
      uStack_98 = local_40;
      piVar5 = (int *)TDataSet_FieldByName(local_10,L"SERINO_KULLAN");
      uVar8 = (**(code **)(*piVar5 + 100))();
      piVar5 = (int *)TDataSet_FieldByName(local_10,L"SERILOT_MALIYET_ESLESTIR");
      uVar9 = (**(code **)(*piVar5 + 0x68))();
      piVar5 = (int *)TDataSet_FieldByName(local_10,L"STOKKODU");
      (**(code **)(*piVar5 + 0x74))(piVar5,&stack0xffffffbc,*piVar5,uVar9,uVar8);
      piVar5 = (int *)TDataSet_FieldByName(local_10,L"BLKODU");
      uVar8 = (**(code **)(*piVar5 + 0x68))();
      puVar2 = puStack_7c;
      puStack_7c = (undefined4 *)0x1c43744;
      TK_MRPEmirleriF_StoktanUrunAktar(local_8,uVar8,puVar2);
      puStack_7c = (undefined4 *)&stack0xfffffffc;
      K_MRPEmirleriU_AddTree();
      puStack_7c = (undefined4 *)0x1c43759;
      TCustomTreeView_FullExpand(*(undefined4 *)(local_8 + 0x518));
      if (*(int *)(local_8 + 0x8ec) == local_14) {
        puStack_7c = (undefined4 *)local_18;
        Variants__VarFromInt64(&stack0xffffff9c);
        local_54 = local_64;
        *(undefined4 *)((int)&stack0xffffffb0 + (uint)bVar10 * 0xfffffffe * 4) =
             (&stack0xffffffa0)[(uint)bVar10 * 0xfffffffe];
        *(undefined4 *)(&stack0xffffffb4 + (uint)bVar10 * -8 + (uint)bVar10 * -8) =
             *(undefined4 *)((int)&stack0xffffffa4 + (uint)bVar10 * -8 + (uint)bVar10 * -8);
        *(undefined4 *)
         ((int)(&stack0xffffffb4 + (uint)bVar10 * -8 + (uint)bVar10 * -8) +
         ((uint)bVar10 * -2 + 1) * 4) =
             ((undefined4 *)((int)&stack0xffffffa4 + (uint)bVar10 * -8 + (uint)bVar10 * -8))
             [(uint)bVar10 * -2 + 1];
        puStack_7c = &stack0xffffffac;
        iVar12 = 0;
        TAsGenelCmp_DsLocate(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(iVar1 + 0x424),L"BLKODU",0,0);
      }
    }
    else {
      Genel__(&DAT_01c43854,&stack0xffffffcc);
      TAsGenelCmp_MesajBilgiB(*(undefined4 *)PTR_DAT_026cdad8,local_34,*(undefined4 *)(local_8 + 0x518));
    }
  }
  puVar2 = puStack_7c;
  *in_FS_OFFSET = iVar12;
  puStack_7c = (undefined4 *)&LAB_01c437ca;
  Variants__VarClr(&stack0xffffff9c,iVar12,puVar2);
  System__LStrArrayClr(&stack0xffffffbc,6);
  return;
}

