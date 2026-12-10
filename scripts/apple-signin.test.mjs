import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import {
  CONSENT_LINK_EXPIRED,
  CONSENT_LINK_INVALID,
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

function dashboardSource() {
  return readFileSync(new URL("../public/dashboard.html", import.meta.url), "utf8");
}

function inlineFunction(source, name) {
  const start = source.indexOf(`function ${name}(`);
  assert.notEqual(start, -1, name);
  const from = source.slice(Math.max(0, start - 6), start) === "async " ? start - 6 : start;
  let depth = 0;
  let started = false;
  for (let i = from; i < source.length; i += 1) {
    if (source[i] === "{") {
      depth += 1;
      started = true;
    } else if (source[i] === "}") {
      depth -= 1;
      if (started && depth === 0) return new Function(`return (${source.slice(from, i + 1)})`)();
    }
  }
  throw new Error(`could not extract ${name}`);
}

test("the dashboard loads supabase-js from the site, not a third-party CDN", () => {
  const page = dashboardSource();
  assert.equal(page.includes("jsdelivr"), false);
  assert.equal(page.includes("esm.sh"), false);
  assert.match(page, /import\("\/vendor\/supabase-js-2\.49\.4\.mjs"\)/);
  const vendor = readFileSync(new URL("../public/vendor/supabase-js-2.49.4.mjs", import.meta.url), "utf8");
  assert.match(vendor, /@supabase\/supabase-js@2\.49\.4/);
});

test("Apple return and Sign out drop the supabase-js copy of the session", async () => {
  const drop = inlineFunction(dashboardSource(), "dropSupabaseCopy");
  const calls = [];
  await drop({ auth: { signOut: async (opts) => calls.push(opts) } });
  assert.deepEqual(calls, [{ scope: "local" }]);
  const page = dashboardSource();
  const adopt = page.slice(page.indexOf("async function adoptAppleSession"), page.indexOf("function consentNext"));
  const signOut = page.slice(page.indexOf("$('signout-btn')"), page.indexOf("async function copy"));
  assert.match(adopt, /dropSupabaseCopy\(supabase\)/);
  assert.match(signOut, /dropSupabaseCopy\(supabase\)/);
});

test("the inline consent return path rejects hostile next values", () => {
  const consentReturnPath = inlineFunction(dashboardSource(), "consentReturnPath");
  const origin = "https://squirrelbrainapp.com";
  const good = "/oauth/consent?request_id=orq_abcdefgh";
  assert.equal(consentReturnPath(good, origin), good);
  const hostile = [
    "//evil",
    "//evil.example/oauth/consent",
    "/\\evil",
    "/oauth/consent\\evil",
    "%2f",
    "%2f%2fevil.example",
    "%5c",
    "/oauth/consent%2f%2fevil.example",
    "/oauth/consent%5cevil",
    "/oauth/consentX",
    "../",
    "/oauth/consent/../dashboard",
    "javascript:alert(1)",
    "/oauth/consent?\trequest_id=orq_abcdefgh",
    "/oauth/consent\r\nSet-Cookie:a",
    "/oauth/consent%252f%252fevil.example",
    "%252f%252fevil.example",
    "/oauth/consent?\0request_id=orq_abcdefgh",
    `/oauth/consent?request_id=${"a".repeat(2100)}`,
  ];
  for (const value of hostile) {
    assert.equal(consentReturnPath(value, origin), "", JSON.stringify(value));
  }
});

test("a malformed request id is not described as expired", () => {
  assert.equal(CONSENT_LINK_INVALID, "This sign-in link isn't valid.");
  assert.notEqual(CONSENT_LINK_INVALID, CONSENT_LINK_EXPIRED);
  const screen = readFileSync(new URL("../app/oauth/consent/consent-screen.tsx", import.meta.url), "utf8");
  assert.match(screen, /kind: "invalid-link"/);
  assert.match(screen, /CONSENT_LINK_INVALID/);
});

test("consent comments describe the live GET details lookup", () => {
  const lib = readFileSync(new URL("../lib/oauth-consent.mjs", import.meta.url), "utf8");
  const route = readFileSync(new URL("../app/api/oauth/consent/route.ts", import.meta.url), "utf8");
  assert.equal(lib.includes("answers 405"), false);
  assert.equal(route.includes("returns 405"), false);
});

test("pull requests to v2-rebuild run npm test on Node 22", () => {
  const workflow = readFileSync(new URL("../.github/workflows/test.yml", import.meta.url), "utf8");
  assert.match(workflow, /pull_request:/);
  assert.match(workflow, /v2-rebuild/);
  assert.match(workflow, /node-version:\s*22/);
  assert.match(workflow, /npm ci/);
  assert.match(workflow, /npm test/);
  assert.equal(/deploy|secrets\./i.test(workflow), false);
});
