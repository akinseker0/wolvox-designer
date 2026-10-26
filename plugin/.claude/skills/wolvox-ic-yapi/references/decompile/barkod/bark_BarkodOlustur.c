// CreateBarkod_BarkodOlustur  entry=0198ff90  body=1392 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x198ff90  CreateBarkod.BarkodOlustur
//   0x40867c  System.@LStrAddRef
//   0x409280  System.@UStrAsg
//   0x17bce04  AsGenelU.TAsGenelCmp._
//   0x41ff84  SysUtils.Format
//   0x25338e4  D_GenelU.TD_Genel.MsgAyarla
//   0x4092d4  System.@UStrLAsg
//   0x4096a4  System.@UStrCat
//   0x4093fc  System.@UStrFromWChar
//   0x41d0c8  SysUtils.StrToInt
//   0x409b40  System.@UStrDelete
//   0x41ce04  SysUtils.IntToStr
//   0x409764  System.@UStrCat3
//   0x409e30  System.Pos
//   0x407e58  System.@LStrArrayClr



void CreateBarkod_BarkodOlustur(undefined4 param_1,short param_2,undefined4 param_3,undefined4 param_4,
                 char param_5,undefined4 *param_6,int *param_7)

{
  undefined1 *puVar1;
  int iVar2;
  int iVar3;
  int iVar4;
  int iVar5;
  uint uVar6;
  int unaff_EDI;
  int *in_FS_OFFSET;
  undefined4 local_6c;
  undefined4 local_68;
  undefined4 local_64;
  undefined4 local_60;
  undefined4 local_5c;
  undefined4 local_58;
  undefined4 local_54;
  int local_50;
  undefined1 local_4c;
  undefined4 local_48;
  undefined4 local_44;
  undefined4 local_40;
  undefined4 local_3c;
  undefined4 local_38;
  undefined4 local_34;
  undefined4 *local_30;
  int local_2c;
  undefined *local_28;
  undefined1 *local_24;
  short *local_c;
  int local_8;
  
  iVar3 = 0xc;
  do {
    local_c = (short *)0x0;
    iVar3 = iVar3 + -1;
  } while (iVar3 != 0);
  LOCK();
  UNLOCK();
  local_8 = 0;
  local_24 = (undefined1 *)0x198ffbc;
  System__LStrAddRef(0);
  local_28 = &DAT_01990514;
  local_2c = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&local_2c;
  local_30 = (undefined4 *)0x198ffd8;
  local_24 = &stack0xfffffffc;
  System__UStrAsg(param_6,0);
  switch(param_2) {
  case 0:
    local_30 = (undefined4 *)0x1990009;
    System__UStrAsg(param_7,*param_7);
    break;
  case 1:
  case 4:
    if (param_2 == 1) {
      unaff_EDI = 0xc;
    }
    else if (param_2 == 4) {
      unaff_EDI = 7;
    }
    iVar3 = 0;
    if (*param_7 != 0) {
      iVar3 = *(int *)(*param_7 + -4);
    }
    iVar5 = 0;
    if (local_8 != 0) {
      iVar5 = *(int *)(local_8 + -4);
    }
    if (unaff_EDI < iVar5 + iVar3) {
      local_30 = &local_44;
      local_34 = 0x1990238;
      TAsGenelCmp__(param_1,L"EAN maximum %d karakterden olusabilir!",&local_48);
      local_4c = 0;
      local_34 = 0x199024f;
      local_50 = unaff_EDI;
      SysUtils_Format(local_48,&local_50,0);
      local_30 = (undefined4 *)0x199025a;
      System__UStrAsg(param_6,local_44);
      local_30 = (undefined4 *)0x199026e;
      TD_Genel_MsgAyarla(*(undefined4 *)PTR_DAT_026ccd80,*param_6,param_4);
    }
    else {
      iVar3 = 0;
      if (*param_7 != 0) {
        iVar3 = *(int *)(*param_7 + -4);
      }
      if (0 < iVar3) {
        iVar5 = 1;
        do {
          if (9 < (ushort)(*(short *)(*param_7 + -2 + iVar5 * 2) - 0x30U)) {
            local_30 = (undefined4 *)0x1990097;
            TAsGenelCmp__(param_1,L"EAN barkod sistemi sadece numerik olarak kullanilabilir!",
                         &local_34);
            local_30 = (undefined4 *)0x19900a2;
            System__UStrAsg(param_6,local_34);
            local_30 = (undefined4 *)0x19900b6;
            TD_Genel_MsgAyarla(*(undefined4 *)PTR_DAT_026ccd80,*param_6,param_4);
            goto switchD_0198ffe5_default;
          }
          iVar5 = iVar5 + 1;
          iVar3 = iVar3 + -1;
        } while (iVar3 != 0);
      }
      local_30 = (undefined4 *)0x19900ca;
      System__UStrLAsg(&local_c,local_8);
      iVar3 = 0;
      if (*param_7 != 0) {
        iVar3 = *(int *)(*param_7 + -4);
      }
      iVar5 = 0;
      if (local_8 != 0) {
        iVar5 = *(int *)(local_8 + -4);
      }
      iVar5 = (unaff_EDI - iVar3) - iVar5;
      if (0 < iVar5) {
        do {
          local_30 = (undefined4 *)0x19900ff;
          System__UStrCat(&local_c,&DAT_019905b4);
          iVar5 = iVar5 + -1;
        } while (iVar5 != 0);
      }
      local_30 = (undefined4 *)0x199010c;
      System__UStrCat(&local_c,*param_7);
      if (param_5 == '\0') {
        local_30 = (undefined4 *)0x199021b;
        System__UStrAsg(param_7,local_c);
      }
      else {
        iVar3 = 0;
        iVar5 = 0;
        iVar4 = 0;
        if (local_c != (short *)0x0) {
          iVar4 = *(int *)(local_c + -2);
        }
        if (0 < iVar4) {
          uVar6 = 1;
          do {
            if ((uVar6 & 1) == 0) {
              local_30 = (undefined4 *)0x199014f;
              System__UStrFromWChar(&local_38,local_c[uVar6 - 1]);
              local_30 = (undefined4 *)0x1990157;
              iVar2 = SysUtils_StrToInt(local_38);
              iVar3 = iVar3 + iVar2;
            }
            uVar6 = uVar6 + 1;
            iVar4 = iVar4 + -1;
          } while (iVar4 != 0);
        }
        iVar4 = 0;
        if (local_c != (short *)0x0) {
          iVar4 = *(int *)(local_c + -2);
        }
        if (0 < iVar4) {
          uVar6 = 1;
          do {
            if ((uVar6 & 1) != 0) {
              local_30 = (undefined4 *)0x199018d;
              System__UStrFromWChar(&local_3c,local_c[uVar6 - 1]);
              local_30 = (undefined4 *)0x1990195;
              iVar2 = SysUtils_StrToInt(local_3c);
              iVar5 = iVar5 + iVar2;
            }
            uVar6 = uVar6 + 1;
            iVar4 = iVar4 + -1;
          } while (iVar4 != 0);
        }
        if (param_2 == 1) {
          iVar3 = iVar3 * 3;
        }
        else if (param_2 == 4) {
          iVar5 = iVar5 * 3;
        }
        iVar3 = (iVar3 + iVar5) % 10;
        if (0 < iVar3) {
          iVar3 = 10 - iVar3;
        }
        if (*local_c == 0x30) {
          local_30 = (undefined4 *)0x19901f8;
          System__UStrDelete(&local_c,1,1);
        }
        local_30 = (undefined4 *)0x1990202;
        SysUtils_IntToStr(iVar3,&local_40);
        local_30 = (undefined4 *)0x199020f;
        System__UStrCat3(param_7,local_c,local_40);
      }
    }
    break;
  case 2:
    iVar3 = 0;
    if (*param_7 != 0) {
      iVar3 = *(int *)(*param_7 + -4);
    }
    if (iVar3 < 0xc) {
      local_24 = (undefined1 *)*param_7;
      iVar3 = 0;
      if (local_24 != (undefined1 *)0x0) {
        iVar3 = *(int *)(local_24 + -4);
      }
      if (0 < iVar3) {
        iVar5 = 1;
        do {
          if (9 < (ushort)(*(short *)(*param_7 + -2 + iVar5 * 2) - 0x30U)) {
            local_30 = (undefined4 *)0x19902c9;
            TAsGenelCmp__(param_1,L"UPC barkod sistemi sadece numerik olarak kullanilabilir!",
                         &local_54);
            local_30 = (undefined4 *)0x19902d4;
            System__UStrAsg(param_6,local_54);
            local_30 = (undefined4 *)0x19902e8;
            TD_Genel_MsgAyarla(*(undefined4 *)PTR_DAT_026ccd80,*param_6,param_4);
            break;
          }
          iVar5 = iVar5 + 1;
          iVar3 = iVar3 + -1;
        } while (iVar3 != 0);
      }
      local_30 = (undefined4 *)0x19902f9;
      System__UStrLAsg(&local_c,local_8);
      local_28 = (undefined *)*param_7;
      iVar3 = 0;
      if (local_28 != (undefined *)0x0) {
        iVar3 = *(int *)((int)local_28 + -4);
      }
      iVar5 = 0;
      if (local_8 != 0) {
        iVar5 = *(int *)(local_8 + -4);
      }
      iVar5 = (0xb - iVar3) - iVar5;
      if (0 < iVar5) {
        do {
          local_30 = (undefined4 *)0x1990330;
          System__UStrCat(&local_c,&DAT_019905b4);
          iVar5 = iVar5 + -1;
        } while (iVar5 != 0);
      }
      local_30 = (undefined4 *)0x199033d;
      System__UStrCat(&local_c,*param_7);
      if (param_5 == '\0') {
        local_30 = (undefined4 *)0x1990418;
        System__UStrAsg(param_7,local_c);
      }
      else {
        iVar3 = 0;
        iVar5 = 0;
        iVar4 = 0;
        if (local_c != (short *)0x0) {
          iVar4 = *(int *)(local_c + -2);
        }
        if (0 < iVar4) {
          uVar6 = 1;
          do {
            if ((uVar6 & 1) != 0) {
              local_30 = (undefined4 *)0x1990380;
              System__UStrFromWChar(&local_58,local_c[uVar6 - 1]);
              local_30 = (undefined4 *)0x1990388;
              iVar2 = SysUtils_StrToInt(local_58);
              iVar3 = iVar3 + iVar2;
            }
            uVar6 = uVar6 + 1;
            iVar4 = iVar4 + -1;
          } while (iVar4 != 0);
        }
        iVar4 = 0;
        if (local_c != (short *)0x0) {
          iVar4 = *(int *)(local_c + -2);
        }
        if (0 < iVar4) {
          uVar6 = 1;
          do {
            if ((uVar6 & 1) == 0) {
              local_30 = (undefined4 *)0x19903c7;
              System__UStrFromWChar(&local_5c,local_c[uVar6 - 1]);
              local_30 = (undefined4 *)0x19903cf;
              iVar2 = SysUtils_StrToInt(local_5c);
              iVar5 = iVar5 + iVar2;
            }
            uVar6 = uVar6 + 1;
            iVar4 = iVar4 + -1;
          } while (iVar4 != 0);
        }
        iVar3 = (iVar3 * 3 + iVar5) % 10;
        if (0 < iVar3) {
          iVar3 = 10 - iVar3;
        }
        local_30 = (undefined4 *)0x19903ff;
        SysUtils_IntToStr(iVar3,&local_60);
        local_30 = (undefined4 *)0x199040c;
        System__UStrCat3(param_7,local_c,local_60);
      }
    }
    else {
      local_30 = (undefined4 *)0x1990431;
      TAsGenelCmp__(param_1,L"UPC maximum 11 karakterden olusabilir!",&local_64);
      local_30 = (undefined4 *)0x199043c;
      System__UStrAsg(param_6,local_64);
      local_30 = (undefined4 *)0x1990450;
      TD_Genel_MsgAyarla(*(undefined4 *)PTR_DAT_026ccd80,*param_6,param_4);
    }
    break;
  case 3:
    if (param_5 == '\0') {
      local_30 = (undefined4 *)0x19904db;
      System__UStrAsg(param_7,*param_7);
    }
    else {
      iVar3 = 0;
      local_2c = *param_7;
      iVar5 = 0;
      if (local_2c != 0) {
        iVar5 = *(int *)(local_2c + -4);
      }
      if (0 < iVar5) {
        iVar4 = 1;
        do {
          local_30 = (undefined4 *)0x199048b;
          System__UStrFromWChar(&local_68,*(undefined2 *)(*param_7 + -2 + iVar4 * 2));
          local_30 = (undefined4 *)0x1990499;
          iVar2 = System_Pos(local_68,PTR_u_0123456789ABCDEFGHIJKLMNOPQRSTUV_026cb804);
          iVar3 = iVar3 + iVar2 + -1;
          iVar4 = iVar4 + 1;
          iVar5 = iVar5 + -1;
        } while (iVar5 != 0);
      }
      local_30 = (undefined4 *)0x19904c6;
      System__UStrFromWChar(&local_6c,
                   *(undefined2 *)
                    (PTR_u_0123456789ABCDEFGHIJKLMNOPQRSTUV_026cb804 + (iVar3 % 0x2b) * 2));
      local_30 = (undefined4 *)0x19904d0;
      System__UStrCat(param_7,local_6c);
    }
  }
switchD_0198ffe5_default:
  puVar1 = local_24;
  *in_FS_OFFSET = local_2c;
  local_24 = &LAB_0199051b;
  local_28 = (undefined *)0x19904f9;
  System__LStrArrayClr(&local_6c,7,puVar1);
  local_28 = (undefined *)0x1990506;
  System__LStrArrayClr(&local_48,6);
  local_28 = (undefined *)0x1990513;
  System__LStrArrayClr(&local_c,2);
  return;
}

