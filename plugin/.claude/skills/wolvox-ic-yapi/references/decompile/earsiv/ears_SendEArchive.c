// TAsEArsiv_SUPER_SendEArchive  entry=01301050  body=515 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1301050  AsEArsiv_SUPERU.TAsEArsiv_SUPER.SendEArchive
//   0xd161e4  InvokeRegistry.TRemotable.Create
//   0xd2a204  EArsivServis_SUPER.SendDocumentReqType.SetSendingType
//   0xd2a214  EArsivServis_SUPER.SendDocumentReqType.SetErpReferenceId
//   0xd2a254  EArsivServis_SUPER.SendDocumentReqType.SetMappingCode
//   0xd2a294  EArsivServis_SUPER.SendDocumentReqType.SetXsltCode
//   0xd2a274  EArsivServis_SUPER.SendDocumentReqType.SetInvoiceIdPrefix
//   0xd2a2b4  EArsivServis_SUPER.SendDocumentReqType.SetInvoiceData
//   0x4069dc  System.TObject.Create
//   0x41c2c0  SysUtils.Trim
//   0x409280  System.@UStrAsg
//   0x409848  System.@UStrCatN
//   0x40b1d0  System.@DynArraySetLength
//   0x406a0c  System.TObject.Free



void TAsEArsiv_SUPER_SendEArchive(int param_1,int param_2)

{
  int iVar1;
  undefined4 *in_FS_OFFSET;
  undefined4 uStackY_74;
  undefined4 uStack_68;
  undefined *puStack_64;
  undefined1 *puStack_60;
  int *piStack_5c;
  undefined4 uStack_58;
  undefined4 uStack_54;
  undefined4 uStack_50;
  undefined *puStack_4c;
  undefined1 *puStack_48;
  undefined4 uStack_44;
  undefined *puStack_40;
  undefined1 *puStack_3c;
  undefined4 uStack_38;
  undefined *puStack_34;
  undefined1 *puStack_30;
  int local_20;
  int local_1c;
  int local_18;
  undefined4 local_14;
  int local_10;
  int local_c;
  int local_8;
  
  puStack_30 = &stack0xfffffffc;
  puStack_3c = &stack0xfffffffc;
  local_20 = 0;
  local_1c = 0;
  puStack_34 = &DAT_013012e6;
  uStack_38 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_38;
  puStack_40 = &DAT_01301281;
  uStack_44 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_44;
  local_10 = 0;
  puStack_48 = (undefined1 *)0x1301094;
  local_c = param_2;
  local_8 = param_1;
  local_14 = TRemotable_Create(&PTR_FUN_00d28580,1);
  puStack_4c = &DAT_01301270;
  uStack_50 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_50;
  if (*(int *)(local_c + 0x78) == 1) {
    uStack_54 = 0x13010bd;
    puStack_48 = &stack0xfffffffc;
    SendDocumentReqType_SetSendingType(local_14,9,1);
  }
  else {
    uStack_54 = 0x13010ce;
    puStack_48 = &stack0xfffffffc;
    SendDocumentReqType_SetSendingType(local_14,9,0);
  }
  uStack_54 = 0x13010e1;
  SendDocumentReqType_SetErpReferenceId(local_14,9,*(undefined4 *)(local_c + 0x68));
  uStack_54 = 0x13010f4;
  SendDocumentReqType_SetMappingCode(local_14,9,*(undefined4 *)(local_c + 0x3c));
  uStack_54 = 0x1301107;
  SendDocumentReqType_SetXsltCode(local_14,9,*(undefined4 *)(local_c + 0x6c));
  uStack_54 = 0x130111a;
  SendDocumentReqType_SetInvoiceIdPrefix(local_14,9,*(undefined4 *)(local_c + 0x38));
  uStack_54 = 0x130112d;
  SendDocumentReqType_SetInvoiceData(local_14,9,*(undefined4 *)(local_c + 0x5c));
  uStack_54 = local_14;
  uStack_58 = *(undefined4 *)(local_8 + 0x48);
  piStack_5c = *(int **)(local_8 + 0x38);
  puStack_60 = (undefined1 *)0x1301144;
  local_18 = (**(code **)(*piStack_5c + 0xc))();
  puStack_64 = &DAT_01301253;
  uStack_68 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_68;
  puStack_60 = &stack0xfffffffc;
  local_10 = TObject_Create(&DAT_0138fa74,1);
  SysUtils_Trim(*(undefined4 *)(local_18 + 0xc),&local_1c);
  if ((local_1c == 0) || (1 < *(byte *)(local_18 + 0x19))) {
    *(undefined1 *)(local_10 + 4) = 1;
    System__UStrAsg(local_10 + 8,*(undefined4 *)(local_18 + 0x2c));
    iVar1 = 0x1301216;
    SysUtils_Trim(*(undefined4 *)(local_18 + 0x34),&local_20);
    if (local_20 != 0) {
      iVar1 = *(int *)(local_10 + 8);
      uStackY_74 = *(undefined4 *)(local_18 + 0x34);
      System__UStrCatN(local_10 + 8,3);
    }
  }
  else {
    System__DynArraySetLength(local_10 + 0x14,&DAT_0138f9e0,1,1);
    iVar1 = TObject_Create(&DAT_0138f8b8,1);
    **(int **)(local_10 + 0x14) = iVar1;
    System__UStrAsg(iVar1 + 0x10,*(undefined4 *)(local_18 + 0xc));
    System__UStrAsg(**(int **)(local_10 + 0x14) + 0xc,*(undefined4 *)(local_c + 100));
    iVar1 = local_10;
    (**(code **)(local_8 + 0x60))(*(undefined4 *)(local_8 + 100),1,*(undefined1 *)(local_10 + 4));
  }
  *in_FS_OFFSET = uStackY_74;
  TObject_Free(local_18,uStackY_74,iVar1,&LAB_0130125a);
  return;
}

