import { requirePerm } from "@/lib/auth";
import { PageHead } from "@/components/ui";
import { SahaApp } from "./saha-app";

export default async function Saha() {
  await requirePerm("workorders.own");
  return (
    <>
      <PageHead title="Saha" sub="İnternet olmasa da işlerinizi görür ve kapatırsınız; bağlantı gelince otomatik gönderilir." />
      <SahaApp />
    </>
  );
}
