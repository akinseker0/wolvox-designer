// GMGenelU_GMTempMMAktar  entry=01979980  body=176 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1979980  GMGenelU.GMTempMMAktar
//   0x40867c  System.@LStrAddRef
//   0x617e34  DB.TDataSet.Append
//   0x407e34  System.@LStrClr



void GMGenelU_GMTempMMAktar(undefined4 param_1,undefined4 param_2,undefined4 param_3,float10 param_4,
                 float10 param_5)

{
  undefined4 *in_FS_OFFSET;
  undefined4 uStackY_24;
  undefined4 uStack_14;
  undefined *puStack_10;
  undefined1 *puStack_c;
  undefined4 local_8;
  
  puStack_c = (undefined1 *)0x197998f;
  local_8 = param_1;
  System__LStrAddRef(param_1);
  puStack_10 = &DAT_01979a30;
  uStack_14 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_14;
  puStack_c = &stack0xfffffffc;
  TDataSet_Append(*(undefined4 *)(*(int *)PTR_DAT_026cf018 + 0x218));
  (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 0x224) + 0xe4))
            (*(int **)(*(int *)PTR_DAT_026cf018 + 0x224),local_8);
  (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 0x228) + 0xcc))();
  (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 0x22c) + 0xcc))();
  (**(code **)(**(int **)(*(int *)PTR_DAT_026cf018 + 0x218) + 0x2a4))();
  uStackY_24 = SUB84((double)param_4,0);
  *in_FS_OFFSET = uStackY_24;
  System__LStrClr(&local_8,uStackY_24,SUB84((double)param_5,0),&LAB_01979a37);
  return;
}

