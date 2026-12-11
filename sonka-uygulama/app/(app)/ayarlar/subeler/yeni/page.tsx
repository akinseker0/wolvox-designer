import { requirePerm } from "@/lib/auth";
import { PageHead } from "@/components/ui";
import { BranchForm } from "../form";

export default async function YeniSube() {
  await requirePerm("settings.general");
  return (<><PageHead title="Yeni şube" /><BranchForm /></>);
}
