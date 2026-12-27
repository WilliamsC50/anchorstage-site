"use client";

import { useEffect, useState } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

export type Slide = {
  id?: string;
  label?: string;
  heading?: string;
  body?: string;
  imageUrl?: string;
};

// ─── Configuration ────────────────────────────────────────────────────────────

const SLIDE_INTERVAL_MS = 10_000;
const FADE_DURATION_MS = 350;

const PLACEHOLDER_SLIDES: Slide[] = [
  {
    label: "Bar Specials",
    heading: "Tonight's Bar Specials",
    body: "Ask your bartender for tonight's featured drinks and deals.",
  },
  {
    label: "PA Rentals",
    heading: "Need a PA System?",
    body: "Small PA rentals available through ASO & CFAV. Ask at the Tech Table.",
  },
  {
    label: "Event Photos",
    heading: "Event Photography",
    body: "Professional event photos from past shows. Check our social pages.",
  },
  {
    label: "Open Mic Gallery",
    heading: "Open Mic Gallery",
    body: "Photos from past open mic nights. Follow us to see yours.",
  },
];

// ─── Component ────────────────────────────────────────────────────────────────

export default function CarouselPanel({
  enabled,
  slides: ownSlides,
  displayName = "",
  accentColor = "var(--aso-orange)",
}: {
  enabled: boolean;
  slides: Slide[];
  displayName?: string;
  accentColor?: string;
}) {
  const slides = ownSlides.length > 0 ? ownSlides : PLACEHOLDER_SLIDES;
  const count = slides.length;
  const [position, setPosition] = useState(0);
  const [fading, setFading] = useState(false);
  const slideIndex = position % count;

  // ── Auto-advance slides with fade ──────────────────────────────────────────
  useEffect(() => {
    if (!enabled || count <= 1) return;

    // Depends on the number of slides, not the list: each refresh brings a new
    // list, and restarting the timer for it would hold the first slide forever.
    let fade: ReturnType<typeof setTimeout> | undefined;
    const timer = setInterval(() => {
      setFading(true);
      fade = setTimeout(() => {
        setPosition((i) => (i + 1) % count);
        setFading(false);
      }, FADE_DURATION_MS);
    }, SLIDE_INTERVAL_MS);

    return () => {
      clearInterval(timer);
      clearTimeout(fade);
    };
  }, [enabled, count]);

  // When carousel is off, render the static event identity block in its place
  if (!enabled) {
    return (
      <div className="flex flex-col items-center gap-1 text-center">
        {displayName && (
          <p
            className="font-bold uppercase text-white"
            style={{ fontSize: 24, letterSpacing: "0.22em", opacity: 0.36 }}
          >
            {displayName}
          </p>
        )}
      </div>
    );
  }

  const slide = slides[slideIndex];
  const hasImage = !!slide.imageUrl;

  return (
    <div
      className="w-full"
      style={{
        position: "relative",
        overflow: "hidden",
        borderRadius: 8,
      }}
    >
      {/* Slide content, fades on transition */}
      <div
        style={{
          transition: `opacity ${FADE_DURATION_MS}ms ease`,
          opacity: fading ? 0 : 1,
        }}
      >
        {/* Image: contain-fit so full graphic is always visible; no cropping */}
        {hasImage && (
          <div
            style={{
              width: "100%",
              height: 320,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "rgba(0, 0, 0, 0.20)",
              backdropFilter: "blur(14px)",
              WebkitBackdropFilter: "blur(14px)",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={slide.imageUrl}
              alt={slide.heading ?? ""}
              style={{
                display: "block",
                maxWidth: "100%",
                maxHeight: "100%",
                width: "auto",
                height: "auto",
                objectFit: "contain",
              }}
            />
          </div>
        )}

        {/* Text: padded below the image (or standalone for text-only slides) */}
        {(slide.label || slide.heading || slide.body) && (
          <div style={{ padding: "0.75rem 1.25rem 0" }}>
            {/* Label pill inline for text-only slides */}
            {slide.label && (
              <span
                className="uppercase font-semibold"
                style={{
                  display: "inline-block",
                  fontSize: 9,
                  letterSpacing: "0.3em",
                  padding: "3px 10px",
                  borderRadius: 20,
                  border: `1.5px solid color-mix(in srgb, ${accentColor} 40%, transparent)`,
                  color: `color-mix(in srgb, ${accentColor} 75%, transparent)`,
                  marginBottom: "0.5rem",
                }}
              >
                {slide.label}
              </span>
            )}

            {slide.heading && (
              <p
                className="font-bold text-white"
                style={{
                  fontSize: 22,
                  letterSpacing: "0.02em",
                  opacity: 0.78,
                  marginBottom: "0.35rem",
                  lineHeight: 1.25,
                }}
              >
                {slide.heading}
              </p>
            )}

            {slide.body && (
              <p
                className="text-white"
                style={{
                  fontSize: 16,
                  letterSpacing: "0.03em",
                  opacity: 0.38,
                }}
              >
                {slide.body}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Progress dots */}
      <div className="flex gap-1.5" style={{ padding: "0.5rem 1.25rem 0.75rem" }}>
        {slides.map((_, i) => (
          <div
            key={i}
            style={{
              height: 3,
              borderRadius: 2,
              width: i === slideIndex ? 18 : 5,
              backgroundColor:
                i === slideIndex
                  ? `color-mix(in srgb, ${accentColor} 75%, transparent)`
                  : "rgba(255,255,255,0.18)",
              transition: "width 0.3s ease, background-color 0.3s ease",
            }}
          />
        ))}
      </div>
    </div>
  );
}
