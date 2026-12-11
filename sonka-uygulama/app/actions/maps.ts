"use server";
import { requirePerm } from "@/lib/auth";
import { done, fail } from "@/lib/action";
import { allow } from "@/lib/rateLimit";
import { testGoogleServerKey } from "@/lib/geocode";

export async function testMapsKey() {
  const me = await requirePerm("settings.integrations");
  if (!(await allow(`maps:test:${me.id}`, 10, 600_000))) return fail("Çok sık denendi");
  try { return done(await testGoogleServerKey()); } catch (e) { return fail((e as Error).message || "Denenemedi"); }
}
