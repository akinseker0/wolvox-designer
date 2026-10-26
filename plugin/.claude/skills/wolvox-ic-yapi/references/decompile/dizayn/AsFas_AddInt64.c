// TAsFastRepository_AddInt64  entry=00db5dc0  body=27 bytes
// (Ghidra 12.1.4 force-created function; static analysis)

// --- Cozumlenen cagrilar (map) ---
//   0xdb5dc0  AsFastRepositoryU.TAsFastRepository.AddInt64
//   0xdb86a8  AsFastRepositoryU.TDictionary<System.string,System.Int64>.AddOrSetValue



int TAsFastRepository_AddInt64(int param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4,
                undefined4 param_5)

{
  Int64__AddOrSetValue(*(undefined4 *)(param_1 + 0xc),param_2,param_3,param_4,param_5);
  return param_1;
}

