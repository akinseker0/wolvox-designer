// TMailFormF_ReplaceImages  entry=015a27b0  body=1218 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x15a27b0  MailFormU.TMailFormF.ReplaceImages
//   0x40c758  System.@IntfClear
//   0x159c588  SHDocVw.TWebBrowser.GetControlInterface
//   0x40c8f0  System.@CheckAutoResult
//   0x61f1c0  JvMemoryDataset.TJvMemoryData.EmptyTable
//   0x43a2f0  Variants.@OleVarFromInt
//   0x40a94c  System.@IntfDispCall
//   0x408f84  System.@WStrCopy
//   0x4094f8  System.@UStrFromWStr
//   0x41b9d8  SysUtils.LowerCase
//   0x409a08  System.@UStrEqual
//   0x429ccc  SysUtils.StringReplace
//   0x4092d4  System.@UStrLAsg
//   0x41e408  SysUtils.ExtractFileName
//   0x617e34  DB.TDataSet.Append
//   0x408200  System.@LStrFromWStr
//   0x4094d4  System.@LStrFromUStr
//   0x409764  System.@UStrCat3
//   0x40950c  System.@WStrFromUStr
//   0x454f28  Classes.TStringList.Create
//   0x408b34  System.@WStrClr
//   0x42ebb4  SysUtils.TUTF8Encoding.Create
//   0x15a8844  AsMailer.TAsMailer.TempDizini
//   0x4096a4  System.@UStrCat
//   0x406a0c  System.TObject.Free
//   0x407e34  System.@LStrClr
//   0x407e58  System.@LStrArrayClr
//   0x408b4c  System.@WStrArrayClr
//   0x40a20c  System.@FinalizeArray
// --- Referans verilen string'ler ---
//   0x15a2d34  "%20"



void TMailFormF_ReplaceImages(int param_1)

