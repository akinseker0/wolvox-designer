// Dsn_SetEventValue  entry=010b5750  body=722 bytes
// (Ghidra 12.1.4 force-created function; static analysis)




/* WARNING: Removing unreachable block (ram,0x010b5782) */
/* WARNING: Removing unreachable block (ram,0x010b57b0) */
/* WARNING: Removing unreachable block (ram,0x010b57b2) */
/* WARNING: Removing unreachable block (ram,0x010b57cf) */
/* WARNING: Removing unreachable block (ram,0x010b57c3) */
/* WARNING: Removing unreachable block (ram,0x010b57da) */
/* WARNING: Removing unreachable block (ram,0x010b580b) */
/* WARNING: Removing unreachable block (ram,0x010b581c) */
/* WARNING: Removing unreachable block (ram,0x010b5834) */
/* WARNING: Removing unreachable block (ram,0x010b5849) */
/* WARNING: Removing unreachable block (ram,0x010b587e) */
/* WARNING: Removing unreachable block (ram,0x010b58a4) */
/* WARNING: Removing unreachable block (ram,0x010b5882) */
/* WARNING: Removing unreachable block (ram,0x010b58bc) */
/* WARNING: Removing unreachable block (ram,0x010b5935) */
/* WARNING: Removing unreachable block (ram,0x010b594b) */
/* WARNING: Removing unreachable block (ram,0x010b5979) */
/* WARNING: Removing unreachable block (ram,0x010b598a) */
/* WARNING: Removing unreachable block (ram,0x010b5998) */

void Dsn_SetEventValue(void)

{
  int iVar1;
  undefined4 *in_FS_OFFSET;
  undefined1 auStack_54 [4];
  undefined1 auStack_50 [16];
  undefined1 auStack_40 [4];
  undefined1 auStack_3c [4];
  undefined1 auStack_38 [12];
  undefined4 uStack_2c;
  undefined4 uStack_28;
  undefined *puStack_24;
  
  iVar1 = 9;
  do {
    iVar1 = iVar1 + -1;
  } while (iVar1 != 0);
  LOCK();
  UNLOCK();
  uStack_2c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_2c;
  *in_FS_OFFSET = uStack_2c;
  puStack_24 = &UNK_010b5a37;
  uStack_28 = 0x10b59f0;
  thunk_FUN_00407e34(auStack_54,uStack_2c,&stack0xfffffffc);
  uStack_28 = 0x10b59fd;
  thunk_FUN_00407e58(auStack_50,2);
  uStack_28 = 0x10b5a05;
  thunk_FUN_00407e34(auStack_40);
  uStack_28 = 0x10b5a0d;
  thunk_FUN_00407e34(auStack_3c);
  uStack_28 = 0x10b5a1a;
  thunk_FUN_00407e58(auStack_38,3);
  uStack_28 = 0x10b5a22;
  thunk_FUN_00407e34(&uStack_2c);
  uStack_28 = 0x10b5a2f;
  thunk_FUN_00407e58(&stack0xffffffe0,7);
  return;
}

