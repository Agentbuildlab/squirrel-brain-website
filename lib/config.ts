// Public TestFlight beta link (created 2026-06-11). Kept for internal use;
// public CTAs point at the live App Store listing.
export const TESTFLIGHT_URL = "https://testflight.apple.com/join/R7WRjGEC";

// Canonical App Store listing, verified 2026-12-03 via
// https://itunes.apple.com/lookup?id=6788229416 (trackViewUrl, HTTP 200).
// Bundle com.squirrelbrainapp.app, seller Acorn Labs LLC, name
// "Squirrel Brain: AI Reminders". Price: free to download; optional Plus
// is $14.99/month with a 1-week free trial (from the public listing text).
export const APP_STORE_ID = "6788229416";
export const APP_STORE_URL =
  "https://apps.apple.com/us/app/squirrel-brain-ai-reminders/id6788229416";
export const APP_STORE_LISTING_LIVE = true;

export const SITE_NAME = "Squirrel Brain";
export const SITE_TAGLINE = "Speak it. Snap it. Stash it.";
export const SITE_DESCRIPTION =
  "Squirrel Brain turns voice notes, photos, screenshots, texts, and emails into reminders, alarms, notes, and calendar events — so busy people don't forget what matters.";

export const POSTHOG_KEY = "phc_mtTXNiTrgfZWWnh6akwidh82ZNnWM2zrdFxjw8MYUC2B";
export const POSTHOG_HOST = "https://us.i.posthog.com";

// "Scuttle calls you right now" live demo — the widget ships DARK until the
// app-side endpoint exists (spec: docs/CALL_ME_DEMO_SPEC.md). Flip this to
// true AND set CALL_DEMO_ENDPOINT + CALL_DEMO_KEY in Vercel env to go live.
export const CALL_ME_DEMO_ENABLED = false;