{
  int **ppiVar1;
  int *unaff_EBX;
  undefined4 unaff_ESI;
  int *piVar2;
  undefined4 unaff_EDI;
  int iVar3;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar4;
  undefined4 local_98;
  undefined **local_94;
  undefined4 local_90;
  undefined4 local_8c;
  undefined4 local_88;
  int **local_84;
  int ***local_80;
  int *local_7c;
  int *local_78;
  undefined ***local_74;
  undefined **local_70;
  undefined *local_6c;
  int local_68;
  int *local_64;
  int **local_60;
  undefined **local_5c;
  int *local_58;
  undefined ***local_54;
  int **local_50;
  undefined **local_4c;
  int **local_48;
  undefined ***local_44;
  int **local_40;
  undefined **local_3c;
  int *local_38;
  undefined ***local_34;
  int *local_30;
  int **local_2c;
  int *local_28;
  int *local_24;
  undefined1 *local_20;
  int *local_10;
  undefined **local_c;
  int *local_8;
  
  local_20 = &stack0xfffffffc;
  local_10 = (int *)&DAT_00000012;
  do {
    local_8 = (int *)0x0;
    local_10 = (int *)((int)local_10 + -1);
  } while (local_10 != (int *)0x0);
  local_24 = &DAT_015a2c72;
  local_28 = (int *)*in_FS_OFFSET;
  *in_FS_OFFSET = &local_28;
  local_2c = (int **)0x15a27db;
  local_2c = (int **)System__IntfClear(&local_20);
  local_30 = (int *)0x15a27ea;
  TWebBrowser_GetControlInterface(*(undefined4 *)(param_1 + 0x388),&local_24);
  local_30 = local_24;
  local_34 = (undefined ***)0x15a27f3;
  (**(code **)(*local_24 + 0x48))();
  local_34 = (undefined ***)0x15a27f8;
  System__CheckAutoResult();
  if (local_20 != (undefined1 *)0x0) {
    local_34 = (undefined ***)0x15a280a;
    local_34 = (undefined ***)System__IntfClear(&local_8);
    local_38 = (int *)&DAT_015a2c84;
    local_3c = (undefined **)0x15a2818;
    local_3c = (undefined **)System__IntfClear(&local_28);
    local_40 = (int **)0x15a2827;
    TWebBrowser_GetControlInterface(*(undefined4 *)(param_1 + 0x388),&local_2c);
    local_40 = local_2c;
    local_44 = (undefined ***)0x15a2830;
    (*(code *)(*local_2c)[0x12])();
    local_44 = (undefined ***)0x15a2835;
    System__CheckAutoResult();
    local_44 = (undefined ***)local_28;
    local_48 = (int **)0x15a283d;
    (**(code **)*local_28)();
    if (local_8 != (int *)0x0) {
      local_34 = (undefined ***)0x15a2852;
      TJvMemoryData_EmptyTable(*(undefined4 *)(param_1 + 0x3c8));
      local_34 = (undefined ***)0x15a285a;
      local_34 = (undefined ***)System__IntfClear(&local_c);
      local_38 = local_8;
      local_3c = (undefined **)0x15a2864;
      (**(code **)(*local_8 + 0x2c))();
      local_34 = (undefined ***)0x15a2869;
      System__CheckAutoResult();
      if (local_c != (undefined **)0x0) {
        local_34 = (undefined ***)0x15a287b;
        local_34 = (undefined ***)System__IntfClear(&local_10);
        local_38 = (int *)&DAT_015a2c94;
        local_3c = local_c;
        local_40 = (int **)0x15a2889;
        (**(code **)*local_c)();
        if (local_10 != (int *)0x0) {
          local_40 = &local_30;
          local_44 = (undefined ***)local_10;
          local_48 = (int **)0x15a28a0;
          (**(code **)(*local_10 + 0x24))();
          local_40 = (int **)0x15a28a5;
          System__CheckAutoResult();
          if (0 < (int)local_30) {
            iVar3 = 1;
            piVar2 = local_30;
            do {
              local_40 = (int **)0x15a28bd;
              local_40 = (int **)System__IntfClear(&local_c);
              local_44 = (undefined ***)0x15a28ca;
              Variants__OleVarFromInt(&local_40,0,1);
              local_44 = local_34;
              local_48 = (int **)local_38;
              local_4c = local_3c;
              local_50 = local_40;
              local_54 = (undefined ***)0x15a28e3;
              Variants__OleVarFromInt(&local_50,iVar3 + -1,0xfc);
              local_54 = local_44;
              local_58 = (int *)local_48;
              local_5c = local_4c;
              local_60 = local_50;
              local_64 = local_10;
              local_68 = 0x15a28f8;
              (**(code **)(*local_10 + 0x2c))();
              local_68 = 0x15a28fd;
              System__CheckAutoResult();
              local_68 = 0x15a2905;
              local_68 = System__IntfClear(&stack0xffffffec);
              local_6c = &DAT_015a2ca4;
              local_70 = local_c;
              local_74 = (undefined ***)0x15a2913;
              (**(code **)*local_c)();
              local_74 = &local_5c;
              local_78 = (int *)&DAT_015a2cb4;
              local_80 = &local_60;
              local_84 = (int **)0x15a2929;
              local_7c = unaff_EBX;
              System__IntfDispCall();
              uVar4 = &stack0x00000000 == (undefined1 *)0x40;
              local_44 = (undefined ***)0x15a293e;
              System__WStrCopy(local_60,1,4);
              local_40 = (int **)0x15a2949;
              System__UStrFromWStr(&local_58,local_5c);
              local_40 = (int **)0x15a2954;
              SysUtils_LowerCase(local_58,&local_54);
              local_40 = (int **)0x15a2961;
              System__UStrEqual(local_54,L"file");
              if ((bool)uVar4) {
                local_40 = (int **)&DAT_015a2cb4;
                local_48 = &local_64;
                local_4c = (undefined **)0x15a2979;
                System__IntfDispCall();
                local_40 = (int **)0x15a2987;
                System__UStrFromWStr(&stack0xffffffe8,local_64);
                local_40 = (int **)0x1;
                local_44 = (undefined ***)&local_68;
                local_48 = (int **)0x15a29a2;
                SysUtils_StringReplace(unaff_ESI,L"file:///",0);
                local_48 = (int **)0x15a29ad;
                System__UStrLAsg(&stack0xffffffe8,local_68);
                local_48 = (int **)0x1;
                local_4c = &local_6c;
                local_50 = (int **)0x15a29cb;
                SysUtils_StringReplace(unaff_ESI,&DAT_015a2d14,&DAT_015a2d04);
                local_50 = (int **)0x15a29d6;
                System__UStrLAsg(&stack0xffffffe8,local_6c);
                local_50 = (int **)0x1;
                local_54 = &local_70;
                local_58 = (int *)0x15a29f4;
                SysUtils_StringReplace(unaff_ESI,&DAT_015a2d34,&DAT_015a2d24);
                local_58 = (int *)0x15a29ff;
                System__UStrLAsg(&stack0xffffffe8,local_70);
                local_58 = (int *)0x15a2a0a;
                SysUtils_ExtractFileName(unaff_ESI,&stack0xffffffe4);
                local_58 = (int *)0x15a2a15;
                TDataSet_Append(*(undefined4 *)(param_1 + 0x3c8));
                local_58 = (int *)&DAT_015a2cb4;
                local_60 = &local_78;
                local_64 = (int *)0x15a2a27;
                System__IntfDispCall();
                local_58 = (int *)0x15a2a3a;
                System__LStrFromWStr(&local_74,local_78,0);
                local_54 = (undefined ***)0x15a2a4b;
                (**(code **)(**(int **)(param_1 + 0x3cc) + 0xec))
                          (*(int **)(param_1 + 0x3cc),local_74);
                local_54 = (undefined ***)0x15a2a5b;
                System__LStrFromUStr(&local_7c,unaff_ESI,0);
                local_54 = (undefined ***)0x15a2a6c;
                (**(code **)(**(int **)(param_1 + 0x3d4) + 0xec))
                          (*(int **)(param_1 + 0x3d4),local_7c);
                local_54 = (undefined ***)0x15a2a7c;
                System__LStrFromUStr(&local_80,unaff_EDI,0);
                local_54 = (undefined ***)0x15a2a8d;
                (**(code **)(**(int **)(param_1 + 0x3d0) + 0xec))
                          (*(int **)(param_1 + 0x3d0),local_80);
                local_54 = (undefined ***)0x15a2a9b;
                (**(code **)(**(int **)(param_1 + 0x3c8) + 0x2a4))();
                local_54 = (undefined ***)0x15a2aae;
                System__UStrCat3(&local_88,L"cid:",unaff_EDI);
                local_54 = (undefined ***)0x15a2abc;
                System__WStrFromUStr(&local_84,local_88);
                local_50 = local_84;
                local_54 = (undefined ***)&DAT_015a2d54;
                local_5c = (undefined **)0x0;
                local_60 = (int **)0x15a2ad0;
                local_58 = unaff_EBX;
                System__IntfDispCall();
              }
              iVar3 = iVar3 + 1;
              piVar2 = (int *)((int)piVar2 + -1);
            } while (piVar2 != (int *)0x0);
          }
        }
        local_40 = (int **)0x15a2ae7;
        piVar2 = (int *)TStringList_Create(&PTR_FUN_00447384,1);
        local_40 = (int **)0x15a2af4;
        local_40 = (int **)System__WStrClr(&local_90);
        local_44 = (undefined ***)0x15a2b00;
        local_44 = (undefined ***)System__IntfClear(&local_94);
        local_48 = (int **)local_8;
        local_4c = (undefined **)0x15a2b0a;
        (**(code **)(*local_8 + 0x24))();
        local_4c = (undefined **)0x15a2b0f;
        System__CheckAutoResult();
        local_4c = local_94;
        local_50 = (int **)0x15a2b1e;
        (**(code **)(*local_94 + 0xe8))();
        local_50 = (int **)0x15a2b23;
        System__CheckAutoResult();
        local_50 = (int **)0x15a2b34;
        System__UStrFromWStr(&local_8c,local_90);
        local_50 = (int **)0x15a2b41;
        (**(code **)(*piVar2 + 0x2c))(piVar2,local_8c);
        local_50 = (int **)0x15a2b4d;
        local_50 = (int **)TUTF8Encoding_Create(&PTR_LAB_0041b264,1);
        local_54 = (undefined ***)0x15a2b5f;
        TAsMailer_TempDizini(*(undefined4 *)(param_1 + 0x568),&local_98);
        local_54 = (undefined ***)0x15a2b6f;
        System__UStrCat(&local_98,L"temp2.html");
        ppiVar1 = local_50;
        local_50 = (int **)0x15a2b80;
        (**(code **)(*piVar2 + 0x80))(piVar2,local_98,ppiVar1);
        local_34 = (undefined ***)0x15a2b87;
        TObject_Free(piVar2);
      }
    }
  }
  piVar2 = local_28;
  *in_FS_OFFSET = local_30;
  local_28 = (int *)&LAB_015a2c7c;
  local_2c = (int **)0x15a2b9f;
  System__LStrClr(&local_98,local_30,piVar2);
  local_2c = (int **)0x15a2baa;
  System__IntfClear(&local_94);
  local_2c = (int **)0x15a2bb5;
  System__WStrClr(&local_90);
  local_2c = (int **)0x15a2bc5;
  System__LStrArrayClr(&local_8c,2);
  local_2c = (int **)0x15a2bcd;
  System__WStrClr(&local_84);
  local_2c = (int **)0x15a2bda;
  System__LStrArrayClr(&local_80,2);
  local_2c = (int **)0x15a2be2;
  System__WStrClr(&local_78);
  local_2c = (int **)0x15a2bea;
  System__LStrClr(&local_74);
  local_2c = (int **)0x15a2bf7;
  System__LStrArrayClr(&local_70,3);
  local_2c = (int **)0x15a2c04;
  System__WStrArrayClr(&local_64,3);
  local_2c = (int **)0x15a2c11;
  System__LStrArrayClr(&local_58,2);
  local_2c = (int **)0x15a2c24;
  System__FinalizeArray(&local_50,&DAT_00401314,2);
  local_2c = (int **)0x15a2c2c;
  System__IntfClear(&local_2c);
  local_2c = (int **)0x15a2c34;
  System__IntfClear(&local_28);
  local_2c = (int **)0x15a2c3c;
  System__IntfClear(&local_24);
  local_2c = (int **)0x15a2c44;
  System__IntfClear(&local_20);
  local_2c = (int **)0x15a2c51;
  System__LStrArrayClr(&stack0xffffffe4,2);
  local_2c = (int **)0x15a2c59;
  System__IntfClear(&stack0xffffffec);
  local_2c = (int **)0x15a2c61;
  System__IntfClear(&local_10);
  local_2c = (int **)0x15a2c69;
  System__IntfClear(&local_c);
  local_2c = (int **)0x15a2c71;
  System__IntfClear(&local_8);
  return;
}

