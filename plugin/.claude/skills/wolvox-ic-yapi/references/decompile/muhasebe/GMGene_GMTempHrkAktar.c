// GMGenelU_GMTempHrkAktar  entry=01978c44  body=2733 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1978c44  GMGenelU.GMTempHrkAktar
//   0x40867c  System.@LStrAddRef
//   0x17b56ac  AsGenelU.TAsGenelCmp.SayiYuvarla
//   0x41c2c0  SysUtils.Trim
//   0x197ca7c  GMGenelU.GMPlanLocate
//   0x197719c  GMGenelU.GMDetayHesapKontrol
//   0x24ed69c  Genel._
//   0x409848  System.@UStrCatN
//   0x409764  System.@UStrCat3
//   0x41ff84  SysUtils.Format
//   0x454f28  Classes.TStringList.Create
//   0x6178cc  DB.TDataSet.First
//   0x409a08  System.@UStrEqual
//   0x4094ac  System.@UStrFromLStr
//   0x1978bdc  GMGenelU.GetMMerkeziCount
//   0x617be8  DB.TDataSet.Next
//   0x617e34  DB.TDataSet.Append
//   0x617ce8  DB.TDataSet.Edit
//   0x4092d4  System.@UStrLAsg
//   0x409a70  System.@UStrCopy
//   0x4094d4  System.@LStrFromUStr
//   0x1978b5c  GMGenelU.GetParam
//   0x42250c  SysUtils.StrToFloatDef
//   0x41d104  SysUtils.StrToIntDef
//   0x61517c  DB.TDataSet.GetActive
//   0x615030  DB.TDataSet.Open
//   0x25bd0ec  AnaFormU.DovizKullan
//   0x406a0c  System.TObject.Free
//   0x407e58  System.@LStrArrayClr
//   0x407e34  System.@LStrClr
// --- Referans verilen string'ler ---
//   0x197974c  "hesap kodu belirtilmemiş."
//   0x197978c  "nolu hesap kodu hesap planında bulunamadı."



void GMGenelU_GMTempHrkAktar(undefined4 param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4,
                 char param_5,undefined4 param_6,undefined4 param_7,undefined4 param_8,
                 undefined4 param_9,char param_10,undefined4 param_11,undefined4 param_12,
                 int param_13,int param_14,undefined4 param_15,undefined4 param_16,float10 param_17,
                 undefined4 param_18,undefined4 param_19,ushort param_20,uint param_21,
                 undefined4 param_22,undefined2 param_23)

