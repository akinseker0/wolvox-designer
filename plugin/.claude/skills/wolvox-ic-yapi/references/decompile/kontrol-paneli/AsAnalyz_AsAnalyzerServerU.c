// AsAnalyz_AsAnalyzerServerU  entry=01e9475c  body=51 bytes
// (Ghidra 12.1.4 force-created function; static analysis)


/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void AsAnalyz_AsAnalyzerServerU(void)

{
  bool bVar1;
  
  bVar1 = _DAT_01fde340 == 0;
  _DAT_01fde340 = _DAT_01fde340 + -1;
  if (bVar1) {
    InitializeCriticalSection((LPCRITICAL_SECTION)&DAT_01fde344);
    DAT_01fde35c = FUN_004c3b58(&LAB_004c31b4,1,0,0,0,0,1);
  }
  return;
}

