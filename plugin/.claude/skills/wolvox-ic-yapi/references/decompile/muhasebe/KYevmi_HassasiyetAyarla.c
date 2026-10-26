// KYevmi_HassasiyetAyarla  entry=0246f040  body=142 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x17a2078  AsGenelU.TAsGenelCmp.FieldHassAyarla



void KYevmi_HassasiyetAyarla(int param_1)

{
  undefined4 uStack_1c;
  undefined4 uStack_18;
  undefined4 uStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  
  uStack_1c = *(undefined4 *)(param_1 + 0x440);
  uStack_18 = *(undefined4 *)(param_1 + 0x444);
  uStack_14 = *(undefined4 *)(param_1 + 0x448);
  uStack_10 = *(undefined4 *)(param_1 + 0x48c);
  uStack_c = *(undefined4 *)(param_1 + 0x490);
  TAsGenelCmp_FieldHassAyarla(*(undefined4 *)PTR_DAT_026cdad8,&uStack_1c,4,*(undefined4 *)PTR_DAT_026cfc30,
               *(undefined4 *)PTR_DAT_026ce6c0);
  uStack_10 = *(undefined4 *)(param_1 + 0x49c);
  TAsGenelCmp_FieldHassAyarla(*(undefined4 *)PTR_DAT_026cdad8,&uStack_10,0,*(undefined4 *)PTR_DAT_026cc94c,
               *(undefined4 *)PTR_DAT_026cfc34);
  return;
}

