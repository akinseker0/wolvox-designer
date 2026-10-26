// TK_MRPEmirleriF_CreateMaliyetAgacPlan  entry=01c4fb6c  body=2045 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1c4fb6c  K_MRPEmirleriU.TK_MRPEmirleriF.CreateMaliyetAgacPlan
//   0x1c4f8d0  K_MRPEmirleriU.GetMaxLn
//   0x24ed69c  Genel._
//   0x17bd480  AsGenelU.TAsGenelCmp.FFormFiltreBasla
//   0x61f1c0  JvMemoryDataset.TJvMemoryData.EmptyTable
//   0x616e14  DB.TDataSet.DisableControls
//   0x16ecfac  JvDBTreeView.TJvCustomDBTreeView.SetDataSource
//   0x409848  System.@UStrCatN
//   0x17b7a34  AsGenelU.TAsGenelCmp.SQLCalistir2
//   0x6178cc  DB.TDataSet.First
//   0x617e34  DB.TDataSet.Append
//   0x6163b0  DB.TDataSet.FieldByName
//   0x1c4fb08  K_MRPEmirleriU.GetCaption
//   0x42233c  SysUtils.FormatFloat
//   0x25f76f4  DmGenelU.KPBSimgeD
//   0x617be8  DB.TDataSet.Next
//   0x616e34  DB.TDataSet.EnableControls
//   0x540874  ComCtrls.TCustomTreeView.FullExpand
//   0x406a0c  System.TObject.Free
//   0x19e4154  UrunAgaciU.TTreePanel.Create
//   0x47d65c  Graphics.TFont.SetColor
//   0x416370  Math.IfThen
//   0x19e46d8  UrunAgaciU.TTreePanel.CreateDiagram
//   0x19e5c38  UrunAgaciU.TTreePanel.SetToolsPanel
//   0x17bd728  AsGenelU.TAsGenelCmp.FFormFiltreBitir
// --- Referans verilen string'ler ---
//   0x1c503a8  "Ürün Ağacı Hazırlanıyor..."
//   0x1c504f4  "\n"
//   0x1c50694  "Diğer Maliyet"
//   0x1c506ec  "Geri Dnşm.(-)"



void TK_MRPEmirleriF_CreateMaliyetAgacPlan(int param_1)

