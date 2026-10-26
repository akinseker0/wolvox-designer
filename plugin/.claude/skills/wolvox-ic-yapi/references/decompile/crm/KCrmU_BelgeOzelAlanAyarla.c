// TK_CrmF_BelgeOzelAlanAyarla  entry=01d9d3c8  body=349 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0x1d9d3c8  K_CrmU.TK_CrmF.BelgeOzelAlanAyarla
//   0x1657220  ASOzelAlan.TASOzelAlan.SetActive
//   0x409280  System.@UStrAsg
//   0x25ec8d8  AnaFormU.AsOzelAlanAyarla



void TK_CrmF_BelgeOzelAlanAyarla(int param_1,undefined4 param_2,undefined4 param_3)

{
  int iVar1;
  undefined4 local_c;
  
  local_c = param_3;
  TASOzelAlan_SetActive(*(undefined4 *)(param_1 + 0x1604),0);
  iVar1 = *(int *)(param_1 + 0x1604);
  *(undefined4 *)(iVar1 + 0x380) = *(undefined4 *)(param_1 + 0x540);
  System__UStrAsg(iVar1 + 0x370,L"FATURA");
  local_c = *(undefined4 *)(param_1 + 0x1604);
  AnaFormU_AsOzelAlanAyarla(&local_c,0,0,0);
  TASOzelAlan_SetActive(*(undefined4 *)(param_1 + 0x1604),1);
  TASOzelAlan_SetActive(*(undefined4 *)(param_1 + 0x1608),0);
  iVar1 = *(int *)(param_1 + 0x1608);
  *(undefined4 *)(iVar1 + 0x380) = *(undefined4 *)(param_1 + 0xb44);
  System__UStrAsg(iVar1 + 0x370,L"IRSALIYE");
  local_c = *(undefined4 *)(param_1 + 0x1608);
  AnaFormU_AsOzelAlanAyarla(&local_c,0,0,0);
  TASOzelAlan_SetActive(*(undefined4 *)(param_1 + 0x1608),1);
  TASOzelAlan_SetActive(*(undefined4 *)(param_1 + 0x160c),0);
  iVar1 = *(int *)(param_1 + 0x160c);
  *(undefined4 *)(iVar1 + 0x380) = *(undefined4 *)(param_1 + 0x840);
  System__UStrAsg(iVar1 + 0x370,L"TEKLIF");
  local_c = *(undefined4 *)(param_1 + 0x160c);
  AnaFormU_AsOzelAlanAyarla(&local_c,0,0,0);
  TASOzelAlan_SetActive(*(undefined4 *)(param_1 + 0x160c),1);
  TASOzelAlan_SetActive(*(undefined4 *)(param_1 + 0x1610),0);
  iVar1 = *(int *)(param_1 + 0x1610);
  *(undefined4 *)(iVar1 + 0x380) = *(undefined4 *)(param_1 + 0x9b4);
  System__UStrAsg(iVar1 + 0x370,L"SIPARIS");
  local_c = *(undefined4 *)(param_1 + 0x1610);
  AnaFormU_AsOzelAlanAyarla(&local_c,0,0,0);
  TASOzelAlan_SetActive(*(undefined4 *)(param_1 + 0x1610),1);
  return;
}

