// guns_KayitEkle  entry=0239149c  body=915 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x40867c  System.@LStrAddRef
//   0x617e34  DB.TDataSet.Append
//   0x6163b0  DB.TDataSet.FieldByName
//   0x17995b0  AsGenelU.TAsGenelCmp.DBDateValueAktar2
//   0x437398  Variants.@VarToBool
//   0x409a70  System.@UStrCopy
//   0x409a08  System.@UStrEqual
//   0x41ce04  SysUtils.IntToStr
//   0x41d180  SysUtils.StrToInt64Def
//   0x179565c  AsGenelU.TAsGenelCmp.ColorToHTML
//   0x407e58  System.@LStrArrayClr
//   0x434f1c  Variants.@VarClr
//   0x407e34  System.@LStrClr
// --- Referans verilen string'ler ---
//   0x2391888  "KODU"
//   0x23918a4  "GELIR"



void guns_KayitEkle(undefined4 param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4,
                   undefined4 param_5,float10 param_6,float10 param_7,undefined1 param_8,
                   undefined4 param_9,int param_10)

{
  undefined1 *puVar1;
  undefined *puVar2;
  char cVar3;
  int *piVar4;
  undefined4 uVar5;
  int iVar6;
  undefined4 *puVar7;
  int *in_FS_OFFSET;
  undefined1 uVar8;
  undefined4 uStack_54;
  undefined4 uStack_50;
  undefined4 uStack_4c;
  undefined4 uStack_48;
  undefined4 uStack_44;
  undefined4 uStack_40;
  undefined4 uStack_3c;
  undefined4 uStack_38;
  undefined8 uStack_34;
  int iStack_2c;
  undefined *puStack_28;
  undefined1 *puStack_24;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  iVar6 = 9;
  do {
    iVar6 = iVar6 + -1;
  } while (iVar6 != 0);
  LOCK();
  UNLOCK();
  uStack_c = 0;
  puStack_24 = (undefined1 *)0x23914c3;
  uStack_8 = param_2;
  System__LStrAddRef(param_2);
  puStack_24 = (undefined1 *)0x23914cb;
  System__LStrAddRef(uStack_c);
  puStack_24 = (undefined1 *)0x23914d3;
  System__LStrAddRef(param_9);
  puVar7 = (undefined4 *)(param_10 + 0x4c);
  puStack_28 = &UNK_0239182f;
  iStack_2c = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_2c;
  uStack_34 = (double)CONCAT44(0x23914ee,(undefined4)uStack_34);
  puStack_24 = &stack0xfffffffc;
  TDataSet_Append(*puVar7);
  uStack_34 = (double)CONCAT44(0x23914fa,(undefined4)uStack_34);
  piVar4 = (int *)TDataSet_FieldByName(*puVar7,L"ACIKLAMA");
  uStack_34 = (double)CONCAT44(0x2391505,(undefined4)uStack_34);
  (**(code **)(*piVar4 + 0xe4))(piVar4,uStack_8);
  uStack_34 = (double)CONCAT44(0x2391511,(undefined4)uStack_34);
  piVar4 = (int *)TDataSet_FieldByName(*puVar7,L"MASTER");
  uStack_34 = (double)CONCAT44(0x239151d,(undefined4)uStack_34);
  (**(code **)(*piVar4 + 0xb8))(piVar4,param_8);
  uStack_34 = (double)CONCAT44(0x2391529,(undefined4)uStack_34);
  piVar4 = (int *)TDataSet_FieldByName(*puVar7,&UNK_02391888);
  uStack_34 = (double)CONCAT44(0x2391533,(undefined4)uStack_34);
  (**(code **)(*piVar4 + 0xd4))(piVar4,param_1);
  if ((float10)0.0 < param_7) {
    uStack_34 = (double)param_7;
    uStack_38 = 0x2391558;
    piVar4 = (int *)TDataSet_FieldByName(*puVar7,&UNK_023918a4);
    uStack_38 = 0x2391560;
    (**(code **)(*piVar4 + 0xcc))();
  }
  if ((float10)0.0 < param_6) {
    uStack_34 = (double)param_6;
    uStack_38 = 0x2391585;
    piVar4 = (int *)TDataSet_FieldByName(*puVar7,L"GIDER");
    uStack_38 = 0x239158d;
    (**(code **)(*piVar4 + 0xcc))();
  }
  uStack_34 = (double)CONCAT44(param_5,param_4);
  uStack_38 = 0x239159f;
  uVar5 = TDataSet_FieldByName(*puVar7,L"TARIHI");
  uStack_38 = 0x23915ac;
  TAsGenelCmp_DBDateValueAktar2(*(undefined4 *)(param_10 + -4),uVar5);
  uStack_34 = (double)CONCAT44(0x23915b8,(undefined4)uStack_34);
  piVar4 = (int *)TDataSet_FieldByName(*puVar7,L"GELIR_TOPLA");
  uStack_34 = (double)CONCAT44(0x23915c3,(undefined4)uStack_34);
  (**(code **)(*piVar4 + 0xe4))(piVar4,uStack_c);
  uStack_34 = (double)CONCAT44(0x23915cf,(undefined4)uStack_34);
  piVar4 = (int *)TDataSet_FieldByName(*puVar7,L"GIDER_TOPLA");
  uStack_34 = (double)CONCAT44(0x23915da,(undefined4)uStack_34);
  (**(code **)(*piVar4 + 0xe4))(piVar4,param_9);
  uStack_34 = (double)CONCAT44(0x23915e6,(undefined4)uStack_34);
  piVar4 = (int *)TDataSet_FieldByName(*puVar7,L"MASTER");
  uStack_34 = (double)CONCAT44(0x23915f1,(undefined4)uStack_34);
  (**(code **)(*piVar4 + 0x84))(piVar4,&stack0xffffffe0);
  uStack_34 = (double)CONCAT44(0x23915f9,(undefined4)uStack_34);
  cVar3 = Variants__VarToBool(&stack0xffffffe0);
  if (cVar3 == '\0') {
    uStack_34 = (double)CONCAT44(0x239165a,(undefined4)uStack_34);
    piVar4 = (int *)TDataSet_FieldByName(*puVar7,&UNK_02391888);
    uStack_34 = (double)CONCAT44(0x2391662,(undefined4)uStack_34);
    (**(code **)(*piVar4 + 0x74))(piVar4,&uStack_10);
    uStack_34 = (double)CONCAT44(0x239166e,(undefined4)uStack_34);
    piVar4 = (int *)TDataSet_FieldByName(*puVar7,&UNK_02391888);
    uStack_34 = (double)CONCAT44(0x2391676,(undefined4)uStack_34);
    (**(code **)(*piVar4 + 0x74))(piVar4,&iStack_2c);
    uVar8 = iStack_2c == 0;
    uVar5 = 0;
    if (!(bool)uVar8) {
      uVar8 = (undefined4 *)(iStack_2c + -4) == (undefined4 *)0x0;
      uVar5 = *(undefined4 *)(iStack_2c + -4);
    }
    uStack_34._4_4_ = &uStack_34;
    uStack_34._0_4_ = 0x239169b;
    System__UStrCopy(uStack_10,uVar5,1);
    uVar5 = (undefined4)uStack_34;
    uStack_34._0_4_ = 0x23916a8;
    System__UStrEqual(uVar5,&UNK_02391978);
    if ((bool)uVar8) {
      uStack_34._0_4_ = 0x23916b7;
      SysUtils_IntToStr(0xb4f5f2,&uStack_38);
      uStack_34._0_4_ = uStack_38;
      uStack_38 = 0x23916c7;
      piVar4 = (int *)TDataSet_FieldByName(*puVar7,L"BACKCOLOR");
      uVar5 = (undefined4)uStack_34;
      uStack_34._0_4_ = 0x23916d0;
      (**(code **)(*piVar4 + 0xe4))(piVar4,uVar5);
      uStack_34._0_4_ = 0x23916da;
      SysUtils_IntToStr(0,&uStack_3c);
      uStack_34._0_4_ = uStack_3c;
      uStack_38 = 0x23916ea;
      piVar4 = (int *)TDataSet_FieldByName(*puVar7,L"FONTCOLOR");
      uVar5 = (undefined4)uStack_34;
      uStack_34 = (double)CONCAT44(uStack_34._4_4_,0x23916f3);
      (**(code **)(*piVar4 + 0xe4))(piVar4,uVar5);
    }
    else {
      uStack_34._0_4_ = 0x2391702;
      SysUtils_IntToStr(0xffffff,&uStack_40);
      uStack_34._0_4_ = uStack_40;
      uStack_38 = 0x2391712;
      piVar4 = (int *)TDataSet_FieldByName(*puVar7,L"BACKCOLOR");
      uVar5 = (undefined4)uStack_34;
      uStack_34._0_4_ = 0x239171b;
      (**(code **)(*piVar4 + 0xe4))(piVar4,uVar5);
      uStack_34._0_4_ = 0x2391725;
      SysUtils_IntToStr(0,&uStack_44);
      uStack_34._0_4_ = uStack_44;
      uStack_38 = 0x2391735;
      piVar4 = (int *)TDataSet_FieldByName(*puVar7,L"FONTCOLOR");
      uVar5 = (undefined4)uStack_34;
      uStack_34 = (double)CONCAT44(uStack_34._4_4_,0x239173e);
      (**(code **)(*piVar4 + 0xe4))(piVar4,uVar5);
    }
  }
  else {
    uStack_34 = (double)CONCAT44(0x239160a,(undefined4)uStack_34);
    SysUtils_IntToStr(0xff,&puStack_24);
    uStack_34._4_4_ = (undefined8 *)puStack_24;
    uStack_34._0_4_ = 0x239161a;
    piVar4 = (int *)TDataSet_FieldByName(*puVar7,L"BACKCOLOR");
    puVar1 = (undefined1 *)uStack_34._4_4_;
    uStack_34 = (double)CONCAT44(0x2391623,(undefined4)uStack_34);
    (**(code **)(*piVar4 + 0xe4))(piVar4,puVar1);
    uStack_34 = (double)CONCAT44(0x2391630,(undefined4)uStack_34);
    SysUtils_IntToStr(0xffffff,&puStack_28);
    uStack_34._4_4_ = (undefined8 *)puStack_28;
    uStack_34._0_4_ = 0x2391640;
    piVar4 = (int *)TDataSet_FieldByName(*puVar7,L"FONTCOLOR");
    puVar2 = (undefined *)uStack_34._4_4_;
    uStack_34 = (double)CONCAT44(0x2391649,(undefined4)uStack_34);
    (**(code **)(*piVar4 + 0xe4))(piVar4,puVar2);
  }
  if (*(char *)(*(int *)(param_10 + -8) + 0x44) == '\x01') {
    uStack_34 = 0.0;
    uStack_38 = 0x239175e;
    piVar4 = (int *)TDataSet_FieldByName(*puVar7,L"BACKCOLOR");
    uStack_38 = 0x2391766;
    (**(code **)(*piVar4 + 0x74))(piVar4,&uStack_4c);
    uStack_38 = 0x239176e;
    uVar5 = SysUtils_StrToInt64Def(uStack_4c);
    uStack_34 = (double)CONCAT44(0x239177e,(undefined4)uStack_34);
    TAsGenelCmp_ColorToHTML(*(undefined4 *)(param_10 + -4),uVar5,&uStack_48);
    uStack_34._4_4_ = (undefined8 *)uStack_48;
    uStack_34._0_4_ = 0x239178e;
    piVar4 = (int *)TDataSet_FieldByName(*puVar7,L"BACKCOLOR");
    uVar5 = uStack_34._4_4_;
    uStack_34 = (double)CONCAT44(0x2391797,(undefined4)uStack_34);
    (**(code **)(*piVar4 + 0xe4))(piVar4,uVar5);
    uStack_34 = 0.0;
    uStack_38 = 0x23917a7;
    piVar4 = (int *)TDataSet_FieldByName(*puVar7,L"FONTCOLOR");
    uStack_38 = 0x23917af;
    (**(code **)(*piVar4 + 0x74))(piVar4,&uStack_54);
    uStack_38 = 0x23917b7;
    uVar5 = SysUtils_StrToInt64Def(uStack_54);
    uStack_34 = (double)CONCAT44(0x23917c7,(undefined4)uStack_34);
    TAsGenelCmp_ColorToHTML(*(undefined4 *)(param_10 + -4),uVar5,&uStack_50);
    uStack_34._4_4_ = (undefined8 *)uStack_50;
    uStack_34._0_4_ = 0x23917d7;
    piVar4 = (int *)TDataSet_FieldByName(*puVar7,L"FONTCOLOR");
    uVar5 = uStack_34._4_4_;
    uStack_34 = (double)CONCAT44(0x23917e0,(undefined4)uStack_34);
    (**(code **)(*piVar4 + 0xe4))(piVar4,uVar5);
  }
  uStack_34 = (double)CONCAT44(0x23917ea,(undefined4)uStack_34);
  (**(code **)(*(int *)*puVar7 + 0x2a4))();
  puVar1 = puStack_24;
  *in_FS_OFFSET = iStack_2c;
  puStack_24 = &UNK_02391836;
  puStack_28 = (undefined *)0x2391804;
  System__LStrArrayClr(&uStack_54,9,puVar1);
  puStack_28 = (undefined *)0x2391811;
  System__LStrArrayClr(&iStack_2c,3);
  puStack_28 = (undefined *)0x2391819;
  Variants__VarClr(&stack0xffffffe0);
  puStack_28 = (undefined *)0x2391826;
  System__LStrArrayClr(&uStack_10,3);
  puStack_28 = (undefined *)0x239182e;
  System__LStrClr(&param_9);
  return;
}

