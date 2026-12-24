"use client";

// PostHog analytics for the marketing site.
//
// What this gives us with zero per-component wiring:
//  • Pageviews on every App Router navigation (captured manually below, because
//    client-side route changes don't trigger a full page load).
//  • Autocapture of clicks (PostHog default) — so every CTA click, including the
//    primary CTAs, is tracked without extra code.
//  • Historical waitlist signups were captured in Footer.tsx; that form is no longer shown.
//
// person_profiles: "identified_only" keeps anonymous browsing cheap and private —
// a PostHog person profile is only created once someone submits their email
// (Footer calls posthog.identify on a successful signup).

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { POSTHOG_KEY, POSTHOG_HOST } from "@/lib/config";
import { isOAuthConsentPath } from "@/lib/oauth-consent.mjs";
import { isUploadPath } from "@/lib/upload-page.mjs";

let inited = false;

export default function Analytics() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // The OAuth consent page loads no analytics. posthog-js is imported only
  // after we know this navigation is a marketing page, so a direct visit to
  // /oauth/consent never requests the library. /upload is the same: its link
  // carries a one-use token.
  useEffect(() => {
    if (isOAuthConsentPath(pathname) || isUploadPath(pathname)) return;
    let cancelled = false;
    let url = window.location.origin + pathname;
    const qs = searchParams?.toString();
    if (qs) url += `?${qs}`;
    import("posthog-js").then(({ default: posthog }) => {
      if (cancelled || isOAuthConsentPath(window.location.pathname) || isUploadPath(window.location.pathname)) return;
      if (!inited) {
        posthog.init(POSTHOG_KEY, {
          api_host: POSTHOG_HOST,
          person_profiles: "identified_only",
          capture_pageview: false, // we capture pageviews manually for the App Router
          capture_pageleave: true,
          // Click maps / scroll maps on the marketing pages.
          capture_heatmaps: true,
          // Session replay — only records once you flip "Record user sessions" ON in
          // the PostHog project settings. Inputs are masked so the email someone
          // types into the launch-list form is never captured.
          session_recording: { maskAllInputs: true },
        });
        inited = true;
      }
      posthog.capture("$pageview", { $current_url: url });
    });
    return () => {
      cancelled = true;
    };
  }, [pathname, searchParams]);

  return null;
}
