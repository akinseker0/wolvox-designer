// KProm_IndirimCokluStokEle  entry=020376a0  body=142 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x24ed69c  Genel._
//   0x17b02b0  AsGenelU.TAsGenelCmp.PanelFormGoster
//   0xb2a2a8  JvBaseEdits.TJvCustomNumEdit.GetValue
//   0x2037758  K_PromosyonTanimU.TK_PromosyonTanimF.IndirimStokEkle
//   0x407e34  System.@LStrClr
// --- Referans verilen string'ler ---
//   0x2037748  "İndirim"



void KProm_IndirimCokluStokEle(int param_1,undefined4 param_2,undefined4 param_3)

{
  undefined4 *in_FS_OFFSET;
  unkbyte10 in_ST0;
  unkbyte10 in_ST1;
  undefined4 uVar1;
  undefined2 uVar2;
  undefined8 uVar3;
  undefined2 uVar4;
  undefined4 uStack_18;
  undefined *puStack_14;
  undefined1 *puStack_10;
  undefined4 uStack_8;
  
  puStack_10 = &stack0xfffffffc;
  uStack_8 = 0;
  puStack_14 = &UNK_0203772e;
  uStack_18 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_18;
  Genel__(&UNK_02037748,&uStack_8,param_3,1,1,1);
  TAsGenelCmp_PanelFormGoster(*(undefined4 *)PTR_DAT_026cdad8,*(undefined4 *)(param_1 + 0x674),uStack_8);
  TJvCustomNumEdit_GetValue(*(undefined4 *)(param_1 + 0x67c));
  uVar3 = (undefined8)in_ST0;
  uVar4 = (undefined2)((unkuint10)in_ST0 >> 0x40);
  TJvCustomNumEdit_GetValue(*(undefined4 *)(param_1 + 0x684));
  uVar1 = (undefined4)in_ST1;
  uVar2 = (undefined2)((unkuint10)in_ST1 >> 0x40);
  TK_PromosyonTanimF_IndirimStokEkle(param_1,*(undefined4 *)(*(int *)PTR_DAT_026cfd30 + 0x3c0),1,uVar1,
               (int)((unkuint10)in_ST1 >> 0x20),uVar2,uVar3,uVar4);
  *in_FS_OFFSET = uVar1;
  System__LStrClr(&uStack_8,uVar1,CONCAT22(0x203,uVar2),0x7735);
  return;
}

