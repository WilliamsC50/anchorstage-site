"use client";

import type { FeedSession } from "./feed";

export default function NoticePanel({
  session,
  defaultNotice = null,
  defaultSubnotice = null,
  accentColor = "var(--aso-orange)",
}: {
  session: FeedSession | null;
  defaultNotice?: string | null;
  defaultSubnotice?: string | null;
  accentColor?: string;
}) {
  const headline = session?.notice?.trim() || defaultNotice || "";
  const body = session?.subnotice?.trim() || defaultSubnotice || "";

  return (
    <div
      className="relative flex flex-col gap-4"
      style={{
        border: `1.5px solid color-mix(in srgb, ${accentColor} 38%, transparent)`,
        boxShadow: `0 0 12px color-mix(in srgb, ${accentColor} 12%, transparent)`,
        borderRadius: 10,
        backgroundColor: "rgba(0, 0, 0, 0.20)",
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
        padding: "28px 32px 32px",
      }}
    >
      {/* LIVE NOTICE pill, top-right of container */}
      <span
        className="absolute uppercase font-semibold"
        style={{
          top: -11,
          right: 12,
          fontSize: 9,
          letterSpacing: "0.3em",
          padding: "3px 10px",
          borderRadius: 20,
          border: "1.5px solid #cc0000",
          backgroundColor: "#000000",
          color: "#cc0000",
        }}
      >
        Live Notice
      </span>

      <p
        className="font-semibold uppercase"
        style={{ fontSize: 12, letterSpacing: "0.45em", color: accentColor, opacity: 0.80 }}
      >
        Tonight
      </p>
      <p
        className="font-bold text-white"
        style={{ fontSize: 34, letterSpacing: "0.01em", opacity: 0.80, lineHeight: 1.2 }}
      >
        {headline}
      </p>
      <p
        className="text-white"
        style={{ fontSize: 18, letterSpacing: "0.03em", opacity: 0.40 }}
      >
        {body}
      </p>
    </div>
  );
}
