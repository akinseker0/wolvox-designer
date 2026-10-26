// K_PersonelYetkiU_WolvoxYetkiFormExecute  entry=0256a354  body=155 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x256a354  K_PersonelYetkiU.WolvoxYetkiFormExecute
//   0x256a328  K_PersonelYetkiU.SetConn
//   0x406a0c  System.TObject.Free



void K_PersonelYetkiU_WolvoxYetkiFormExecute(int param_1,int param_2,int param_3)

{
  int *piVar1;
  
  DAT_027aa6d4[0x180] = param_2;
  DAT_027aa6d4[0x181] = param_3;
  DAT_027aa6d4[0x182] = param_1;
  K_PersonelYetkiU_SetConn(DAT_027aa6d4[0x135]);
  K_PersonelYetkiU_SetConn(DAT_027aa6d4[0x14b]);
  K_PersonelYetkiU_SetConn(DAT_027aa6d4[0x12e]);
  K_PersonelYetkiU_SetConn(DAT_027aa6d4[0x150]);
  K_PersonelYetkiU_SetConn(DAT_027aa6d4[0x157]);
  K_PersonelYetkiU_SetConn(DAT_027aa6d4[0x166]);
  (**(code **)(*DAT_027aa6d4 + 0x110))(DAT_027aa6d4,*DAT_027aa6d4,&stack0xfffffffc);
  piVar1 = DAT_027aa6d4;
  DAT_027aa6d4 = (int *)0x0;
  TObject_Free(piVar1);
  return;
}

