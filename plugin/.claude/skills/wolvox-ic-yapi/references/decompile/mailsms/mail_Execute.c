// TAsMailer_Execute  entry=015a8590  body=456 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x15a8590  AsMailer.TAsMailer.Execute
//   0x40867c  System.@LStrAddRef
//   0x17bce04  AsGenelU.TAsGenelCmp._
//   0x41ff84  SysUtils.Format
//   0x17b1768  AsGenelU.TAsGenelCmp.ProgramDizini
//   0x4096a4  System.@UStrCat
//   0x41d948  SysUtils.FileExists
//   0x17af2b0  AsGenelU.TAsGenelCmp.MesajBilgiExit
//   0x4e0b50  Forms.TApplication.CreateForm
//   0x1796a6c  AsGenelU.TAsGenelCmp.ControlDilYukle
//   0x15a87f4  AsMailer.TAsMailer.ProgramDizini
//   0x409764  System.@UStrCat3
//   0x409280  System.@UStrAsg
//   0x15a3ee0  MailFormU.TMailFormF.SetStorageFileName
//   0x15a88c4  AsMailer.TAsMailer.SirketMailAyarla
//   0x406a0c  System.TObject.Free
//   0x407e58  System.@LStrArrayClr
//   0x407e34  System.@LStrClr
// --- Referans verilen string'ler ---
//   0x15a8798  "Bulunamadı"



void TAsMailer_Execute(int param_1,undefined4 param_2,undefined4 param_3,char param_4,undefined4 param_5,
                 undefined4 param_6)

{
  undefined4 uVar1;
  int iVar2;
  undefined *puVar3;
  undefined1 *puVar4;
  uint uVar5;
  undefined4 *in_FS_OFFSET;
  undefined4 *puVar6;
  undefined4 uVar7;
  undefined4 uVar8;
  undefined1 *puStack_44;
  undefined *puStack_40;
  undefined1 *puStack_3c;
  undefined4 local_2c;
  undefined4 local_28;
  undefined4 local_24;
  wchar_t *local_20;
  undefined1 local_1c;
  undefined4 local_18;
  undefined1 local_14;
  undefined4 local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  local_2c = 0;
  local_10 = 0;
  local_28 = 0;
  local_24 = 0;
  puStack_3c = (undefined1 *)0x15a85b7;
  local_c = param_3;
  local_8 = param_2;
  System__LStrAddRef(param_6);
  puVar3 = PTR_DAT_026cce58;
  puStack_40 = &DAT_015a8758;
  puStack_44 = (undefined1 *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_44;
  uVar8 = 0;
  puVar6 = &local_10;
  local_20 = L"AsMail.DLL";
  local_1c = 0x11;
  puStack_3c = &stack0xfffffffc;
  TAsGenelCmp__(*(undefined4 *)(param_1 + 0x50),&DAT_015a8798,&local_24,puVar6,0,1);
  local_18 = local_24;
  local_14 = 0x11;
  SysUtils_Format(L"\"%s\" %s",&local_20,1,puVar6);
  uVar1 = *(undefined4 *)(param_1 + 0x50);
  uVar7 = local_10;
  TAsGenelCmp_ProgramDizini(uVar1,&local_28);
  System__UStrCat(&local_28,L"AsMail.DLL");
  uVar5 = SysUtils_FileExists(local_28);
  TAsGenelCmp_MesajBilgiExit(uVar1,uVar5 ^ 1,uVar7);
  TApplication_CreateForm(*(undefined4 *)PTR_DAT_026cf3f4,&PTR_FUN_015a04d0,puVar3);
  TAsGenelCmp_ControlDilYukle(*(undefined4 *)(param_1 + 0x50),*(undefined4 *)puVar3);
  *(int *)(*(int *)puVar3 + 0x568) = param_1;
  *(undefined4 *)(*(int *)puVar3 + 0x588) = *(undefined4 *)(param_1 + 0x50);
  *(undefined4 *)(*(int *)puVar3 + 0x58c) = *(undefined4 *)(param_1 + 0x54);
  if (*(int *)(param_1 + 0x60) == 0) {
    TAsMailer_ProgramDizini(param_1,&local_2c);
    System__UStrCat3(param_1 + 0x60,local_2c,L"xstandard.ocx");
  }
  System__UStrAsg(*(int *)puVar3 + 0x584,*(undefined4 *)(param_1 + 0x60));
  *(undefined4 *)(*(int *)puVar3 + 0x570) = local_8;
  *(undefined4 *)(*(int *)puVar3 + 0x574) = local_c;
  System__UStrAsg(*(int *)puVar3 + 0x578,param_6);
  *(undefined4 *)(*(int *)puVar3 + 0x57c) = param_5;
  iVar2 = *(int *)puVar3;
  *(undefined4 *)(iVar2 + 0x548) = *(undefined4 *)(param_1 + 0x48);
  *(undefined4 *)(iVar2 + 0x54c) = *(undefined4 *)(param_1 + 0x4c);
  iVar2 = *(int *)puVar3;
  *(undefined4 *)(iVar2 + 0x550) = *(undefined4 *)(param_1 + 0x40);
  *(undefined4 *)(iVar2 + 0x554) = *(undefined4 *)(param_1 + 0x44);
  TMailFormF_SetStorageFileName(*(undefined4 *)puVar3,*(undefined4 *)(param_1 + 0x78));
  if (param_4 != '\0') {
    TAsMailer_SirketMailAyarla(param_1);
  }
  (**(code **)(**(int **)puVar3 + 0x110))();
  uVar1 = *(undefined4 *)puVar3;
  *(undefined4 *)puVar3 = 0;
  TObject_Free(uVar1);
  puVar4 = puStack_44;
  *in_FS_OFFSET = uVar8;
  puStack_44 = &LAB_015a875f;
  System__LStrArrayClr(&local_2c,3,puVar4);
  System__LStrClr(&local_10);
  System__LStrClr(&param_6);
  return;
}

