import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import {
  CONSENT_LINK_EXPIRED,
  appleOAuthRedirectTo,
  isExpiredConsentLookup,
} from "../lib/oauth-consent.mjs";

const origin = "https://squirrelbrainapp.com";

test("Apple sign-in redirect keeps a validated consent return and rejects open redirects", () => {
  const next = "/oauth/consent?request_id=orq_abcdefgh";
  const redirectTo = appleOAuthRedirectTo(origin, next);
  assert.equal(
    redirectTo,
    origin + "/dashboard?next=" + encodeURIComponent(next),
  );
  const parsed = new URL(redirectTo);
  assert.equal(parsed.origin, origin);
  assert.equal(parsed.pathname, "/dashboard");
  assert.equal(parsed.searchParams.get("next"), next);

  for (const bad of [
    "https://evil.example/oauth/consent",
    "//evil.example/oauth/consent",
    "/oauth/consent/../dashboard",
    "javascript:alert(1)",
    "/dashboard?next=/oauth/consent",
  ]) {
    const fallback = appleOAuthRedirectTo(origin, bad);
    assert.equal(fallback, origin + "/dashboard", bad);
    assert.equal(new URL(fallback).search, "", bad);
  }
});

test("dashboard sign-in offers Sign in with Apple through the Supabase client", () => {
  const page = readFileSync(new URL("../public/dashboard.html", import.meta.url), "utf8");
  assert.match(page, />Sign in with Apple</);
  assert.match(page, /background:\s*#000/);
  assert.match(page, /color:\s*#fff/);
  assert.match(page, /signInWithOAuth\(\{\s*provider:\s*"apple"/);
  assert.match(page, /appleOAuthRedirectTo\(location\.origin/);
  assert.match(page, /id="apple-btn"/);
});

test("an expired consent request explains itself and disables Approve", () => {
  assert.equal(CONSENT_LINK_EXPIRED, "This sign-in link expired. Go back to the app and try connecting again.");
  assert.equal(isExpiredConsentLookup(400, { error: "invalid_request" }), true);
  assert.equal(isExpiredConsentLookup(401, { error: "login_required" }), false);
  assert.equal(isExpiredConsentLookup(200, { client_name: "Chat", redirect_host: "chat.example" }), false);
  const screen = readFileSync(new URL("../app/oauth/consent/consent-screen.tsx", import.meta.url), "utf8");
  assert.match(screen, /isExpiredConsentLookup\(status, body\)/);
  assert.match(screen, /CONSENT_LINK_EXPIRED/);
  assert.match(screen, /kind: "expired"/);
  assert.match(screen, /<button[^>]*disabled[^>]*>\s*Approve\s*<\/button>/);
});
