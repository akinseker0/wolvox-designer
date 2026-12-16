import { AsyncLocalStorage } from "node:async_hooks";

/**
 * İnternetsiz yapılan işlemin telefondaki zamanı. lib/offline.ts gönderilen işlemi bu zamanla çalıştırır;
 * satış, ödeme, kasa ve stok hareketi kaydı gönderim anı yerine işlemin yapıldığı anla yazılır.
 * Normal ekran işlemlerinde boştur (undefined) ve veritabanı şimdiki zamanı yazar.
 */
const store = new AsyncLocalStorage<Date>();
export const runAt = <T>(at: Date | null, fn: () => T): T => (at ? store.run(at, fn) : fn());
export const actionAt = (): Date | undefined => store.getStore();
