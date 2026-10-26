// adis_GonderExecute  entry=020d6038  body=619 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x40a0e4  System.@InitializeRecord
//   0x40d030  System.LoadResString
//   0x24ed69c  Genel._
//   0xcb6988  JvDBGrid.TJvDBGrid.GetSelCount
//   0x17af33c  AsGenelU.TAsGenelCmp.MesajBilgiExitB
//   0x41ff84  SysUtils.Format
//   0x17af6a8  AsGenelU.TAsGenelCmp.MesajYESNO
//   0x407e58  System.@LStrArrayClr
//   0x40b2f0  System.@DynArrayClear
//   0x40a1bc  System.@FinalizeRecord
//   0x407e34  System.@LStrClr
//   0x4092d4  System.@UStrLAsg
//   0x17bd480  AsGenelU.TAsGenelCmp.FFormFiltreBasla
//   0x936b68  DBGrids.TBookmarkList.GetItem
//   0x618880  DB.TDataSet.GotoBookmark
//   0x1879f80  EAdisyonSenderU.TEAdisyonSender.SendAdisyon
//   0x20d6a44  F_EAdisyonU.TF_EAdisyonF.PrintPDF
//   0x409848  System.@UStrCatN
//   0x17b7520  AsGenelU.TAsGenelCmp.ShellExec
//   0x17bd728  AsGenelU.TAsGenelCmp.FFormFiltreBitir
// --- Referans verilen string'ler ---
//   0x20d64a8  "Dikkat : yukarıda seçilen %d adet adisyon için e-Adisyon gönderimine başlanılacaktır."
//   0x20d6560  "\n"



void adis_GonderExecute(int param_1)

