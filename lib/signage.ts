// Where paired screens get their content. next.config.ts forwards /api/screen/*
// there, so a screen only ever talks to this site's own address.
// Set SIGNAGE_API_ORIGIN to point a local or preview site at another app.
export const SIGNAGE_API_ORIGIN = (
  process.env.SIGNAGE_API_ORIGIN || "https://intake.anchorstageops.com"
).replace(/\/+$/, "");
