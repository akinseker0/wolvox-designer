import { requirePerm } from "@/lib/auth";
import { PageHead } from "@/components/ui";
import { PosForm } from "../../forms";

export default async function YeniPos() {
  await requirePerm("settings.bankPos");
  return (<><PageHead title="Yeni POS" /><PosForm /></>);
}
