import { WoList } from "../list";
import type { WoFilter } from "@/lib/wo";

export default function Page({ searchParams }: { searchParams: Promise<WoFilter & { sayfa?: string }> }) {
  return <WoList listKey="tamamlanan" searchParams={searchParams} />;
}
