import { requirePerm } from "@/lib/auth";
import { PageHead } from "@/components/ui";
import { BankForm } from "../../forms";

export default async function YeniBanka() {
  await requirePerm("settings.bankPos");
  return (<><PageHead title="Yeni banka hesabı" /><BankForm /></>);
}
