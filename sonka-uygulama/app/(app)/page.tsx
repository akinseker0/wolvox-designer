import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { PageHead, Card } from "@/components/ui";

export default async function Home() {
  const u = await requireUser();
  return (
    <>
      <PageHead title={`Hoş geldiniz, ${u.name}`} sub="Teknik servis yönetimi" />
      <Card>
        <form action="/ara" className="inline">
          <input name="q" placeholder="Müşteri sorgula: ad, telefon veya müşteri no" minLength={2} style={{ minWidth: 320 }} />
          <button className="primary">Ara</button>
        </form>
        <p><Link href="/musteriler/yeni">Yeni müşteri</Link></p>
      </Card>
    </>
  );
}
