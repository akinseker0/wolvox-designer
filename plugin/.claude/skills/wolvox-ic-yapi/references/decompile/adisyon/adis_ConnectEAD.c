// TEAdisyonSender_ConnectEAD  entry=01877eb8  body=209 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1877eb8  EAdisyonSenderU.TEAdisyonSender.ConnectEAD
//   0x409280  System.@UStrAsg
//   0x1878144  EAdisyonSenderU.TEAdisyonSender.EAdisyonKullan
//   0x17bce04  AsGenelU.TAsGenelCmp._
//   0x407e34  System.@LStrClr
// --- Referans verilen string'ler ---
//   0x1877fd0  "E-Adisyon sunucusuna bağlanılamadı yada kullanıcı bilgileri hatalıdır."



void TEAdisyonSender_ConnectEAD(int param_1)

{
  int *piVar1;
  undefined1 *puVar2;
  char cVar3;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_34;
  undefined *puStack_30;
  undefined1 *puStack_2c;
  undefined4 uStack_28;
  undefined *puStack_24;
  undefined1 *puStack_20;
  undefined4 local_10;
  char local_9;
  int local_8;
  
  puStack_20 = &stack0xfffffffc;
  puStack_2c = &stack0xfffffffc;
  local_10 = 0;
  puStack_24 = &DAT_01877fb1;
  uStack_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_28;
  puStack_30 = &DAT_01877f73;
  uStack_34 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_34;
  local_8 = param_1;
  System__UStrAsg(param_1 + 0xb0,0);
  local_9 = '\0';
  if (*(char *)(local_8 + 0x48) != '\0') {
    cVar3 = TEAdisyonSender_EAdisyonKullan(local_8);
    if (cVar3 != '\0') {
      cVar3 = (**(code **)(**(int **)(*(int *)(local_8 + 0x5c) + 0x44) + 0xc))();
      if (cVar3 == '\0') {
        piVar1 = *(int **)(*(int *)(local_8 + 0x5c) + 0x44);
        (**(code **)(*piVar1 + 0x10))(piVar1,1);
      }
    }
    local_9 = (**(code **)(**(int **)(*(int *)(local_8 + 0x5c) + 0x44) + 0xc))();
  }
  if (local_9 == '\0') {
    TAsGenelCmp__(*(undefined4 *)(local_8 + 0x4c),&DAT_01877fd0,&local_10);
    System__UStrAsg(local_8 + 0xb0,local_10);
  }
  puVar2 = puStack_20;
  *in_FS_OFFSET = uStack_34;
  *in_FS_OFFSET = uStack_28;
  puStack_20 = &LAB_01877fb8;
  puStack_24 = (undefined *)0x1877fb0;
  System__LStrClr(&local_10,uStack_28,puVar2);
  return;
}

