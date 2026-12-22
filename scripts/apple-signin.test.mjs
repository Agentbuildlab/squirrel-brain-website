import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import test from "node:test";
import { readFileSync } from "node:fs";
import {
  CONSENT_LINK_EXPIRED,
  CONSENT_LINK_INVALID,
  appleOAuthRedirectTo,
  buildSwitchAccountUrl,
  clearLocalAuthSessions,
  consentFailureDisablesApprove,
  consentFailureMessage,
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

test("request_expired is the expired screen and unknown codes disable Approve", () => {
  assert.equal(isExpiredConsentLookup(400, { error: "request_expired" }), true);
  assert.equal(isExpiredConsentLookup(400, { error: "invalid_request" }), true);
  assert.equal(consentFailureMessage(400, { error: "request_expired" }), CONSENT_LINK_EXPIRED);
  assert.equal(consentFailureMessage(400, { error: "invalid_request" }), CONSENT_LINK_EXPIRED);
  assert.equal(consentFailureDisablesApprove(400, { error: "totally_unknown" }), true);
  assert.equal(consentFailureDisablesApprove(400, { error: "request_expired" }), true);
  assert.notEqual(consentFailureMessage(400, { error: "totally_unknown" }), "totally_unknown");
  assert.equal(consentFailureMessage(400, { error: "totally_unknown" }).includes("_"), false);
  const screen = readFileSync(new URL("../app/oauth/consent/consent-screen.tsx", import.meta.url), "utf8");
  assert.match(screen, /consentFailureMessage\(status, body\)/);
  assert.equal(/typeof body\.error === "string" \? body\.error/.test(screen), false);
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

test("Apple session adoption does not call /auth/v1/logout", async () => {
  const requests = [];
  const server = createServer((req, res) => {
    res.writeHead(200, { "content-type": "application/json" });
    res.end("{}");
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } = server.address();
  const store = new Map();
  const memoryStorage = {
    getItem(key) { return store.has(key) ? store.get(key) : null; },
    setItem(key, value) { store.set(key, String(value)); },
    removeItem(key) { store.delete(key); },
    clear() { store.clear(); },
    key(index) { return [...store.keys()][index] ?? null; },
    get length() { return store.size; },
  };
  const previousStorage = globalThis.localStorage;
  const previousFetch = globalThis.fetch;
  globalThis.localStorage = memoryStorage;
  const refresh = "refresh-keep";
  const storageKey = "sb-geczbtsjfbvfukdzdemr-auth-token";
  localStorage.setItem(storageKey, JSON.stringify({
    access_token: "access-token-value",
    refresh_token: refresh,
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    expires_in: 3600,
    token_type: "bearer",
    user: { id: "user-1", aud: "authenticated", role: "authenticated", email: "a@example.com" },
  }));
  localStorage.setItem(storageKey + "-code-verifier", "verifier-value");
  localStorage.setItem("sb_dash_session", JSON.stringify({
    access_token: "access-token-value",
    refresh_token: refresh,
    email: "a@example.com",
  }));
  globalThis.fetch = async (input, init) => {
    const raw = typeof input === "string" ? input : input.url;
    const url = new URL(raw);
    const method = ((init && init.method) || (typeof input !== "string" && input.method) || "GET").toUpperCase();
    requests.push(method + " " + url.pathname + url.search);
    url.protocol = "http:";
    url.host = "127.0.0.1:" + port;
    return previousFetch(url, init);
  };
  try {
    const { createClient } = await import("../public/vendor/supabase-js-2.49.4.mjs");
    const client = createClient("https://geczbtsjfbvfukdzdemr.supabase.co", "public-anon-key", {
      auth: {
        persistSession: true,
        autoRefreshToken: false,
        detectSessionInUrl: false,
        flowType: "pkce",
        storage: memoryStorage,
      },
    });
    await client.auth.getSession();
    requests.length = 0;
    const drop = inlineFunction(dashboardSource(), "dropSupabaseCopy");
    await drop(client);
    assert.deepEqual(requests.filter((line) => line.includes("/logout")), []);
    assert.equal(localStorage.getItem(storageKey), null);
    assert.equal(localStorage.getItem(storageKey + "-code-verifier"), null);
    assert.equal(JSON.parse(localStorage.getItem("sb_dash_session")).refresh_token, refresh);
    const page = dashboardSource();
    const adopt = page.slice(page.indexOf("async function adoptAppleSession"), page.indexOf("function consentNext"));
    assert.match(adopt, /dropSupabaseCopy\(supabase\)/);
    assert.equal(adopt.includes("signOut"), false);
  } finally {
    globalThis.fetch = previousFetch;
    if (previousStorage === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = previousStorage;
    server.close();
  }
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

test("switch account clears only the three local auth keys and does not call logout", async () => {
  const requests = [];
  const store = new Map();
  const memoryStorage = {
    getItem(key) { return store.has(key) ? store.get(key) : null; },
    setItem(key, value) { store.set(key, String(value)); },
    removeItem(key) { store.delete(key); },
    clear() { store.clear(); },
    key(index) { return [...store.keys()][index] ?? null; },
    get length() { return store.size; },
  };
  const previousFetch = globalThis.fetch;
  globalThis.fetch = async (input, init) => {
    const raw = typeof input === "string" ? input : input.url;
    const method = ((init && init.method) || (typeof input !== "string" && input.method) || "GET").toUpperCase();
    requests.push(method + " " + raw);
    throw new Error("clearLocalAuthSessions must not make network requests");
  };
  const tokenKey = "sb-geczbtsjfbvfukdzdemr-auth-token";
  memoryStorage.setItem("sb_dash_session", JSON.stringify({
    access_token: "access-token-value",
    refresh_token: "refresh-keep",
    email: "a@example.com",
  }));
  memoryStorage.setItem(tokenKey, JSON.stringify({ access_token: "access-token-value" }));
  memoryStorage.setItem(tokenKey + "-code-verifier", "verifier-value");
  memoryStorage.setItem("unrelated-key", "keep-me");
  try {
    clearLocalAuthSessions(memoryStorage);
    assert.equal(memoryStorage.getItem("sb_dash_session"), null);
    assert.equal(memoryStorage.getItem(tokenKey), null);
    assert.equal(memoryStorage.getItem(tokenKey + "-code-verifier"), null);
    assert.equal(memoryStorage.getItem("unrelated-key"), "keep-me");
    assert.deepEqual(requests, []);
    assert.deepEqual(requests.filter((line) => line.includes("/logout")), []);
    const lib = readFileSync(new URL("../lib/oauth-consent.mjs", import.meta.url), "utf8");
    const helper = lib.slice(lib.indexOf("export function clearLocalAuthSessions"));
    const helperBody = helper.slice(0, helper.indexOf("\nexport "));
    assert.equal(helperBody.includes("signOut"), false);
    assert.equal(helperBody.includes("fetch("), false);
  } finally {
    globalThis.fetch = previousFetch;
  }
});

test("switch account URL preserves request_id including orq_ ids", () => {
  const next = "/oauth/consent?request_id=orq_abcdefgh";
  assert.equal(
    buildSwitchAccountUrl(next),
    "/dashboard?next=" + encodeURIComponent(next),
  );
  const parsed = new URL(buildSwitchAccountUrl(next), origin);
  assert.equal(parsed.pathname, "/dashboard");
  assert.equal(parsed.searchParams.get("next"), next);
  assert.equal(new URL(parsed.searchParams.get("next"), origin).searchParams.get("request_id"), "orq_abcdefgh");
});

test("switch account URL strips oauth_refreshed from next", () => {
  const url = buildSwitchAccountUrl("/oauth/consent?request_id=orq_abcdefgh&oauth_refreshed=1");
  const next = new URL(url, origin).searchParams.get("next");
  assert.equal(next, "/oauth/consent?request_id=orq_abcdefgh");
  assert.equal(next.includes("oauth_refreshed"), false);
});

test("unsafe switch account paths fall back to /dashboard", () => {
  for (const bad of [
    "https://evil.example/oauth/consent?request_id=orq_abcdefgh",
    "//evil.example/oauth/consent",
    "/dashboard?next=/oauth/consent",
    "/oauth/consent/../dashboard",
    "javascript:alert(1)",
    "",
  ]) {
    assert.equal(buildSwitchAccountUrl(bad), "/dashboard", bad);
  }
});

test("consent screen switch account never mentions signOut", () => {
  const screen = readFileSync(new URL("../app/oauth/consent/consent-screen.tsx", import.meta.url), "utf8");
  assert.equal(screen.includes("signOut"), false);
  assert.match(screen, /Wrong account\? Switch account/);
  assert.match(screen, /clearLocalAuthSessions/);
  assert.match(screen, /buildSwitchAccountUrl/);
  assert.match(screen, /window\.location\.replace/);
  assert.match(screen, /pageshow/);
  assert.match(screen, /event\.persisted/);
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
