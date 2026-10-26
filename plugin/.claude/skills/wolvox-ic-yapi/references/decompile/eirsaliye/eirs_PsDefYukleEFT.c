// eirs_PsDefYukleEFT  entry=019a6420  body=300 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x40867c  System.@LStrAddRef
//   0x40504c  System.ParamCount
//   0x4050ac  System.ParamStr
//   0x41b9d8  SysUtils.LowerCase
//   0x409a08  System.@UStrEqual
//   0x173517c  AsScriptU.TAsScript.SetComponent
//   0x4068e4  System.TObject.ClassName
//   0x17360c8  AsScriptU.TAsScript.AddVariableObject
//   0x407e58  System.@LStrArrayClr
//   0x407e34  System.@LStrClr
// --- Referans verilen string'ler ---
//   0x19a65b4  "Wolvox_DB"
//   0x19a65d4  "Wolvox_Tr"



void eirs_PsDefYukleEFT(int *param_1,undefined4 param_2,undefined4 param_3,undefined4 *param_4,
                       undefined4 param_5,undefined4 *param_6)

{
  int iVar1;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar2;
  undefined4 *puVar3;
  undefined4 uVar4;
  undefined4 uVar5;
  undefined4 uVar6;
  undefined4 uStack_3c;
  undefined *puStack_38;
  undefined1 *puStack_34;
  undefined4 uStack_24;
  undefined4 uStack_20;
  undefined4 uStack_1c;
  undefined4 uStack_18;
  undefined4 uStack_14;
  int iStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  iStack_10 = 0;
  uStack_14 = 0;
  uStack_18 = 0;
  uStack_1c = 0;
  uStack_20 = 0;
  uStack_24 = 0;
  puStack_34 = (undefined1 *)0x19a6449;
  uStack_c = param_2;
  uStack_8 = param_3;
  System__LStrAddRef(param_3);
  puStack_38 = &UNK_019a654c;
  uStack_3c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_3c;
  puStack_34 = &stack0xfffffffc;
  (**(code **)(*param_1 + 0x18))(param_1,L"AsScriptComp");
  if (*(char *)((int)param_1 + 0x35) != '\0') {
    iVar1 = System_ParamCount();
    if (-1 < iVar1) {
      iVar1 = iVar1 + 1;
      uVar2 = iVar1 == 0;
      iStack_10 = 0;
      do {
        System_ParamStr(iStack_10,&uStack_18);
        SysUtils_LowerCase(uStack_18,&uStack_14);
        System__UStrEqual(uStack_14,L"notcompile");
        if ((bool)uVar2) {
          *(undefined1 *)((int)param_1 + 0x35) = 0;
          break;
        }
        iStack_10 = iStack_10 + 1;
        iVar1 = iVar1 + -1;
        uVar2 = iVar1 == 0;
      } while (!(bool)uVar2);
    }
  }
  uVar5 = 0xffffffff;
  uVar6 = uStack_c;
  TAsScript_SetComponent(param_1,uStack_8,param_6,0xffffffff,&uStack_18,uStack_c,param_5,param_4);
  puVar3 = param_4;
  TObject_ClassName(*param_4,&uStack_1c);
  TAsScript_AddVariableObject(param_1,&UNK_019a65b4,uStack_1c,puVar3);
  uVar4 = param_4[0x35];
  TObject_ClassName(*(undefined4 *)param_4[0x35],&uStack_20);
  TAsScript_AddVariableObject(param_1,&UNK_019a65d4,uStack_20,uVar4);
  TObject_ClassName(*param_6,&uStack_24);
  TAsScript_AddVariableObject(param_1,L"AsGenel1",uStack_24,param_6);
  *in_FS_OFFSET = uVar5;
  System__LStrArrayClr(&uStack_24,5,uVar6,&UNK_019a6553);
  System__LStrClr(&uStack_8);
  return;
}

