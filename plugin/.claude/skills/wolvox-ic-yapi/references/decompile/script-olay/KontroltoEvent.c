// FUN_010b1ee4  entry=010b1ee4  body=190 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Referans verilen string'ler ---
//   0x10b1fdc  "Seçili Sekmeyi Sil"
//   0x10b2010  "Görüntü İşlemleri"
//   0x10b2040  "Alan İşlemleri"
//   0x10b206c  "Alanları Yükle"



undefined4 FUN_010b1ee4(undefined4 param_1,undefined4 param_2)

{
  undefined4 uVar1;
  undefined *puVar2;
  undefined1 *puVar3;
  undefined1 *puVar4;
  code *pcVar5;
  undefined4 uVar6;
  
  puVar3 = &stack0xfffffffc;
  uVar1 = FUN_010b6160(&PTR_LAB_010986dc,1);
  pcVar5 = FUN_010b2894;
  uVar6 = param_1;
  FUN_010b1e40(&PTR_FUN_0051baf8,L"Yeni Sekme Ekle");
  puVar4 = &LAB_010b29ac;
  FUN_010b1e40(&PTR_FUN_0051b15c,&DAT_010b1fdc,pcVar5,&LAB_010b29ac,uVar6,&stack0xfffffffc,param_1,
               puVar3,uVar1,uVar6,param_2);
  puVar3 = &LAB_010b27b4;
  FUN_010b1e40(&PTR_LAB_00656638,&DAT_010b2010,puVar4,&LAB_010b27b4,uVar6,&stack0xfffffffc);
  pcVar5 = FUN_010b2124;
  FUN_010b1e40(&PTR_FUN_00600174,&DAT_010b2040,puVar3,FUN_010b2124,uVar6,&stack0xfffffffc);
  puVar2 = &DAT_010b2424;
  FUN_010b1e40(&PTR_FUN_00933344,&DAT_010b206c,pcVar5,&DAT_010b2424,uVar6,&stack0xfffffffc);
  FUN_010b1e40(&PTR_FUN_00517ce8,L"Yeni Action Ekle",puVar2,FUN_010b2310,uVar6,&stack0xfffffffc);
  return uVar1;
}

