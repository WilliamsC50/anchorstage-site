"use client";

import { useMemo } from "react";
import { QRCodeSVG } from "qrcode.react";
import SignupDisplay from "./SignupDisplay";
import NoticePanel from "./NoticePanel";
import CarouselPanel from "./CarouselPanel";
import type { LiveFeed } from "./feed";
import { CANVAS_W, useCanvasFit } from "./useCanvasFit";
import { useStableImages } from "./useStableImages";

// ─── Canvas geometry ──────────────────────────────────────────────────────────

const SAFE = 64;
const LEFT_W = 720;
const COL_GAP = 48;

// ─── Component ────────────────────────────────────────────────────────────────

export default function DisplayCanvas({ feed }: { feed: LiveFeed }) {
  const { screen, session, slides } = feed;
  const canvas = useCanvasFit();
  const images = useMemo(
    () => [screen.background, screen.logo, ...slides.map((s) => s.image)],
    [screen, slides]
  );
  const imageUrl = useStableImages(images);
  const logoUrl = imageUrl(screen.logo);

  const hasQueue = screen.type === "OPEN_MIC";

  const rightX = hasQueue ? SAFE + LEFT_W + COL_GAP : SAFE;
  const rightW = CANVAS_W - rightX - SAFE;

  // Per-screen overrides from signage_screen; null preserves the built-in ASO palette.
  const accentColor = screen.accent_color ?? "var(--aso-orange)";
  const secondaryColor = screen.secondary_color ?? "var(--aso-blue-light)";

  const bgUrl = imageUrl(screen.background);
  const shade = "linear-gradient(to right, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0.30) 45%, rgba(0,0,0,0.26) 100%)";
  const backgroundImage = bgUrl ? `${shade}, url(${JSON.stringify(bgUrl)})` : shade;

  const hasCta = !!(
    screen.website_url ||
    screen.tip_url ||
    logoUrl ||
    screen.attribution_text
  );

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "#000",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          ...canvas,
          backgroundColor: "#0F2F4F",
          backgroundImage,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >

        {/* ── Left: live signup queue (OPEN_MIC only) ──────────────────────── */}
        {hasQueue && (
          <div
            style={{
              position: "absolute",
              left: SAFE,
              top: SAFE,
              width: LEFT_W,
              bottom: SAFE,
              borderRadius: 12,
              backgroundColor: "rgba(0, 0, 0, 0.20)",
              backdropFilter: "blur(14px)",
              WebkitBackdropFilter: "blur(14px)",
              border: `1.5px solid color-mix(in srgb, ${accentColor} 38%, transparent)`,
              boxShadow: `0 0 12px color-mix(in srgb, ${accentColor} 12%, transparent)`,
              overflow: "hidden",
            }}
          >
            <SignupDisplay
              session={session}
              accentColor={accentColor}
              secondaryColor={secondaryColor}
            />
          </div>
        )}

        {/* ── Right: notice → carousel → CTA ──────────────────────────────── */}
        <div
          style={{
            position: "absolute",
            left: rightX,
            top: SAFE,
            width: rightW,
            bottom: SAFE,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            userSelect: "none",
            pointerEvents: "none",
          }}
        >

          {/* 1. Notice panel */}
          <NoticePanel
            session={session}
            defaultNotice={screen.default_notice}
            defaultSubnotice={screen.default_subnotice}
            accentColor={accentColor}
          />

          {/* 2. Carousel */}
          <CarouselPanel
            enabled={session?.carousel_enabled ?? false}
            slides={slides.map((s) => ({
              id: s.id,
              heading: s.title ?? undefined,
              body: s.body ?? undefined,
              imageUrl: imageUrl(s.image) ?? undefined,
            }))}
            displayName={screen.display_name}
            accentColor={accentColor}
          />

          {/* 3. CTA row — hidden when no config is set */}
          {hasCta && (
            <div
              style={{
                backgroundColor: "rgba(0, 0, 0, 0.20)",
                border: `1px solid color-mix(in srgb, ${accentColor} 38%, transparent)`,
                boxShadow: `0 0 12px color-mix(in srgb, ${accentColor} 12%, transparent)`,
                borderRadius: 14,
                backdropFilter: "blur(14px)",
                WebkitBackdropFilter: "blur(14px)",
                padding: "20px 28px",
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-evenly",
              }}
            >
              {/* Website QR */}
              {screen.website_url && (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                  <div style={{ backgroundColor: "#ffffff", padding: 10, borderRadius: 8, lineHeight: 0 }}>
                    <QRCodeSVG
                      value={screen.website_url}
                      size={156}
                      bgColor="#ffffff"
                      fgColor="#000000"
                      level="H"
                    />
                  </div>
                  <p style={{ fontSize: 14, fontWeight: 600, color: "rgba(255,255,255,0.75)", letterSpacing: "0.04em", textAlign: "center", margin: 0 }}>
                    Visit our website
                  </p>
                </div>
              )}

              {/* Center: logo + attribution */}
              {(logoUrl || screen.attribution_text) && (
                <>
                  <div
                    style={{
                      width: 1,
                      height: 150,
                      borderRadius: 1,
                      backgroundColor: `color-mix(in srgb, ${accentColor} 35%, transparent)`,
                    }}
                  />
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 10,
                      padding: "0 40px",
                    }}
                  >
                  {logoUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={logoUrl}
                      alt="Logo"
                      width={260}
                      height={260}
                      style={{ objectFit: "contain", position: "relative", top: 60 }}
                    />
                  )}
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 22 }}>
                    <span style={{ fontSize: 12, fontWeight: 500, color: "rgba(255,255,255,0.46)", letterSpacing: "0.05em", whiteSpace: "nowrap" }}>
                      Presented by Central Florida AV Solutions
                    </span>
                    <span style={{ fontSize: 12, fontWeight: 500, color: "rgba(255,255,255,0.46)", letterSpacing: "0.05em" }}>
                      •
                    </span>
                    <span style={{ fontSize: 12, fontWeight: 500, color: "rgba(255,255,255,0.46)", letterSpacing: "0.05em", whiteSpace: "nowrap" }}>
                      Hosted by AnchorStage Operations
                    </span>
                  </div>
                  </div>
                  <div
                    style={{
                      width: 1,
                      height: 150,
                      borderRadius: 1,
                      backgroundColor: `color-mix(in srgb, ${accentColor} 35%, transparent)`,
                    }}
                  />
                </>
              )}

              {/* Tip QR */}
              {screen.tip_url && (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                  <div style={{ backgroundColor: "#ffffff", padding: 10, borderRadius: 8, lineHeight: 0 }}>
                    <QRCodeSVG
                      value={screen.tip_url}
                      size={156}
                      bgColor="#ffffff"
                      fgColor="#000000"
                      level="H"
                    />
                  </div>
                  <p style={{ fontSize: 14, fontWeight: 600, color: "rgba(255,255,255,0.75)", letterSpacing: "0.04em", textAlign: "center", margin: 0 }}>
                    Scan to tip the crew
                  </p>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
