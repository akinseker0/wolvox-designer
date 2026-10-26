// Srv_StokHrkAktar  entry=01e9d2f4  body=411 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x4092d4  System.@UStrLAsg
//   0x1e9d030  D_ServisU.HareketEkle
//   0x407e34  System.@LStrClr



void Srv_StokHrkAktar(undefined4 param_1,int param_2)

{
  int iVar1;
  undefined4 extraout_EDX;
  undefined4 *in_FS_OFFSET;
  unkuint10 Var2;
  unkuint10 in_ST2;
  unkuint10 in_ST3;
  unkuint10 in_ST4;
  unkuint10 in_ST5;
  undefined4 uVar3;
  undefined4 uVar4;
  undefined4 uVar5;
  undefined2 uVar6;
  undefined8 uVar7;
  undefined2 uVar8;
  undefined1 *puVar9;
  undefined4 uStack_6c;
  undefined *puStack_68;
  undefined1 *puStack_64;
  undefined4 uStack_60;
  undefined4 uStack_5c;
  undefined4 uStack_54;
  undefined2 uStack_50;
  undefined2 uStack_4e;
  short sStack_4c;
  undefined2 uStack_4a;
  int iStack_48;
  unkuint10 Stack_44;
  unkuint10 Stack_34;
  unkuint10 Stack_24;
  unkuint10 Stack_14;
  
  puStack_64 = &stack0xfffffffc;
  puVar9 = &stack0xfffffffc;
  uStack_60 = 0;
  uStack_54 = 0;
  puStack_68 = &UNK_01e9d48f;
  uStack_6c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_6c;
  Stack_14 = (unkuint10)0;
  Stack_34 = (unkuint10)0;
  Stack_24 = (unkuint10)0;
  Stack_44 = (unkuint10)0;
  iStack_48 = param_2;
  iVar1 = (**(code **)(**(int **)(param_2 + 0x9ec) + 100))();
  if (iVar1 == 1) {
    sStack_4c = (**(code **)(**(int **)(iStack_48 + 0x9ec) + 100))();
    uStack_4e = (**(code **)(**(int **)(iStack_48 + 0xc00) + 100))();
    (**(code **)(**(int **)(iStack_48 + 0xba8) + 0x74))(*(int **)(iStack_48 + 0xba8),&uStack_54);
    uStack_50 = (**(code **)(**(int **)(iStack_48 + 0xb0c) + 100))();
  }
  else {
    sStack_4c = 0;
    uStack_4e = 1;
    System__UStrLAsg(&uStack_54,0);
    uStack_50 = 0;
  }
  (**(code **)(**(int **)(iStack_48 + 0xc4c) + 0x5c))();
  (**(code **)(**(int **)(iStack_48 + 0xc50) + 0x5c))();
  Var2 = in_ST3;
  if (sStack_4c == 1) {
    Var2 = in_ST5;
    (**(code **)(**(int **)(iStack_48 + 0xc54) + 0x5c))();
    Stack_34 = in_ST2;
    (**(code **)(**(int **)(iStack_48 + 0xc58) + 0x5c))();
    in_ST2 = in_ST4;
    Stack_44 = in_ST3;
  }
  uStack_4a = 0;
  uStack_5c = (**(code **)(**(int **)(iStack_48 + 0xb74) + 0x68))();
  uVar7 = SUB108((float10)CONCAT44(extraout_EDX,uStack_5c),0);
  uVar8 = (undefined2)((unkuint10)(float10)CONCAT44(extraout_EDX,uStack_5c) >> 0x40);
  (**(code **)(**(int **)(iStack_48 + 0xb8c) + 0x5c))();
  uVar4 = (undefined4)in_ST2;
  uVar5 = (undefined4)(in_ST2 >> 0x20);
  uVar6 = (undefined2)(in_ST2 >> 0x40);
  (**(code **)(**(int **)(iStack_48 + 0xb88) + 0x5c))();
  uVar3 = (undefined4)(Var2 >> 0x20);
  iVar1 = **(int **)(iStack_48 + 0xc04);
  (**(code **)(iVar1 + 0x74))
            (*(int **)(iStack_48 + 0xc04),&uStack_60,iVar1,(int)Var2,uVar3,(short)(Var2 >> 0x40),
             uVar4,uVar5,uVar6,uVar7,uVar8,puVar9);
  D_ServisU_HareketEkle(uStack_60);
  *in_FS_OFFSET = uVar3;
  System__LStrClr(&uStack_60,uVar3,uVar4,&UNK_01e9d496);
  System__LStrClr(&uStack_54);
  return;
}

