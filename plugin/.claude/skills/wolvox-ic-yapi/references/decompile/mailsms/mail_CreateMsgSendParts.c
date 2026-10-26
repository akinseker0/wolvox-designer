// TMailFormF_CreateMsgSendParts  entry=015a2f40  body=405 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x15a2f40  MailFormU.TMailFormF.CreateMsgSendParts
//   0x454f28  Classes.TStringList.Create
//   0x9eb2e0  OleCtrls.TOleControl.GetWideStringProp
//   0x4094f8  System.@UStrFromWStr
//   0x42ebb4  SysUtils.TUTF8Encoding.Create
//   0x15a8844  AsMailer.TAsMailer.TempDizini
//   0x4096a4  System.@UStrCat
//   0x40950c  System.@WStrFromUStr
//   0x159c6e8  SHDocVw.TWebBrowser.Navigate
//   0x15a3bac  MailFormU.TMailFormF.WaitPageComplete
//   0x15a3be4  MailFormU.TMailFormF.ResimKontrol
//   0x409280  System.@UStrAsg
//   0x406a0c  System.TObject.Free
//   0x407e58  System.@LStrArrayClr
//   0x408b34  System.@WStrClr
//   0x407e34  System.@LStrClr



void TMailFormF_CreateMsgSendParts(int param_1)

{
  int *piVar1;
  undefined4 uVar2;
  undefined4 unaff_EDI;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_38;
  undefined *puStack_34;
  undefined1 *puStack_30;
  undefined4 local_20;
  undefined4 local_1c;
  undefined4 local_18;
  undefined4 local_14;
  undefined4 local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_30 = &stack0xfffffffc;
  local_8 = 0;
  local_c = 0;
  local_10 = 0;
  local_14 = 0;
  local_18 = 0;
  local_1c = 0;
  local_20 = 0;
  puStack_34 = &DAT_015a30d5;
  uStack_38 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_38;
  piVar1 = (int *)TStringList_Create(&PTR_FUN_00447384,1);
  if (*(int *)(*(int *)(param_1 + 0x4cc) + 0x2a8) == 0) {
    TOleControl_GetWideStringProp(*(undefined4 *)(param_1 + 0x528),1,&local_c);
    System__UStrFromWStr(&local_8,local_c);
    (**(code **)(*piVar1 + 0x2c))(piVar1,local_8);
  }
  if (*(int *)(*(int *)(param_1 + 0x4cc) + 0x2a8) - 1U < 2) {
    (**(code **)(*piVar1 + 8))(piVar1,*(undefined4 *)(*(int *)(param_1 + 0x4c8) + 0x2a8));
  }
  uVar2 = TUTF8Encoding_Create(&PTR_LAB_0041b264,1);
  TAsMailer_TempDizini(*(undefined4 *)(param_1 + 0x568),&local_10);
  System__UStrCat(&local_10,L"temp.html");
  (**(code **)(*piVar1 + 0x80))(piVar1,local_10,uVar2);
  *(undefined1 *)(param_1 + 0x56c) = 0;
  TAsMailer_TempDizini(*(undefined4 *)(param_1 + 0x568),&local_18);
  System__UStrCat(&local_18,L"temp.html");
  System__WStrFromUStr(&local_14,local_18);
  uStack_38 = 0x15a303a;
  TWebBrowser_Navigate(*(undefined4 *)(param_1 + 0x388),local_14);
  uStack_38 = 0x15a3041;
  TMailFormF_WaitPageComplete(param_1);
  uStack_38 = 0x15a3048;
  TMailFormF_ResimKontrol(param_1);
  uStack_38 = 0x15a3054;
  uStack_38 = TUTF8Encoding_Create(&PTR_LAB_0041b264,1);
  TAsMailer_TempDizini(*(undefined4 *)(param_1 + 0x568),&local_1c);
  System__UStrCat(&local_1c,L"temp2.html");
  uVar2 = uStack_38;
  uStack_38 = 0x15a307b;
  (**(code **)(*piVar1 + 0x6c))(piVar1,local_1c,uVar2);
  uStack_38 = 0x15a3085;
  (**(code **)(*piVar1 + 0x1c))(piVar1,&local_20);
  uStack_38 = 0x15a3093;
  System__UStrAsg(param_1 + 0x580,local_20);
  uStack_38 = 0x15a309a;
  TObject_Free(piVar1);
  *in_FS_OFFSET = puStack_34;
  puStack_30 = (undefined1 *)0x15a30b4;
  System__LStrArrayClr(&local_20,3,unaff_EDI);
  puStack_30 = (undefined1 *)0x15a30bc;
  System__WStrClr(&local_14);
  puStack_30 = (undefined1 *)0x15a30c4;
  System__LStrClr(&local_10);
  puStack_30 = (undefined1 *)0x15a30cc;
  System__WStrClr(&local_c);
  puStack_30 = (undefined1 *)0x15a30d4;
  System__LStrClr(&local_8);
  return;
}

