// GibUserL_UserListResType  entry=012bf1a4  body=2 bytes
// (Ghidra 12.1.4 force-created function; static analysis)


void GibUserL_UserListResType(void)

{
  code *pcVar1;
  
  pcVar1 = (code *)swi(1);
  (*pcVar1)();
  return;
}

