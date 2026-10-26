// madCrypt_Decode  entry=007de5e8  body=338 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x7de5e8  madCrypt.Decode
//   0x408970  System.@LStrSetLength
//   0x40823c  System.@LStrLen
//   0x407e34  System.@LStrClr



void madCrypt_Decode(int param_1,uint param_2,undefined4 *param_3)

{
  byte bVar1;
  uint uVar2;
  uint uVar3;
  undefined1 *puVar4;
  int iVar5;
  int local_18;
  uint local_14;
  
  if (0 < (int)param_2) {
    uVar2 = param_2 & 0x80000003;
    if ((int)uVar2 < 0) {
      uVar2 = (uVar2 - 1 | 0xfffffffc) + 1;
    }
    if (uVar2 == 0) {
      local_14 = param_2 >> 2;
      System__LStrSetLength(param_3,local_14 * 3,0);
      puVar4 = (undefined1 *)*param_3;
      local_18 = param_1;
      if (local_14 == 0) {
        return;
      }
LAB_007de63a:
      uVar2 = 0;
      iVar5 = 0;
      do {
        bVar1 = *(byte *)(local_18 + iVar5);
        uVar3 = (uint)bVar1;
        if (uVar3 < 0x30) {
          if (uVar3 == 0x2b) {
            uVar2 = uVar2 | 0x3e;
          }
          else {
            if (uVar3 != 0x2f) {
LAB_007de6a2:
              if (iVar5 == 3) {
                *puVar4 = (char)(uVar2 >> 0x10);
                puVar4[1] = (char)(uVar2 >> 8);
                iVar5 = System__LStrLen(*param_3);
                System__LStrSetLength(param_3,iVar5 + -1,0);
                return;
              }
              *puVar4 = (char)(uVar2 >> 10);
              iVar5 = System__LStrLen(*param_3);
              System__LStrSetLength(param_3,iVar5 + -2,0);
              return;
            }
            uVar2 = uVar2 | 0x3f;
          }
        }
        else if (uVar3 - 0x30 < 10) {
          uVar2 = uVar2 | bVar1 + 4;
        }
        else if (uVar3 - 0x41 < 0x1a) {
          uVar2 = uVar2 | bVar1 - 0x41;
        }
        else {
          if (0x19 < uVar3 - 0x61) goto LAB_007de6a2;
          uVar2 = uVar2 | bVar1 - 0x47;
        }
        if (iVar5 == 3) goto LAB_007de701;
        iVar5 = iVar5 + 1;
        uVar2 = uVar2 << 6;
      } while( true );
    }
  }
  System__LStrClr(param_3);
  return;
LAB_007de701:
  *puVar4 = (char)(uVar2 >> 0x10);
  puVar4[1] = (char)(uVar2 >> 8);
  puVar4[2] = (char)uVar2;
  local_18 = local_18 + 4;
  puVar4 = puVar4 + 3;
  local_14 = local_14 - 1;
  if (local_14 == 0) {
    return;
  }
  goto LAB_007de63a;
}

