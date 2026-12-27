import type { NextConfig } from "next";
import { SIGNAGE_API_ORIGIN } from "./lib/signage";

const nextConfig: NextConfig = {
  async rewrites() {
    // Venue screens talk to this site; the app answers.
    return [{ source: "/api/screen/:path*", destination: `${SIGNAGE_API_ORIGIN}/api/screen/:path*` }];
  },
  async redirects() {
    // Retired public marketing routes. All permanent (308) so search engines
    // transfer the legacy URLs and only the five canonical pages stay indexable.
    //
    // Fragments are preserved by the browser: a URL fragment is never sent to
    // the server, and browsers reapply it when the Location header carries none
    // of its own.
    return [
      // Legacy Workstations documentation page.
      { source: "/workstations", destination: "/platform", permanent: true },

      // Audience pages collapsed onto the single Who It's For page.
      { source: "/for-members", destination: "/who-its-for", permanent: true },
      { source: "/for-members/:persona", destination: "/who-its-for", permanent: true },

      // Founder/company page folded into About.
      { source: "/team", destination: "/about", permanent: true },

      // Production-service marketing routes. ASO is not a production company,
      // so these have no canonical replacement in the five-page architecture.
      { source: "/services", destination: "/", permanent: true },
      { source: "/photos", destination: "/", permanent: true },
      // Contact lives on About (DESIGN-16A.3).
      { source: "/contact", destination: "/about#contact", permanent: true },
      { source: "/insurance", destination: "/", permanent: true },
      { source: "/media-release", destination: "/", permanent: true },

      // No pricing page: membership is free and the CTA carries it.
      { source: "/pricing", destination: "/", permanent: true },

      // Screen controls live in the signed-in app.
      {
        source: "/dashboard/open-mic/:screenSlug",
        destination: "https://intake.anchorstageops.com/dashboard/signage/:screenSlug",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