{
  double dVar1;
  int *piVar2;
  undefined *puVar3;
  undefined1 *puVar4;
  char cVar5;
  undefined4 uVar6;
  int extraout_EDX;
  int extraout_EDX_00;
  undefined4 unaff_EBX;
  undefined4 uVar7;
  undefined4 *in_FS_OFFSET;
  bool bVar8;
  undefined1 uVar9;
  float10 in_ST0;
  float10 fVar10;
  float10 fVar11;
  float10 fVar12;
  float10 fVar13;
  float10 fVar14;
  float10 fVar15;
  float10 fVar16;
  float10 fVar17;
  float10 in_ST1;
  float10 in_ST2;
  float10 in_ST3;
  float10 in_ST4;
  float10 in_ST5;
  float10 in_ST6;
  undefined4 local_f4;
  undefined4 local_f0;
  undefined4 local_ec;
  undefined4 local_e8;
  undefined4 local_e4;
  undefined4 local_e0;
  undefined4 local_dc;
  undefined4 local_d8;
  undefined4 local_d4;
  undefined8 local_d0;
  undefined8 local_c8;
  undefined8 local_c0;
  undefined8 local_b8;
  undefined2 uStack_b0;
  undefined2 uStack_ae;
  undefined1 *local_ac;
  undefined8 local_a8;
  undefined8 *local_a0;
  undefined8 local_9c;
  undefined1 local_94 [4];
  undefined4 local_90;
  undefined1 local_8c;
  undefined1 uStack_8b;
  undefined4 local_88;
  undefined4 local_84;
  uint local_80;
  undefined8 local_7c;
  undefined4 local_74;
  int local_70;
  undefined2 local_6c;
  undefined2 uStack_6a;
  uint *puStack_68;
  undefined8 local_64;
  undefined8 uStack_5c;
  undefined2 local_54;
  undefined2 uStack_52;
  undefined4 uStack_50;
  undefined8 local_4c;
  undefined8 uStack_44;
  undefined2 local_3c;
  undefined2 uStack_3a;
  uint uStack_38;
  undefined8 local_34;
  undefined8 local_2c;
  undefined1 *puStack_24;
  int iVar18;
  int *local_14;
  undefined4 local_10;
  undefined4 local_c;
  int *local_8;
  
  local_14 = (int *)0x1d;
  do {
    local_14 = (int *)((int)local_14 + -1);
  } while (local_14 != (int *)0x0);
  LOCK();
  UNLOCK();
  puStack_24 = (undefined1 *)0x1978c6d;
  local_10 = param_2;
  local_c = param_1;
  local_8 = local_14;
  System__LStrAddRef(param_1);
  puStack_24 = (undefined1 *)0x1978c75;
  System__LStrAddRef(local_10);
  puStack_24 = (undefined1 *)0x1978c7d;
  System__LStrAddRef(param_16);
  puStack_24 = (undefined1 *)0x1978c85;
  System__LStrAddRef(param_15);
  puStack_24 = (undefined1 *)0x1978c8d;
  System__LStrAddRef(param_12);
  puStack_24 = (undefined1 *)0x1978c95;
  System__LStrAddRef(param_11);
  puStack_24 = (undefined1 *)0x1978c9d;
  System__LStrAddRef(param_9);
  puStack_24 = (undefined1 *)0x1978ca5;
  System__LStrAddRef(param_8);
  puStack_24 = (undefined1 *)0x1978cad;
  System__LStrAddRef(param_7);
  puStack_24 = (undefined1 *)0x1978cb5;
  System__LStrAddRef(param_6);
  puVar3 = PTR_DAT_026cf018;
  local_2c = (double)CONCAT44(&DAT_019796f1,*in_FS_OFFSET);
  *in_FS_OFFSET = &local_2c;
  iVar18 = 0;
  local_34 = (double)(ulonglong)CONCAT24(param_23,param_22);
  uStack_38 = param_21;
  fVar10 = (float10)*(short *)PTR_DAT_026d0dd4;
  uStack_44._0_4_ = SUB104(fVar10,0);
  uStack_44._4_4_ = (undefined4)((unkuint10)fVar10 >> 0x20);
  local_3c = (undefined2)((unkuint10)fVar10 >> 0x40);
  local_4c = (double)CONCAT44(0x1978cf5,(undefined4)local_4c);
  fVar12 = in_ST6;
  puStack_24 = &stack0xfffffffc;
  TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
  fVar10 = in_ST1;
  if (in_ST0 <= (float10)0.0) {
    local_4c = (double)(ulonglong)CONCAT24(param_20,param_19);
    uStack_50 = param_18;
    fVar10 = (float10)*(short *)PTR_DAT_026d0dd4;
    uStack_5c._0_4_ = SUB104(fVar10,0);
    uStack_5c._4_4_ = (uint)((unkuint10)fVar10 >> 0x20);
    local_54 = (undefined2)((unkuint10)fVar10 >> 0x40);
    local_64 = (double)CONCAT44(0x1978d28,(int)local_64);
    fVar10 = in_ST2;
    in_ST2 = in_ST3;
    in_ST3 = in_ST4;
    in_ST4 = in_ST5;
    in_ST5 = in_ST6;
    in_ST6 = fVar12;
    TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
    if (in_ST1 <= (float10)0.0) goto LAB_01979659;
  }
  if (param_5 != '\0') {
    local_64 = (double)CONCAT44(0x1978d4d,(int)local_64);
    SysUtils_Trim(local_c,&local_70);
    if (local_70 == 0) {
      iVar18 = 1;
    }
    else {
      local_64 = (double)CONCAT44(0x1978d69,(int)local_64);
      cVar5 = GMGenelU_GMPlanLocate(L"HESAP_KODU",local_c);
      if (cVar5 == '\0') {
        iVar18 = 2;
      }
      else {
        local_64 = (double)CONCAT44(0x1978d82,(int)local_64);
        cVar5 = GMGenelU_GMDetayHesapKontrol(local_c,0,0);
        if (cVar5 != '\0') {
          iVar18 = 3;
        }
      }
    }
    if (iVar18 != 0) {
      if (iVar18 == 1) {
        local_64 = (double)CONCAT44(local_10,&DAT_0197973c);
        puStack_68 = (uint *)0x1978db2;
        Genel__(&DAT_0197974c,(int)&local_7c + 4);
        puStack_68 = (uint *)local_7c._4_4_;
        local_6c = 0x8dc2;
        uStack_6a = 0x197;
        System__UStrCatN(&local_74,3);
        piVar2 = *(int **)(*(int *)(*(int *)(*(int *)PTR_DAT_026ce3fc + 0x48) + 0x3a0) + 0x2a0);
        local_6c = 0x8de0;
        uStack_6a = 0x197;
        (**(code **)(*piVar2 + 0x38))(piVar2,local_74);
      }
      if (iVar18 == 2) {
        local_64 = (double)CONCAT44(local_10,&DAT_0197973c);
        puStack_68 = &local_80;
        local_6c = 0x8e02;
        uStack_6a = 0x197;
        Genel__(&DAT_0197978c,&local_88);
        local_6c = 0x8e15;
        uStack_6a = 0x197;
        System__UStrCat3(&local_84,L"\"%s\" ",local_88);
        fVar10 = _local_94;
        _local_94 = CONCAT44(local_c,local_94);
        uStack_8b = SUB101(fVar10,9);
        _local_94 = CONCAT18(0x11,_local_94);
        local_6c = 0x8e37;
        uStack_6a = 0x197;
        SysUtils_Format(local_84,&local_90,0);
        puStack_68 = (uint *)local_80;
        local_6c = 0x8e47;
        uStack_6a = 0x197;
        System__UStrCatN(&local_7c,3);
        piVar2 = *(int **)(*(int *)(*(int *)(*(int *)PTR_DAT_026ce3fc + 0x48) + 0x3a0) + 0x2a0);
        local_6c = 0x8e65;
        uStack_6a = 0x197;
        (**(code **)(*piVar2 + 0x38))(piVar2,(undefined4)local_7c);
      }
      if (iVar18 == 3) {
        local_64 = (double)CONCAT44(local_10,&DAT_0197973c);
        puStack_68 = (uint *)((int)&local_9c + 4);
        local_6c = 0x8e8e;
        uStack_6a = 0x197;
        Genel__(L"nolu hesaba ait detay hesaplar var.",&local_a0);
        local_6c = 0x8ea4;
        uStack_6a = 0x197;
        System__UStrCat3(&local_9c,L"\"%s\" ",local_a0);
        fVar10 = _local_94;
        _local_94 = CONCAT44(local_c,local_94);
        uStack_8b = SUB101(fVar10,9);
        _local_94 = CONCAT18(0x11,_local_94);
        local_6c = 0x8ec9;
        uStack_6a = 0x197;
        SysUtils_Format((undefined4)local_9c,&local_90,0);
        puStack_68 = (uint *)local_9c._4_4_;
        local_6c = 0x8edf;
        uStack_6a = 0x197;
        System__UStrCatN(local_94,3);
        piVar2 = *(int **)(*(int *)(*(int *)(*(int *)PTR_DAT_026ce3fc + 0x48) + 0x3a0) + 0x2a0);
        local_6c = 0x8f00;
        uStack_6a = 0x197;
        (**(code **)(*piVar2 + 0x38))(piVar2,local_94);
      }
      goto LAB_01979659;
    }
  }
  local_64 = (double)CONCAT44(0x1978f11,(int)local_64);
  local_8 = (int *)TStringList_Create(&PTR_FUN_00447384,1);
  local_64 = (double)CONCAT44(0x1978f1f,(int)local_64);
  (**(code **)(*local_8 + 0x2c))(local_8,param_15);
  uVar6 = *(undefined4 *)(*(int *)puVar3 + 0x8c);
  local_64._4_4_ = 0x1978f2e;
  TDataSet_First(uVar6);
  uVar7 = unaff_EBX;
  while( true ) {
    cVar5 = (char)uVar7;
    if (*(char *)(*(int *)(*(int *)puVar3 + 0x8c) + 0xa5) != '\0') break;
    if (param_10 == '\0') {
LAB_01978ff1:
      uVar7 = 0;
    }
    else {
      local_64 = (double)CONCAT44(0x1978f4a,(int)local_64);
      local_64._0_4_ = (**(code **)(**(int **)(*(int *)puVar3 + 0xdc) + 0x68))();
      puStack_68 = (uint *)0x1978f59;
      local_64._4_4_ = extraout_EDX;
      iVar18 = (**(code **)(**(int **)(*(int *)puVar3 + 0xd8) + 0x68))();
      uVar9 = extraout_EDX_00 == local_64._4_4_ && iVar18 == (int)local_64;
      if (extraout_EDX_00 != local_64._4_4_ || iVar18 != (int)local_64) goto LAB_01978ff1;
      local_64 = (double)CONCAT44(0x1978f7d,(int)local_64);
      (**(code **)(**(int **)(*(int *)puVar3 + 0x90) + 0x74))
                (*(int **)(*(int *)puVar3 + 0x90),(int)&local_a8 + 4);
      local_64._4_4_ = 0x1978f8b;
      System__UStrEqual(local_c,local_a8._4_4_);
      if (!(bool)uVar9) goto LAB_01978ff1;
      local_64._4_4_ = 0x1978f9a;
      iVar18 = (**(code **)(**(int **)(*(int *)puVar3 + 0xf4) + 100))();
      if (iVar18 != 0) goto LAB_01978ff1;
      local_64._4_4_ = 0x1978faf;
      iVar18 = (**(code **)(**(int **)(*(int *)puVar3 + 0xe8) + 100))();
      uVar9 = iVar18 == param_13;
      if (!(bool)uVar9) goto LAB_01978ff1;
      local_64 = (double)CONCAT44(0x1978fc7,(int)local_64);
      (**(code **)(**(int **)(*(int *)puVar3 + 0xec) + 0x7c))
                (*(int **)(*(int *)puVar3 + 0xec),&local_ac);
      local_64 = (double)CONCAT44(0x1978fd8,(int)local_64);
      System__UStrFromLStr(&local_a8,local_ac);
      local_64._4_4_ = 0x1978fe6;
      System__UStrEqual(param_12,(undefined4)local_a8);
      if (!(bool)uVar9) goto LAB_01978ff1;
      local_64._4_4_ = 0x1978fed;
      iVar18 = GMGenelU_GetMMerkeziCount();
      if (iVar18 != 0) goto LAB_01978ff1;
      uVar7 = 1;
    }
    cVar5 = (char)uVar7;
    if (cVar5 != '\0') break;
    local_64._4_4_ = 0x1979002;
    TDataSet_Next(uVar6);
  }
  if (cVar5 == '\0') {
    local_64 = (double)CONCAT44(0x197902b,(int)local_64);
    TDataSet_Append(uVar6);
  }
  else {
    local_64 = (double)CONCAT44(0x1979022,(int)local_64);
    TDataSet_Edit(uVar6);
  }
  local_64 = (double)CONCAT44(0x197903e,(int)local_64);
  (**(code **)(**(int **)(*(int *)puVar3 + 0x90) + 0xe4))(*(int **)(*(int *)puVar3 + 0x90),local_c);
  local_64 = (double)(ulonglong)CONCAT24(param_23,param_22);
  puStack_68 = (uint *)param_21;
  fVar11 = (float10)*(short *)PTR_DAT_026d0dd4;
  local_74 = SUB104(fVar11,0);
  local_70 = (int)((unkuint10)fVar11 >> 0x20);
  local_6c = (undefined2)((unkuint10)fVar11 >> 0x40);
  local_7c = (double)CONCAT44(0x1979065,(undefined4)local_7c);
  fVar13 = fVar12;
  TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
  local_b8._0_4_ = SUB104(fVar10,0);
  local_b8._4_4_ = (undefined1 *)((unkuint10)fVar10 >> 0x20);
  uStack_b0 = (undefined2)((unkuint10)fVar10 >> 0x40);
  piVar2 = *(int **)(*(int *)puVar3 + 0x94);
  local_7c = (double)CONCAT44(0x197907b,(undefined4)local_7c);
  (**(code **)(*piVar2 + 0x5c))();
  local_7c = (double)((float10)CONCAT28(uStack_b0,CONCAT44(local_b8._4_4_,(undefined1 *)local_b8)) +
                     in_ST2);
  local_80 = 0x1979094;
  fVar10 = fVar13;
  (**(code **)(*piVar2 + 0xcc))();
  local_80 = (uint)param_20;
  local_84 = param_19;
  local_88 = param_18;
  _local_94 = (float10)*(short *)PTR_DAT_026d0dd4;
  local_9c = (double)CONCAT44(0x19790bb,(undefined4)local_9c);
  fVar14 = fVar10;
  TAsGenelCmp_SayiYuvarla(*(undefined4 *)PTR_DAT_026cdad8,0);
  local_b8._0_4_ = SUB104(in_ST3,0);
  local_b8._4_4_ = (undefined1 *)((unkuint10)in_ST3 >> 0x20);
  uStack_b0 = (undefined2)((unkuint10)in_ST3 >> 0x40);
  piVar2 = *(int **)(*(int *)puVar3 + 0x98);
  local_9c = (double)CONCAT44(0x19790d1,(undefined4)local_9c);
  (**(code **)(*piVar2 + 0x5c))();
  local_9c = (double)((float10)CONCAT28(uStack_b0,CONCAT44(local_b8._4_4_,(undefined1 *)local_b8)) +
                     in_ST4);
  local_a0 = (undefined8 *)0x19790ea;
  fVar11 = fVar14;
  (**(code **)(*piVar2 + 0xcc))();
  local_a0 = (undefined8 *)0x19790f8;
  SysUtils_Trim(param_11,(int)&local_c0 + 4);
  bVar8 = local_c0._4_4_ == 0;
  local_a0 = (undefined8 *)0x1979115;
  (**(code **)(**(int **)(*(int *)puVar3 + 0xb4) + 0x7c))
            (*(int **)(*(int *)puVar3 + 0xb4),&local_c0);
  local_a0 = (undefined8 *)0x1979123;
  System__UStrFromLStr(&local_14,(undefined1 *)local_c0);
  if (bVar8) {
    local_a0 = (undefined8 *)0x197913f;
    System__UStrLAsg(&stack0xffffffe8,local_14);
  }
  else {
    local_a0 = (undefined8 *)0x1979132;
    System__UStrLAsg(&stack0xffffffe8,param_11);
  }
  local_a0 = &local_c8;
  local_a8 = (double)CONCAT44(0x1979158,(undefined4)local_a8);
  System__UStrCopy(unaff_EBX,1,100);
  local_a8 = (double)CONCAT44(0x197916e,(undefined4)local_a8);
  System__LStrFromUStr((int)&local_c8 + 4,(undefined1 *)local_c8,0);
  local_a8 = (double)CONCAT44(0x1979184,(undefined4)local_a8);
  (**(code **)(**(int **)(*(int *)puVar3 + 0xa0) + 0xec))
            (*(int **)(*(int *)puVar3 + 0xa0),local_c8._4_4_);
  piVar2 = *(int **)(*(int *)puVar3 + 0xa4);
  local_a8 = (double)CONCAT44(0x1979193,(undefined4)local_a8);
  (**(code **)(*piVar2 + 0x5c))();
  local_a8 = (double)(param_17 + in_ST5);
  local_ac = (undefined1 *)0x19791a9;
  fVar15 = fVar11;
  fVar16 = fVar11;
  (**(code **)(*piVar2 + 0xcc))();
  local_ac = (undefined1 *)0x19791bc;
  (**(code **)(**(int **)(*(int *)puVar3 + 0xe8) + 0xd4))(*(int **)(*(int *)puVar3 + 0xe8),param_13)
  ;
  local_ac = (undefined1 *)0x19791cf;
  (**(code **)(**(int **)(*(int *)puVar3 + 0xec) + 0xe4))(*(int **)(*(int *)puVar3 + 0xec),param_12)
  ;
  local_ac = (undefined1 *)0x19791e3;
  (**(code **)(**(int **)(*(int *)puVar3 + 0xf4) + 0xd4))(*(int **)(*(int *)puVar3 + 0xf4),0);
  local_ac = (undefined1 *)0x19791f6;
  (**(code **)(**(int **)(*(int *)puVar3 + 0x1e4) + 0xe4))
            (*(int **)(*(int *)puVar3 + 0x1e4),param_9);
  local_ac = (undefined1 *)0x1979209;
  (**(code **)(**(int **)(*(int *)puVar3 + 0x1e8) + 0xe4))
            (*(int **)(*(int *)puVar3 + 0x1e8),param_8);
  local_ac = (undefined1 *)0x197921c;
  (**(code **)(**(int **)(*(int *)puVar3 + 0x1ec) + 0xe4))
            (*(int **)(*(int *)puVar3 + 0x1ec),param_7);
  local_ac = (undefined1 *)0x197922f;
  (**(code **)(**(int **)(*(int *)puVar3 + 0x1f0) + 0xe4))
            (*(int **)(*(int *)puVar3 + 0x1f0),param_6);
  local_ac = (undefined1 *)0x1979242;
  (**(code **)(**(int **)(*(int *)puVar3 + 500) + 0xe4))(*(int **)(*(int *)puVar3 + 500),param_16);
  local_ac = (undefined1 *)0x1979255;
  (**(code **)(**(int **)(*(int *)puVar3 + 0x260) + 0xd4))
            (*(int **)(*(int *)puVar3 + 0x260),param_4);
  uStack_b0 = 0x9279;
  uStack_ae = 0x197;
  local_ac = &stack0xfffffffc;
  GMGenelU_GetParam(L"subeKodu",*(undefined4 *)(*(int *)(*(int *)PTR_DAT_026d0c60 + 0x690) + 0x88),
               (int)&local_d0 + 4);
  local_ac = (undefined1 *)0x1979290;
  (**(code **)(**(int **)(*(int *)puVar3 + 0x1fc) + 0xe4))
            (*(int **)(*(int *)puVar3 + 0x1fc),local_d0._4_4_);
  local_ac = (undefined1 *)0x0;
  uStack_b0 = 0;
  uStack_ae = 0;
  local_b8._4_4_ = (undefined1 *)0x0;
  local_c0 = (double)CONCAT44(0x19792ac,(undefined1 *)local_c0);
  local_b8._0_4_ = &stack0xfffffffc;
  GMGenelU_GetParam(L"kdvOrani",&DAT_0197987c,&local_d0);
  local_b8._0_4_ = (undefined1 *)0x19792b8;
  SysUtils_StrToFloatDef((undefined4)local_d0);
  dVar1 = (double)in_ST6;
  uStack_b0 = SUB82(dVar1,0);
  uStack_ae = (undefined2)((ulonglong)dVar1 >> 0x10);
  local_ac = (undefined1 *)((ulonglong)dVar1 >> 0x20);
  local_b8._4_4_ = (undefined1 *)0x19792cf;
  fVar17 = fVar16;
  (**(code **)(**(int **)(*(int *)puVar3 + 0x250) + 0xcc))();
  local_b8._0_4_ = (undefined1 *)0x19792e2;
  local_b8._4_4_ = &stack0xfffffffc;
  GMGenelU_GetParam(L"tevkifatOrani",0,&local_d4);
  local_b8._4_4_ = (undefined1 *)0x19792f9;
  (**(code **)(**(int **)(*(int *)puVar3 + 0x24c) + 0xe4))
            (*(int **)(*(int *)puVar3 + 0x24c),local_d4);
  local_b8._0_4_ = (undefined1 *)0x197930c;
  local_b8._4_4_ = &stack0xfffffffc;
  GMGenelU_GetParam(L"bynTuru",0,&local_d8);
  local_b8._4_4_ = (undefined1 *)0x1979323;
  (**(code **)(**(int **)(*(int *)puVar3 + 0x254) + 0xe4))
            (*(int **)(*(int *)puVar3 + 0x254),local_d8);
  local_b8._0_4_ = (undefined1 *)0x1979339;
  local_b8._4_4_ = &stack0xfffffffc;
  GMGenelU_GetParam(L"bynAlani",&DAT_0197987c,&local_dc);
  puVar4 = local_b8._4_4_;
  local_b8._4_4_ = (undefined1 *)0x1979347;
  uVar6 = SysUtils_StrToIntDef(local_dc,0,puVar4);
  local_b8._4_4_ = (undefined1 *)0x1979359;
  (**(code **)(**(int **)(*(int *)puVar3 + 600) + 0xd4))(*(int **)(*(int *)puVar3 + 600),uVar6);
  local_b8._0_4_ = (undefined1 *)0x197936c;
  local_b8._4_4_ = &stack0xfffffffc;
  GMGenelU_GetParam(L"bynIslemTuru",0,&local_e0);
  local_b8._4_4_ = (undefined1 *)0x1979383;
  (**(code **)(**(int **)(*(int *)puVar3 + 0x25c) + 0xe4))
            (*(int **)(*(int *)puVar3 + 0x25c),local_e0);
  local_b8._4_4_ = (undefined1 *)0x0;
  local_b8._0_4_ = (undefined1 *)0x0;
  local_c0._4_4_ = 0;
  local_c8 = (double)CONCAT44(0x197939f,(undefined1 *)local_c8);
  local_c0._0_4_ = &stack0xfffffffc;
  GMGenelU_GetParam(L"bynVergiTutar",&DAT_0197987c,&local_e4);
  local_c0 = (double)CONCAT44(local_c0._4_4_,0x19793ab);
  SysUtils_StrToFloatDef(local_e4);
  local_b8 = (double)fVar12;
  local_c0 = (double)CONCAT44(0x19793c2,(undefined1 *)local_c0);
  fVar12 = fVar17;
  (**(code **)(**(int **)(*(int *)puVar3 + 0x268) + 0xcc))();
  local_c0 = 0.0;
  local_c8._4_4_ = 0;
  local_d0 = (double)CONCAT44(0x19793de,(undefined4)local_d0);
  local_c8._0_4_ = &stack0xfffffffc;
  GMGenelU_GetParam(L"bynKaynakTutar",&DAT_0197987c,&local_e8);
  local_c8 = (double)CONCAT44(local_c8._4_4_,0x19793ea);
  SysUtils_StrToFloatDef(local_e8);
  local_c0 = (double)fVar13;
  local_c8 = (double)CONCAT44(0x1979401,(undefined1 *)local_c8);
  (**(code **)(**(int **)(*(int *)puVar3 + 0x26c) + 0xcc))();
  local_c8 = (double)CONCAT44(0x197940b,(undefined1 *)local_c8);
  cVar5 = TDataSet_GetActive(*(undefined4 *)(*(int *)puVar3 + 0x68));
  if (cVar5 == '\0') {
    local_c8 = (double)CONCAT44(0x1979419,(undefined1 *)local_c8);
    TDataSet_Open(*(undefined4 *)(*(int *)puVar3 + 0x68));
  }
  if (param_14 != 0) {
    local_c8 = (double)CONCAT44(0x1979428,(undefined1 *)local_c8);
    cVar5 = AnaFormU_DovizKullan();
    if (cVar5 != '\0') {
      local_c8 = (double)CONCAT44(0x197943d,(undefined1 *)local_c8);
      iVar18 = (**(code **)(**(int **)(*(int *)puVar3 + 0x200) + 100))();
      uVar9 = iVar18 == 1;
      if ((bool)uVar9) {
        local_c8 = (double)CONCAT44(0x1979457,(undefined1 *)local_c8);
        (**(code **)(**(int **)(*(int *)puVar3 + 400) + 0x74))
                  (*(int **)(*(int *)puVar3 + 400),&local_ec);
        local_c8 = (double)CONCAT44(0x1979465,(undefined1 *)local_c8);
        System__UStrEqual(local_ec,local_c);
        if (!(bool)uVar9) {
          local_c8 = (double)CONCAT44(0x1979474,(undefined1 *)local_c8);
          GMGenelU_GMPlanLocate(L"HESAP_KODU",local_c);
        }
        local_c8 = (double)CONCAT44(0x1979487,(undefined1 *)local_c8);
        (**(code **)(**(int **)(*(int *)puVar3 + 400) + 0x74))
                  (*(int **)(*(int *)puVar3 + 400),&local_f0);
        local_c8 = (double)CONCAT44(0x1979495,(undefined1 *)local_c8);
        System__UStrEqual(local_f0,local_c);
        if ((bool)uVar9) {
          local_c8 = (double)CONCAT44(0x19794ae,(undefined1 *)local_c8);
          (**(code **)(**(int **)(*(int *)puVar3 + 0x214) + 0x74))
                    (*(int **)(*(int *)puVar3 + 0x214),&local_f4);
          local_c8 = (double)CONCAT44(0x19794bf,(undefined1 *)local_c8);
          System__UStrEqual(local_f4,*(undefined4 *)(param_14 + 4));
          if ((bool)uVar9) {
            local_c8 = (double)CONCAT44(0x19794db,(undefined1 *)local_c8);
            (**(code **)(**(int **)(*(int *)puVar3 + 0x204) + 0xe4))
                      (*(int **)(*(int *)puVar3 + 0x204),*(undefined4 *)(param_14 + 4));
            piVar2 = *(int **)(*(int *)puVar3 + 0x208);
            local_c8 = (double)CONCAT44(0x19794ea,(undefined1 *)local_c8);
            (**(code **)(*piVar2 + 0x5c))();
            local_c8 = (double)(*(float10 *)(param_14 + 8) + fVar10);
            local_d0 = (double)CONCAT44(0x1979503,(undefined4)local_d0);
            fVar10 = fVar12;
            (**(code **)(*piVar2 + 0xcc))();
            piVar2 = *(int **)(*(int *)puVar3 + 0x20c);
            local_d0 = (double)CONCAT44(0x1979512,(undefined4)local_d0);
            (**(code **)(*piVar2 + 0x5c))();
            local_d0 = (double)(*(float10 *)(param_14 + 0x18) + fVar14);
            local_d4 = 0x197952b;
            (**(code **)(*piVar2 + 0xcc))();
            local_d4 = 0x1979538;
            (**(code **)(**(int **)(*(int *)puVar3 + 0x208) + 0x5c))();
            local_2c = (double)fVar11;
            local_d4 = 0x1979549;
            (**(code **)(**(int **)(*(int *)puVar3 + 0x20c) + 0x5c))();
            dVar1 = (double)fVar15;
            if (local_2c <= dVar1) {
              local_3c = SUB82(dVar1,0);
              uStack_3a = (undefined2)((ulonglong)dVar1 >> 0x10);
              local_34._4_4_ = (uint)((ulonglong)dVar1 >> 0x20);
              uStack_38 = local_34._4_4_;
            }
            else {
              local_3c = SUB82(local_2c,0);
              uStack_3a = (undefined2)((ulonglong)local_2c >> 0x10);
              uStack_38 = local_2c._4_4_;
            }
            local_34 = dVar1;
            if (0.0 < (double)CONCAT44(uStack_38,CONCAT22(uStack_3a,local_3c))) {
              local_c8 = (double)CONCAT44(0x1979593,(undefined1 *)local_c8);
              (**(code **)(**(int **)(*(int *)puVar3 + 0x94) + 0x5c))();
              uStack_44 = (double)fVar16;
              local_c8 = (double)CONCAT44(0x19795a4,(undefined1 *)local_c8);
              (**(code **)(**(int **)(*(int *)puVar3 + 0x98) + 0x5c))();
              dVar1 = (double)fVar17;
              if (uStack_44 <= dVar1) {
                local_54 = SUB82(dVar1,0);
                uStack_52 = (undefined2)((ulonglong)dVar1 >> 0x10);
                local_4c._4_4_ = (undefined4)((ulonglong)dVar1 >> 0x20);
                uStack_50 = local_4c._4_4_;
              }
              else {
                local_54 = SUB82(uStack_44,0);
                uStack_52 = (undefined2)((ulonglong)uStack_44 >> 0x10);
                uStack_50 = uStack_44._4_4_;
              }
              local_c8 = (double)CONCAT44(0x19795db,(undefined1 *)local_c8);
              local_4c = dVar1;
              (**(code **)(**(int **)(*(int *)puVar3 + 0x208) + 0x5c))();
              uStack_5c = (double)fVar12;
              local_c8 = (double)CONCAT44(0x19795ec,(undefined1 *)local_c8);
              (**(code **)(**(int **)(*(int *)puVar3 + 0x20c) + 0x5c))();
              dVar1 = (double)fVar10;
              if (uStack_5c <= dVar1) {
                local_6c = SUB82(dVar1,0);
                uStack_6a = (undefined2)((ulonglong)dVar1 >> 0x10);
                local_64._4_4_ = (uint)((ulonglong)dVar1 >> 0x20);
                puStack_68 = (uint *)local_64._4_4_;
              }
              else {
                local_6c = SUB82(uStack_5c,0);
                uStack_6a = (undefined2)((ulonglong)uStack_5c >> 0x10);
                puStack_68 = (uint *)uStack_5c._4_4_;
              }
              local_c8 = (double)CONCAT44(uStack_50,CONCAT22(uStack_52,local_54)) /
                         (double)CONCAT44(puStack_68,CONCAT22(uStack_6a,local_6c));
              local_d0 = (double)CONCAT44(0x1979633,(undefined4)local_d0);
              local_64 = dVar1;
              (**(code **)(**(int **)(*(int *)puVar3 + 0x210) + 0xcc))();
            }
          }
        }
      }
    }
  }
  if (param_14 != 0) {
    local_c8 = (double)CONCAT44(0x1979641,(undefined1 *)local_c8);
    TObject_Free(param_14);
  }
  local_c8 = (double)CONCAT44(0x1979651,(undefined1 *)local_c8);
  (**(code **)(**(int **)(*(int *)puVar3 + 0x8c) + 0x2a4))();
  local_64 = (double)CONCAT44(0x1979659,(int)local_64);
  TObject_Free(local_8);
LAB_01979659:
  uVar6 = CONCAT22(uStack_52,local_54);
  *in_FS_OFFSET = (undefined4)uStack_5c;
  local_54 = 0x96fb;
  uStack_52 = 0x197;
  uStack_5c._4_4_ = 0x1979676;
  System__LStrArrayClr(&local_f4,0xc,uVar6);
  uStack_5c._4_4_ = 0x1979686;
  System__LStrArrayClr((int)&local_c8 + 4,2);
  uStack_5c._4_4_ = 0x1979691;
  System__LStrClr((int)&local_c0 + 4);
  uStack_5c._4_4_ = 0x197969c;
  System__LStrClr(&local_ac);
  uStack_5c._4_4_ = 0x19796ac;
  System__LStrArrayClr(&local_a8,6);
  uStack_5c._4_4_ = 0x19796bc;
  System__LStrArrayClr(&local_88,7);
  uStack_5c._4_4_ = 0x19796c9;
  System__LStrArrayClr(&stack0xffffffe8,4);
  uStack_5c._4_4_ = 0x19796d6;
  System__LStrArrayClr(&param_6,4);
  uStack_5c._4_4_ = 0x19796e3;
  System__LStrArrayClr(&param_11,2);
  uStack_5c._4_4_ = 0x19796f0;
  System__LStrArrayClr(&param_15,2);
  return;
}

