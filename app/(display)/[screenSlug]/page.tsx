import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ScreenPlayer from "../_player/ScreenPlayer";
import { SIGNAGE_API_ORIGIN } from "@/lib/signage";

type Props = {
  params: Promise<{ screenSlug: string }>;
};

export const metadata: Metadata = {
  title: "Screen | AnchorStage Ops",
  robots: { index: false, follow: false },
  // A paired address carries its key after "#"; never pass any of it on.
  referrer: "no-referrer",
};

// Signage slugs are normalized by the app on creation to lowercase letters,
// digits, and hyphens. Anything else cannot name a screen, so it 404s here
// without a round trip (stray marketing URLs, probes like /.env).
const SCREEN_SLUG_PATTERN = /^[a-z0-9-]{1,80}$/;

export default async function ScreenPage({ params }: Props) {
  const { screenSlug } = await params;

  if (!SCREEN_SLUG_PATTERN.test(screenSlug)) {
    notFound();
  }

  // Only a definite "no such screen" is a 404. If the app cannot be reached the
  // player still loads, so a TV that restarts during a hiccup recovers by itself.
  let status = 0;
  try {
    const res = await fetch(`${SIGNAGE_API_ORIGIN}/api/screen/${screenSlug}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    status = res.status;
  } catch {
    console.error("screen lookup unavailable");
  }
  if (status === 404) {
    notFound();
  }

  return <ScreenPlayer key={screenSlug} screenSlug={screenSlug} />;
}
