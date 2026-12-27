"use client";

import { QRCodeSVG } from "qrcode.react";
import type { Pairing } from "./feed";
import { useCanvasFit } from "./useCanvasFit";

/** Shown until an owner pairs this screen. Sized to scan and read from across a room. */
export default function PairingScreen({
  pairing = null,
  busy = false,
  message,
}: {
  pairing?: Pairing | null;
  busy?: boolean;
  message?: string;
}) {
  const canvas = useCanvasFit();

  return (
    <div style={{ position: "fixed", inset: 0, backgroundColor: "#0F2F4F", overflow: "hidden" }}>
      <div style={{ ...canvas, display: "flex", alignItems: "center", justifyContent: "center", gap: 120, color: "#ffffff" }}>
        {message !== undefined ? (
          <p style={{ fontSize: 48, fontWeight: 600 }}>{message}</p>
        ) : pairing ? (
          <>
            <div style={{ backgroundColor: "#ffffff", padding: 40, borderRadius: 24, lineHeight: 0 }}>
              <QRCodeSVG value={pairing.pair_url} size={620} bgColor="#ffffff" fgColor="#000000" level="M" />
            </div>
            <div style={{ width: 800 }}>
              <p style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.1, margin: 0 }}>Scan to pair this screen</p>
              <p style={{ fontSize: 34, lineHeight: 1.4, marginTop: 28 }}>
                Use a phone signed in to AnchorStage Ops, and check that it shows this code:
              </p>
              <p data-testid="pairing-code" style={{ fontSize: 124, fontWeight: 800, letterSpacing: "0.06em", margin: "28px 0 0", fontFamily: "monospace", whiteSpace: "nowrap" }}>
                {pairing.code}
              </p>
              <p style={{ fontSize: 28, lineHeight: 1.4, marginTop: 28 }}>
                Can&apos;t scan? Type the code at {pairing.manual_url.replace(/^https?:\/\//, "")}
              </p>
              {busy && <p style={{ fontSize: 28, marginTop: 20 }}>Reconnecting…</p>}
            </div>
          </>
        ) : (
          <p style={{ fontSize: 48, fontWeight: 600 }}>{busy ? "Connecting…" : ""}</p>
        )}
      </div>
    </div>
  );
}