{
  undefined **ppuVar1;
  undefined *puVar2;
  char cVar3;
  undefined4 uVar4;
  int iVar5;
  undefined4 extraout_EDX;
  undefined4 unaff_ESI;
  int iVar6;
  uint *in_FS_OFFSET;
  undefined1 auStack_80 [32];
  undefined1 auStack_60 [12];
  undefined4 uStack_54;
  undefined4 uStack_50;
  undefined4 uStack_4c;
  undefined *puStack_48;
  undefined *puStack_44;
  undefined1 *puStack_40;
  uint uStack_3c;
  undefined *puStack_38;
  undefined1 *puStack_34;
  undefined **ppuStack_30;
  undefined **ppuStack_2c;
  undefined4 uStack_28;
  undefined *puStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  undefined4 uStack_8;
  
  iVar5 = 0x10;
  do {
    uStack_8 = 0;
    iVar5 = iVar5 + -1;
  } while (iVar5 != 0);
  puStack_1c = (undefined1 *)0x20d605b;
  ppuStack_2c = (undefined **)param_1;
  System__InitializeRecord(&uStack_28,&UNK_01876e18);
  puStack_20 = &UNK_020d648d;
  puStack_24 = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = (uint)&puStack_24;
  uStack_28 = *(undefined4 *)((int)ppuStack_2c + 0x414);
  ppuStack_2c = (undefined **)0x20d6080;
  puStack_1c = &stack0xfffffffc;
  System_LoadResString(PTR_PTR_026cf394,&puStack_34);
  ppuStack_2c = (undefined **)0x20d608b;
  Genel__(puStack_34,&ppuStack_30);
  ppuStack_2c = ppuStack_30;
  ppuVar1 = ppuStack_30 + 0xfd;
  ppuStack_30 = (undefined **)0x20d609d;
  iVar5 = TJvDBGrid_GetSelCount(*ppuVar1);
  ppuVar1 = ppuStack_2c;
  ppuStack_2c = (undefined **)0x20d60ae;
  TAsGenelCmp_MesajBilgiExitB(*(undefined4 *)PTR_DAT_026cdad8,iVar5 < 1,ppuVar1);
  if (*(char *)((int)ppuStack_2c + 0x1ea) != '\0') {
    ppuStack_2c = (undefined **)0x20;
    ppuStack_30 = &puStack_38;
    puStack_34 = (undefined1 *)0x20d60ce;
    puStack_40 = (undefined1 *)TJvDBGrid_GetSelCount(uRam00000414);
    uStack_3c = uStack_3c & 0xffffff00;
    puStack_34 = (undefined1 *)0x20d60e4;
    SysUtils_Format(&UNK_020d64a8,&puStack_40,0);
    ppuStack_30 = (undefined **)0x20d60f5;
    iVar5 = TAsGenelCmp_MesajYESNO(*(undefined4 *)PTR_DAT_026cdad8,puStack_38,0);
    puVar2 = puStack_24;
    if (iVar5 == 7) {
      *in_FS_OFFSET = (uint)ppuStack_2c;
      puStack_24 = &UNK_020d6494;
      uStack_28 = 0x20d644e;
      System__LStrArrayClr(auStack_80,4,puVar2);
      uStack_28 = 0x20d645b;
      System__LStrArrayClr(auStack_60,7);
      uStack_28 = 0x20d6469;
      System__DynArrayClear(&puStack_44,&DAT_0041648c);
      uStack_28 = 0x20d6476;
      System__LStrArrayClr(&puStack_38,3);
      uStack_28 = 0x20d6484;
      System__FinalizeRecord(&uStack_28,&UNK_01876e18);
      uStack_28 = 0x20d648c;
      System__LStrClr(&uStack_8);
      return;
    }
  }
  ppuStack_30 = (undefined **)0x20d6108;
  System__UStrLAsg(&uStack_8,0);
  ppuStack_30 = (undefined **)0x0;
  puStack_34 = (undefined1 *)0x20d6122;
  TAsGenelCmp_FFormFiltreBasla(*(undefined4 *)PTR_DAT_026cdad8,ppuStack_2c,*(undefined4 *)((int)ppuStack_2c + 0x398)
              );
  puStack_38 = &UNK_020d642d;
  uStack_3c = *in_FS_OFFSET;
  *in_FS_OFFSET = (uint)&uStack_3c;
  puStack_44 = &UNK_020d624a;
  puStack_48 = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = (uint)&puStack_48;
  uStack_4c = 0x20d614c;
  puStack_40 = &stack0xfffffffc;
  puStack_34 = &stack0xfffffffc;
  iVar5 = TJvDBGrid_GetSelCount(*(undefined4 *)((int)ppuStack_2c + 0x3f4));
  if (-1 < iVar5 + -1) {
    iVar6 = 0;
    do {
      uStack_4c = 0x20d6173;
      TBookmarkList_GetItem(*(undefined4 *)(*(int *)((int)ppuStack_2c + 0x3f4) + 0x38c),iVar6,&puStack_44);
      uStack_4c = 0x20d6184;
      TDataSet_GotoBookmark(*(undefined4 *)((int)ppuStack_2c + 0x490),puStack_44);
      uStack_4c = 0x20d6192;
      uStack_50 = (**(code **)(**(int **)((int)ppuStack_2c + 0x494) + 0x68))();
      uStack_54 = 0x20d61a5;
      uStack_4c = extraout_EDX;
      TEAdisyonSender_SendAdisyon(*(undefined4 *)((int)ppuStack_2c + 0x5d0),&uStack_28);
      if ((char)uStack_28 != '\0') {
        uStack_4c = 0x20d61bc;
        uVar4 = (**(code **)(**(int **)((int)ppuStack_2c + 0x5a8) + 0xec))();
        uStack_4c = 0x20d61c9;
        cVar3 = TF_EAdisyonF_PrintPDF(ppuStack_2c,unaff_ESI,uVar4);
        if (cVar3 == '\0') {
          uStack_4c = uStack_8;
          uStack_50 = 0x20d61e1;
          (**(code **)(**(int **)((int)ppuStack_2c + 0x4a0) + 0x74))
                    (*(int **)((int)ppuStack_2c + 0x4a0),&puStack_48);
          puStack_44 = puStack_48;
          puStack_48 = &UNK_020d6560;
          uStack_4c = 0x20d61f6;
          System__UStrCatN(&uStack_8,3);
        }
        uStack_4c = 0x20d6207;
        cVar3 = (**(code **)(**(int **)((int)ppuStack_2c + 0x5ac) + 0xec))();
        if (cVar3 != '\0') {
          uStack_4c = 0x20d621c;
          TAsGenelCmp_ShellExec(*(undefined4 *)PTR_DAT_026cdad8,unaff_ESI,0);
        }
      }
      iVar6 = iVar6 + 1;
      iVar5 = iVar5 + -1;
    } while (iVar5 != 0);
  }
  *in_FS_OFFSET = (uint)puStack_48;
  puStack_40 = &UNK_020d6251;
  puStack_44 = (undefined *)0x20d6249;
  TAsGenelCmp_FFormFiltreBitir(*(undefined4 *)PTR_DAT_026cdad8,ppuStack_2c,*(undefined4 *)((int)ppuStack_2c + 0x398)
              );
  return;
}

