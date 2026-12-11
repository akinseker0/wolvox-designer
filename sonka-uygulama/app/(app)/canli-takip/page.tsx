import { requirePerm } from "@/lib/auth";
import { PageHead } from "@/components/ui";
import { trackingData } from "@/lib/tracking";
import { TrackingView } from "./tracking-view";

export const dynamic = "force-dynamic";

export default async function CanliTakip() {
  await requirePerm("tracking.live");
  const techs = await trackingData();
  return (
    <>
      <PageHead title="Canlı Takip" sub="Teknisyenlerin son konumu ve bugünkü güzergâhı. Sayfa 30 saniyede bir kendiliğinden yenilenir." />
      <TrackingView techs={techs} now={new Date().toISOString()} />
    </>
  );
}