{
  int iVar1;
  int iVar2;
  int *piVar3;
  undefined4 uVar4;
  int iVar5;
  undefined4 unaff_EBX;
  undefined4 unaff_ESI;
  undefined4 unaff_EDI;
  undefined4 *in_FS_OFFSET;
  float10 in_ST0;
  float10 fVar6;
  float10 in_ST1;
  float10 in_ST2;
  float10 in_ST3;
  float10 in_ST4;
  float10 in_ST5;
  float10 in_ST6;
  float10 in_ST7;
  undefined4 uVar7;
  undefined8 uVar8;
  undefined2 uVar9;
  undefined *puVar10;
  undefined *puVar11;
  undefined4 local_e0;
  undefined2 local_dc;
  undefined2 uStack_da;
  undefined4 local_d8;
  undefined *local_d4;
  undefined4 local_d0;
  undefined *local_cc;
  undefined *local_c8;
  undefined4 local_c4;
  undefined4 local_c0;
  undefined4 local_bc;
  undefined2 local_b8;
  undefined2 uStack_b6;
  undefined *local_b4;
  undefined *local_b0;
  undefined4 local_ac;
  undefined4 local_a8;
  undefined *local_a4;
  undefined4 local_a0;
  undefined4 local_9c;
  undefined4 local_98;
  undefined2 local_94;
  undefined2 uStack_92;
  wchar_t *local_90;
  undefined *local_8c;
  undefined4 local_88;
  undefined4 local_84;
  undefined *local_80;
  undefined4 local_7c;
  undefined4 local_78;
  undefined4 local_74;
  undefined2 local_70;
  undefined2 uStack_6e;
  undefined1 *local_6c;
  undefined *local_68;
  undefined4 local_64;
  undefined1 *local_60;
  undefined *local_5c;
  undefined4 local_58;
  undefined8 local_54;
  undefined8 local_4c;
  wchar_t *local_44;
  undefined4 local_40;
  wchar_t *local_3c;
  undefined4 local_38;
  undefined4 local_34;
  undefined *local_30;
  undefined1 *local_2c;
  undefined4 local_28;
  undefined *local_24;
  undefined1 *local_20;
  int local_10;
  undefined4 local_c;
  int local_8;
  
  local_20 = &stack0xfffffffc;
  local_2c = &stack0xfffffffc;
  local_10 = 0x1b;
  do {
    local_10 = local_10 + -1;
  } while (local_10 != 0);
  local_24 = &DAT_01c5038e;
  local_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = &local_28;
  local_30 = &DAT_01c50369;
  local_34 = *in_FS_OFFSET;
  *in_FS_OFFSET = &local_34;
  local_38 = 0x1c4fba3;
  local_8 = param_1;
  K_MRPEmirleriU_GetMaxLn();
  local_38 = 0x1c4fbb0;
  Genel__(&DAT_01c503a8,&local_c);
  local_38 = local_c;
  local_3c = L"䖋诼ₘ\v謀ᒃ\t눀謁（ꢑ\x01謀ᒃ\t\xe800\xf5d0ﺜ莋औ";
  TAsGenelCmp_FFormFiltreBasla(*(undefined4 *)PTR_DAT_026cdad8,local_8,*(undefined4 *)(local_8 + 0x398));
  iVar5 = *(int *)(local_8 + 0xb20);
  local_3c = L"莋औ";
  (**(code **)(**(int **)(iVar5 + 0x914) + 0x1a8))(*(int **)(iVar5 + 0x914),1);
  local_3c = L"莋औ";
  TJvMemoryData_EmptyTable(*(undefined4 *)(iVar5 + 0x914));
  local_3c = L"䖋诼ಀ\x06㌀\xe8d2펡ﾩ뮋ऐ";
  TDataSet_DisableControls(*(undefined4 *)(iVar5 + 0x914));
  local_3c = L"뮋ऐ";
  TJvCustomDBTreeView_SetDataSource(*(undefined4 *)(local_8 + 0x60c),0);
  iVar1 = *(int *)(iVar5 + 0x910);
  local_3c = L"SELECT * FROM MRP_EMIRLERI_DETAY WHERE BLMASKODU=";
  local_40 = 0x1c4fc26;
  (**(code **)(**(int **)(iVar5 + 0x38c) + 0x74))(*(int **)(iVar5 + 0x38c),&stack0xffffffec);
  local_44 = L" ORDER BY SIRALAMA";
  local_4c = (double)CONCAT44(0x1c4fc3b,(undefined4)local_4c);
  local_40 = unaff_EBX;
  System__UStrCatN(&local_10,3);
  local_4c = (double)CONCAT44(0x1c4fc4c,(undefined4)local_4c);
  TAsGenelCmp_SQLCalistir2(*(undefined4 *)PTR_DAT_026cdad8,iVar1,local_10);
  local_4c = (double)CONCAT44(0x1c4fc53,(undefined4)local_4c);
  TDataSet_First(iVar1);
  while (*(char *)(iVar1 + 0xa5) == '\0') {
    local_4c = (double)CONCAT44(0x1c4fc63,(undefined4)local_4c);
    TDataSet_Append(*(undefined4 *)(iVar5 + 0x914));
    local_4c = (double)CONCAT44(0x1c4fc6f,(undefined4)local_4c);
    piVar3 = (int *)TDataSet_FieldByName(iVar1,L"BLKODU");
    local_4c = (double)CONCAT44(0x1c4fc74,(undefined4)local_4c);
    (**(code **)(*piVar3 + 0x5c))();
    local_4c = (double)in_ST0;
    local_54 = (double)CONCAT44(0x1c4fc89,(undefined4)local_54);
    fVar6 = in_ST7;
    (**(code **)(**(int **)(iVar5 + 0x918) + 0xcc))();
    local_54 = (double)CONCAT44(0x1c4fc95,(undefined4)local_54);
    piVar3 = (int *)TDataSet_FieldByName(iVar1,L"BLPARENTKODU");
    local_54 = (double)CONCAT44(0x1c4fc9a,(undefined4)local_54);
    (**(code **)(*piVar3 + 0x5c))();
    local_54 = (double)in_ST1;
    local_58 = 0x1c4fcaf;
    in_ST0 = fVar6;
    (**(code **)(**(int **)(iVar5 + 0x91c) + 0xcc))();
    local_58 = 0x1c4fcbb;
    piVar3 = (int *)TDataSet_FieldByName(iVar1,L"STOKKODU");
    local_58 = 0x1c4fcc3;
    (**(code **)(*piVar3 + 0x74))(piVar3,&stack0xffffffe4);
    local_5c = &DAT_01c504f4;
    local_60 = (undefined1 *)0x1c4fcd7;
    local_58 = unaff_EDI;
    piVar3 = (int *)TDataSet_FieldByName(iVar1,L"STOK_ADI");
    local_60 = (undefined1 *)0x1c4fcdf;
    (**(code **)(*piVar3 + 0x74))(piVar3,&local_20);
    local_60 = local_20;
    local_64 = 0x1c4fcef;
    System__UStrCatN(&stack0xffffffe8,3);
    local_64 = 0x1c4fd00;
    (**(code **)(**(int **)(iVar5 + 0x920) + 0xe4))(*(int **)(iVar5 + 0x920),unaff_ESI);
    local_64 = 0x1c4fd0e;
    (**(code **)(**(int **)(iVar5 + 0x920) + 0x74))(*(int **)(iVar5 + 0x920),&local_28);
    local_64 = local_28;
    local_68 = &DAT_01c504f4;
    local_6c = (undefined1 *)0x1c4fd23;
    Genel__(L"YM.Maliyeti",&local_30);
    local_6c = (undefined1 *)0x1c4fd2e;
    K_MRPEmirleriU_GetCaption(local_30,&local_2c);
    local_6c = local_2c;
    local_70 = 0xfd3d;
    uStack_6e = 0x1c4;
    piVar3 = (int *)TDataSet_FieldByName(iVar1,L"YARIMAMUL_MALIYETI");
    local_70 = 0xfd42;
    uStack_6e = 0x1c4;
    (**(code **)(*piVar3 + 0x5c))();
    local_78 = SUB104(in_ST2,0);
    local_74 = (undefined4)((unkuint10)in_ST2 >> 0x20);
    local_70 = (undefined2)((unkuint10)in_ST2 >> 0x40);
    local_7c = 0x1c4fd58;
    SysUtils_FormatFloat(*(undefined4 *)PTR_DAT_026cf1dc,&local_34);
    local_7c = local_34;
    local_80 = &DAT_01c50580;
    local_84 = 0x1c4fd68;
    DmGenelU_KPBSimgeD(&local_38);
    local_84 = local_38;
    local_88 = 0x1c4fd78;
    System__UStrCatN(&local_24,6);
    local_88 = 0x1c4fd89;
    (**(code **)(**(int **)(iVar5 + 0x920) + 0xe4))(*(int **)(iVar5 + 0x920),local_24);
    local_88 = 0x1c4fd97;
    (**(code **)(**(int **)(iVar5 + 0x920) + 0x74))(*(int **)(iVar5 + 0x920),&local_40);
    local_88 = local_40;
    local_8c = &DAT_01c504f4;
    local_90 = (wchar_t *)0x1c4fdac;
    Genel__(L"Fire Maliyeti",(int)&local_4c + 4);
    local_90 = (wchar_t *)0x1c4fdb7;
    K_MRPEmirleriU_GetCaption(local_4c._4_4_,&local_44);
    local_90 = local_44;
    local_94 = 0xfdc6;
    uStack_92 = 0x1c4;
    piVar3 = (int *)TDataSet_FieldByName(iVar1,L"FIRE_MALIYETI");
    local_94 = 0xfdcb;
    uStack_92 = 0x1c4;
    (**(code **)(*piVar3 + 0x5c))();
    local_9c = SUB104(in_ST3,0);
    local_98 = (undefined4)((unkuint10)in_ST3 >> 0x20);
    local_94 = (undefined2)((unkuint10)in_ST3 >> 0x40);
    local_a0 = 0x1c4fde1;
    in_ST1 = in_ST0;
    SysUtils_FormatFloat(*(undefined4 *)PTR_DAT_026cf1dc,&local_4c);
    local_a0 = (undefined4)local_4c;
    local_a4 = &DAT_01c50580;
    local_a8 = 0x1c4fdf1;
    DmGenelU_KPBSimgeD((int)&local_54 + 4);
    local_a8 = local_54._4_4_;
    local_ac = 0x1c4fe01;
    System__UStrCatN(&local_3c,6);
    local_ac = 0x1c4fe12;
    (**(code **)(**(int **)(iVar5 + 0x920) + 0xe4))(*(int **)(iVar5 + 0x920),local_3c);
    local_ac = 0x1c4fe20;
    (**(code **)(**(int **)(iVar5 + 0x920) + 0x74))(*(int **)(iVar5 + 0x920),&local_58);
    local_ac = local_58;
    local_b0 = &DAT_01c504f4;
    local_b4 = (undefined *)0x1c4fe35;
    Genel__(L"Enerji Maliyeti",&local_60);
    local_b4 = (undefined *)0x1c4fe40;
    K_MRPEmirleriU_GetCaption(local_60,&local_5c);
    local_b4 = local_5c;
    local_b8 = 0xfe4f;
    uStack_b6 = 0x1c4;
    piVar3 = (int *)TDataSet_FieldByName(iVar1,L"ELEKTRIK_MALIYETI");
    local_b8 = 0xfe54;
    uStack_b6 = 0x1c4;
    (**(code **)(*piVar3 + 0x5c))();
    local_c0 = SUB104(in_ST4,0);
    local_bc = (undefined4)((unkuint10)in_ST4 >> 0x20);
    local_b8 = (undefined2)((unkuint10)in_ST4 >> 0x40);
    local_c4 = 0x1c4fe6a;
    in_ST2 = in_ST1;
    SysUtils_FormatFloat(*(undefined4 *)PTR_DAT_026cf1dc,&local_64);
    local_c4 = local_64;
    local_c8 = &DAT_01c50580;
    local_cc = (undefined *)0x1c4fe7a;
    DmGenelU_KPBSimgeD(&local_68);
    local_cc = local_68;
    local_d0 = 0x1c4fe8a;
    System__UStrCatN(&local_54,6);
    local_d0 = 0x1c4fe9b;
    (**(code **)(**(int **)(iVar5 + 0x920) + 0xe4))(*(int **)(iVar5 + 0x920),(undefined4)local_54);
    local_d0 = 0x1c4fea9;
    (**(code **)(**(int **)(iVar5 + 0x920) + 0x74))(*(int **)(iVar5 + 0x920),&local_70);
    local_d0 = CONCAT22(uStack_6e,local_70);
    local_d4 = &DAT_01c504f4;
    local_d8 = 0x1c4febe;
    Genel__(L"Pers.Maliyeti",&local_78);
    local_d8 = 0x1c4fec9;
    K_MRPEmirleriU_GetCaption(local_78,&local_74);
    local_d8 = local_74;
    local_dc = 0xfed8;
    uStack_da = 0x1c4;
    piVar3 = (int *)TDataSet_FieldByName(iVar1,L"PERSONEL_MALIYETI");
    local_dc = 0xfedd;
    uStack_da = 0x1c4;
    (**(code **)(*piVar3 + 0x5c))();
    uVar7 = SUB104(in_ST5,0);
    local_e0 = (undefined4)((unkuint10)in_ST5 >> 0x20);
    local_dc = (undefined2)((unkuint10)in_ST5 >> 0x40);
    in_ST3 = in_ST2;
    SysUtils_FormatFloat(*(undefined4 *)PTR_DAT_026cf1dc,&local_7c);
    puVar11 = &DAT_01c50580;
    uVar4 = local_7c;
    DmGenelU_KPBSimgeD(&local_80);
    puVar10 = local_80;
    System__UStrCatN(&local_6c,6);
    iVar2 = **(int **)(iVar5 + 0x920);
    (**(code **)(iVar2 + 0xe4))(*(int **)(iVar5 + 0x920),local_6c,iVar2,puVar10,puVar11,uVar4,uVar7)
    ;
    (**(code **)(**(int **)(iVar5 + 0x920) + 0x74))(*(int **)(iVar5 + 0x920),&local_88);
    Genel__(&DAT_01c50694,&local_90);
    K_MRPEmirleriU_GetCaption(local_90,&local_8c);
    piVar3 = (int *)TDataSet_FieldByName(iVar1,L"DIGER_MALIYETLER");
    (**(code **)(*piVar3 + 0x5c))();
    uVar8 = SUB108(in_ST6,0);
    uVar9 = (undefined2)((unkuint10)in_ST6 >> 0x40);
    in_ST4 = in_ST3;
    SysUtils_FormatFloat(*(undefined4 *)PTR_DAT_026cf1dc,&local_94);
    uVar4 = CONCAT22(uStack_92,local_94);
    puVar10 = &DAT_01c50580;
    DmGenelU_KPBSimgeD(&local_98);
    uVar7 = local_98;
    System__UStrCatN(&local_84,6);
    iVar2 = **(int **)(iVar5 + 0x920);
    (**(code **)(iVar2 + 0xe4))
              (*(int **)(iVar5 + 0x920),local_84,iVar2,uVar7,puVar10,uVar4,uVar8,uVar9);
    (**(code **)(**(int **)(iVar5 + 0x920) + 0x74))(*(int **)(iVar5 + 0x920),&local_a0);
    Genel__(&DAT_01c506ec,&local_a8);
    K_MRPEmirleriU_GetCaption(local_a8,&local_a4);
    piVar3 = (int *)TDataSet_FieldByName(iVar1,L"MALIYET_GERIDONUSUM_PLN");
    (**(code **)(*piVar3 + 0x5c))();
    uVar8 = SUB108(in_ST7,0);
    uVar9 = (undefined2)((unkuint10)in_ST7 >> 0x40);
    in_ST5 = in_ST4;
    SysUtils_FormatFloat(*(undefined4 *)PTR_DAT_026cf1dc,&local_ac);
    puVar11 = &DAT_01c50580;
    uVar4 = local_ac;
    DmGenelU_KPBSimgeD(&local_b0);
    puVar10 = local_b0;
    System__UStrCatN(&local_9c,6);
    iVar2 = **(int **)(iVar5 + 0x920);
    (**(code **)(iVar2 + 0xe4))
              (*(int **)(iVar5 + 0x920),local_9c,iVar2,puVar10,puVar11,uVar4,uVar8,uVar9);
    (**(code **)(**(int **)(iVar5 + 0x920) + 0x74))(*(int **)(iVar5 + 0x920),&local_b8);
    Genel__(L"Toplam Maliyet",&local_c0);
    K_MRPEmirleriU_GetCaption(local_c0,&local_bc);
    piVar3 = (int *)TDataSet_FieldByName(iVar1,L"TOPLAM_MALIYET");
    (**(code **)(*piVar3 + 0x5c))();
    uVar8 = SUB108(fVar6,0);
    uVar9 = (undefined2)((unkuint10)fVar6 >> 0x40);
    in_ST6 = in_ST5;
    SysUtils_FormatFloat(*(undefined4 *)PTR_DAT_026cf1dc,&local_c4);
    puVar11 = &DAT_01c50580;
    uVar4 = local_c4;
    DmGenelU_KPBSimgeD(&local_c8);
    puVar10 = local_c8;
    System__UStrCatN(&local_b4,6);
    iVar2 = **(int **)(iVar5 + 0x920);
    (**(code **)(iVar2 + 0xe4))
              (*(int **)(iVar5 + 0x920),local_b4,iVar2,puVar10,puVar11,uVar4,uVar8,uVar9);
    (**(code **)(**(int **)(iVar5 + 0x920) + 0x74))(*(int **)(iVar5 + 0x920),&local_d0);
    Genel__(L"Ort.Maliyet",&local_d8);
    K_MRPEmirleriU_GetCaption(local_d8,&local_d4);
    piVar3 = (int *)TDataSet_FieldByName(iVar1,L"ORTALAMA_MALIYET");
    (**(code **)(*piVar3 + 0x5c))();
    in_ST7 = in_ST6;
    SysUtils_FormatFloat(*(undefined4 *)PTR_DAT_026cf1dc,&local_dc);
    uVar4 = CONCAT22(uStack_da,local_dc);
    puVar10 = &DAT_01c50580;
    DmGenelU_KPBSimgeD(&local_e0);
    uVar7 = local_e0;
    System__UStrCatN(&local_cc,6);
    iVar2 = **(int **)(iVar5 + 0x920);
    (**(code **)(iVar2 + 0xe4))(*(int **)(iVar5 + 0x920),local_cc,iVar2,uVar7,puVar10,uVar4);
    piVar3 = (int *)TDataSet_FieldByName(iVar1,L"BLKODU");
    uVar4 = (**(code **)(*piVar3 + 100))();
    (**(code **)(**(int **)(iVar5 + 0xb50) + 0xd4))(*(int **)(iVar5 + 0xb50),uVar4);
    (**(code **)(**(int **)(iVar5 + 0x914) + 0x2a4))();
    local_4c = (double)CONCAT44(0x1c50208,(undefined4)local_4c);
    TDataSet_Next(iVar1);
  }
  local_4c = (double)CONCAT44(0x1c50220,(undefined4)local_4c);
  TDataSet_EnableControls(*(undefined4 *)(iVar5 + 0x914));
  local_4c = (double)CONCAT44(0x1c50234,(undefined4)local_4c);
  TJvCustomDBTreeView_SetDataSource(*(undefined4 *)(local_8 + 0x60c),*(undefined4 *)(iVar5 + 0x928));
  local_4c = (double)CONCAT44(0x1c50242,(undefined4)local_4c);
  TCustomTreeView_FullExpand(*(undefined4 *)(local_8 + 0x60c));
  if (*(int *)(local_8 + 0xb70) != 0) {
    uVar4 = *(undefined4 *)(local_8 + 0xb70);
    *(undefined4 *)(local_8 + 0xb70) = 0;
    local_4c = (double)CONCAT44(0x1c50263,(undefined4)local_4c);
    TObject_Free(uVar4);
  }
  local_4c = (double)CONCAT44(0x1c50272,(undefined4)local_4c);
  piVar3 = (int *)TTreePanel_Create(&PTR_FUN_019e3260,1,local_8);
  *(int **)(local_8 + 0xb70) = piVar3;
  local_4c = (double)CONCAT44(0x1c5028d,(undefined4)local_4c);
  (**(code **)(*piVar3 + 0x78))(piVar3,*(undefined4 *)(local_8 + 0x610));
  piVar3[0xb4] = *(int *)(local_8 + 0x60c);
  piVar3[0xb6] = 0xff0000;
  piVar3[0xb5] = *(int *)(piVar3[0xd] + 0x6c);
  piVar3[0xb7] = (int)&DAT_00f46f83;
  local_4c = (double)CONCAT44(0x1c502cc,(undefined4)local_4c);
  TFont_SetColor(piVar3[0xba],0xffffff);
  piVar3[0xb8] = 0x96;
  piVar3[0xb9] = 0x87;
  piVar3[199] = *(int *)(*(int *)(local_8 + 0xb20) + 0x424);
  local_4c = (double)CONCAT44(0x1c50306,(undefined4)local_4c);
  uVar4 = (**(code **)(**(int **)(local_8 + 0xa14) + 0xec))();
  local_4c = (double)CONCAT44(0x1c50313,(undefined4)local_4c);
  iVar5 = Math_IfThen(uVar4,0xffffffff,1);
  piVar3[0xc6] = iVar5;
  *(undefined1 *)(piVar3 + 200) = 0;
  local_4c = (double)CONCAT44(0x1c50327,(undefined4)local_4c);
  TTreePanel_CreateDiagram(piVar3);
  local_4c = (double)CONCAT44(0x1c50330,(undefined4)local_4c);
  TTreePanel_SetToolsPanel(piVar3,1);
  piVar3[0xbf] = local_8;
  piVar3[0xbe] = (int)&DAT_01c577b8;
  *in_FS_OFFSET = local_44;
  local_3c = L"쀳奚摙ႉ镨씃贁⒅\xffff뫿6";
  local_40 = 0x1c50368;
  TAsGenelCmp_FFormFiltreBitir(*(undefined4 *)PTR_DAT_026cdad8,local_8,*(undefined4 *)(local_8 + 0x398));
  return;
}

