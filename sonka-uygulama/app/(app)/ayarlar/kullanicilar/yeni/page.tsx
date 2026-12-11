import { requirePerm } from "@/lib/auth";
import { PageHead } from "@/components/ui";
import { UserForm } from "../form";

export default async function YeniKullanici() {
  const me = await requirePerm("users.manage");
  return (<><PageHead title="Yeni kullanıcı" /><UserForm me={me} /></>);
}
