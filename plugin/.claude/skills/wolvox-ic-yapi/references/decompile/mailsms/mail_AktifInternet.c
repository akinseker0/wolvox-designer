// mail_AktifInternet  entry=015a2794  body=28 bytes
// (Ghidra 12.1.4 force-created function; static analysis)




bool mail_AktifInternet(void)

{
  int iVar1;
  
  iVar1 = InternetGetConnectedState();
  return iVar1 != 0;
}

