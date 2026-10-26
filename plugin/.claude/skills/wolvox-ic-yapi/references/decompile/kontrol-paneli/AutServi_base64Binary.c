// AutServi_base64Binary  entry=012863e8  body=17 bytes
// (Ghidra 12.1.4 force-created function; static analysis)


void AutServi_base64Binary(int param_1,undefined4 param_2,int param_3)

{
  code *pcVar1;
  char cVar2;
  char *pcVar3;
  int in_FS_OFFSET;
  
  pcVar3 = (char *)(param_1 + 1);
  cVar2 = (char)pcVar3;
  *(char *)(in_FS_OFFSET + param_3) = *(char *)(in_FS_OFFSET + param_3) - cVar2;
  *pcVar3 = *pcVar3 + cVar2;
  *pcVar3 = *pcVar3 + cVar2;
  *pcVar3 = *pcVar3 + cVar2;
  *pcVar3 = *pcVar3 + cVar2;
  *(char *)(in_FS_OFFSET + param_3) = *(char *)(in_FS_OFFSET + param_3) - cVar2;
  pcVar1 = (code *)swi(3);
  (*pcVar1)();
  return;
}

