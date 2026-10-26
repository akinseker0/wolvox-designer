// adis_TEAdisyonSender  entry=01876efc  body=27 bytes
// (Ghidra 12.1.4 force-created function; static analysis)




/* WARNING: Control flow encountered bad instruction data */

void adis_TEAdisyonSender(undefined4 param_1,undefined2 param_2,undefined4 *param_3)

{
  char *pcVar1;
  char cVar2;
  undefined4 *unaff_ESI;
  int unaff_EDI;
  
  out(*unaff_ESI,param_2);
  LOCK();
  pcVar1 = (char *)*param_3;
  *param_3 = param_1;
  UNLOCK();
  cVar2 = (char)pcVar1;
  *pcVar1 = *pcVar1 + cVar2;
  *pcVar1 = *pcVar1 + cVar2;
  *pcVar1 = *pcVar1 + cVar2;
  *pcVar1 = *pcVar1 + cVar2;
  *(char *)(unaff_EDI + -0x79) = (char)((uint)param_3 >> 8);
  *(int *)(pcVar1 + 0x76) = (int)unaff_ESI + *(int *)(pcVar1 + 0x76) + 4;
  LOCK();
  *param_3 = pcVar1;
  UNLOCK();
                    /* WARNING: Bad instruction - Truncating control flow here */
  halt_baddata();
}

