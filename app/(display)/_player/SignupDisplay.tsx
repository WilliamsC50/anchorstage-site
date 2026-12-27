"use client";

import type { FeedSession } from "./feed";

export default function SignupDisplay({
  session,
  accentColor = "var(--aso-orange)",
  secondaryColor = "var(--aso-blue-light)",
}: {
  session: FeedSession | null;
  accentColor?: string;
  secondaryColor?: string;
}) {
  const nowPlaying = session?.now_playing ?? null;
  const upNext = session?.up_next ?? [];

  // Slot numbers for Up Next: if someone is on stage they hold slot 1.
  const upNextStartSlot = nowPlaying ? 2 : 1;

  // ── No active session ──────────────────────────────────────────────────────
  if (!session) {
    return (
      <div className="h-full flex flex-col items-center justify-center px-10 gap-3 text-center">
        <p className="text-2xl font-semibold text-white/40">No Active Session</p>
        <p className="text-sm text-white/20">Check back when the show starts</p>
      </div>
    );
  }

  // ── Active session with live data ──────────────────────────────────────────
  return (
    <div className="h-full overflow-y-auto scrollbar-hide px-12 py-10 flex flex-col gap-10">

      {/* NOW PLAYING ─────────────────────────────────────────────────────── */}
      <section>
        <p
          className="font-semibold uppercase mb-1"
          style={{ fontSize: "3.75rem", letterSpacing: "0.06em", color: accentColor, opacity: 0.82 }}
        >
          Now Playing
        </p>
        <div className="border-t" style={{ borderTopColor: `color-mix(in srgb, ${accentColor} 25%, transparent)` }} />
        {nowPlaying && (
          <div>
            <p className="font-black text-white leading-tight tracking-tight" style={{ fontSize: "5rem" }}>
              {nowPlaying.name}
            </p>
            {nowPlaying.song && (
              <p className="text-xl text-white/50 mt-2">{nowPlaying.song}</p>
            )}
          </div>
        )}
      </section>

      {/* UP NEXT ─────────────────────────────────────────────────────────── */}
      <section>
        <p
          className="text-lg font-bold tracking-widest uppercase mb-3"
          style={{ color: secondaryColor }}
        >
          Up Next
        </p>
        {upNext.length > 0 ? (
          <ol className="flex flex-col gap-4">
            {upNext.map((signup, i) => (
              <li key={signup.id} className="flex items-baseline gap-5">
                <span
                  className="text-base font-semibold tabular-nums w-5 text-right shrink-0 opacity-50"
                  style={{ color: secondaryColor }}
                >
                  {i + upNextStartSlot}
                </span>
                <div>
                  <p className="text-3xl font-bold text-white">
                    {signup.name}
                  </p>
                  {signup.song && (
                    <p className="text-base text-white/40 mt-0.5">
                      {signup.song}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-lg text-white/30 italic">No one queued yet</p>
        )}
      </section>


    </div>
  );
}
