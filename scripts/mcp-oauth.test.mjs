import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import {
  EXACT_OAUTH_PATHS,
  MCP_FUNCTION_BASE,
  OAUTH_PROXY_HEADER,
  applyOauthProxyHeaders,
  consentUpstreamHeaders,
  filterClientResponseHeaders,
  consentSecurityHeaders,
  headerRuleMatches,
  legacyAfterFilesRewrites,
  legacyRedirects,
  mcpHeaderRules,
  shouldProxyMcp,
  upstreamForPath,
} from "../lib/mcp-oauth.mjs";
import {
  consentDetailsFromJson,
  dashboardSignInUrl,
  isConsentRequestId,
  isLoginRequired,
  isOAuthConsentPath,
  isSafeOAuthRedirect,
  isValidRedirectHost,
  readDashboardSession,
  redirectToMatchesDisplayedHost,
  safeConsentNext,
  sessionAuthorization,
} from "../lib/oauth-consent.mjs";

test("proxies only the exact OAuth paths plus conditional /mcp", () => {
  assert.deepEqual(EXACT_OAUTH_PATHS, [
    "/.well-known/oauth-protected-resource",
    "/.well-known/oauth-protected-resource/mcp",
    "/.well-known/oauth-authorization-server",
    "/authorize",
    "/token",
    "/register",
    "/revoke",
  ]);
  assert.equal(EXACT_OAUTH_PATHS.includes("/.well-known/apple-app-site-association"), false);
  for (const path of EXACT_OAUTH_PATHS) {
    assert.equal(upstreamForPath(path), `${MCP_FUNCTION_BASE}${path}`);
  }
  assert.equal(upstreamForPath("/mcp"), MCP_FUNCTION_BASE);
  assert.equal(upstreamForPath("/.well-known/apple-app-site-association"), null);
  assert.equal(upstreamForPath("/oauth/consent"), null);
  const proxySource = readFileSync(new URL("../proxy.ts", import.meta.url), "utf8");
  for (const path of [...EXACT_OAUTH_PATHS, "/mcp"]) {
    assert.equal(proxySource.includes(`"${path}"`), true, path);
  }
  assert.equal(proxySource.includes("apple-app-site-association"), false);
  assert.equal(proxySource.includes("/.well-known/:path*"), false);
});

test("a browser GET /mcp matches no proxy rule", () => {
  const headers = new Headers({
    accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  });
  assert.equal(shouldProxyMcp((name) => headers.get(name)), false);
});

test("MCP client headers match exactly one rule each", () => {
  const rules = mcpHeaderRules();
  const cases = [
    { key: "content-type", value: "application/json" },
    { key: "content-type", value: "application/json; charset=utf-8" },
    { key: "content-type", value: "application/json;charset=utf-8" },
    { key: "accept", value: "text/event-stream" },
    { key: "accept", value: "application/json, text/event-stream" },
    { key: "mcp-protocol-version", value: "2025-06-18" },
    { key: "access-control-request-method", value: "POST" },
  ];
  for (const sample of cases) {
    const hits = rules.filter((rule) => rule.key === sample.key && headerRuleMatches(rule, sample.value));
    assert.equal(hits.length, 1, sample.value);
    const headers = new Headers({ [sample.key]: sample.value });
    assert.equal(shouldProxyMcp((name) => headers.get(name)), true, sample.value);
  }
  const jsonPatch = rules.find((rule) => rule.key === "content-type");
  assert.equal(headerRuleMatches(jsonPatch, "application/json-patch+json"), false);
  assert.equal(headerRuleMatches(jsonPatch, "text/html"), false);
});

test("proxy headers follow MCP_OAUTH_PROXY_SECRET and drop a caller marker", () => {
  const incoming = new Headers({
    "x-forwarded-for": "1.1.1.1, 9.9.9.9",
    "x-sb-oauth-proxy": "evil.example",
    "x-real-ip": "203.0.113.9",
    "x-vercel-forwarded-for": "198.51.100.20, 10.0.0.1",
    authorization: "Bearer token-a",
    host: "localhost:3456",
  });
  const secret = "t".repeat(32);
  const out = applyOauthProxyHeaders(incoming, secret, "203.0.113.50");
  assert.equal(out.get(OAUTH_PROXY_HEADER), secret);
  assert.equal(out.get("x-forwarded-for"), "203.0.113.50");
  assert.equal(out.get("authorization"), "Bearer token-a");
  assert.equal(out.get("host"), null);

  const onVercel = applyOauthProxyHeaders(incoming, secret, "", true);
  assert.equal(onVercel.get("x-forwarded-for"), "198.51.100.20");
  assert.equal(onVercel.get("cookie"), null);

  const forgedOffVercel = applyOauthProxyHeaders(
    new Headers({
      cookie: "session=1",
      "x-middleware-rewrite": "https://evil.example",
      "x-real-ip": "203.0.113.99",
      "x-forwarded-for": "1.1.1.1",
      "x-sb-oauth-proxy": "caller",
    }),
    secret,
    "",
    false,
  );
  assert.equal(forgedOffVercel.get(OAUTH_PROXY_HEADER), secret);
  assert.equal(forgedOffVercel.get("x-forwarded-for"), null);
  assert.equal(forgedOffVercel.get("cookie"), null);
  assert.equal(forgedOffVercel.get("x-middleware-rewrite"), null);

  const echoed = filterClientResponseHeaders(new Headers({
    "content-type": "application/json",
    "x-middleware-rewrite": "https://fn.example/mcp-server",
    "x-sb-oauth-proxy": secret,
  }));
  assert.equal(echoed.get("content-type"), "application/json");
  assert.equal(echoed.get("x-middleware-rewrite"), null);
  assert.equal(echoed.get("x-sb-oauth-proxy"), null);

  const unset = applyOauthProxyHeaders(incoming, undefined, "203.0.113.50");
  assert.equal(unset.get(OAUTH_PROXY_HEADER), null);
  assert.equal(unset.get("x-forwarded-for"), null);
  for (const blank of ["", "   ", "t".repeat(31)]) {
    const cleared = applyOauthProxyHeaders(incoming, blank, "203.0.113.50");
    assert.equal(cleared.get(OAUTH_PROXY_HEADER), null, JSON.stringify(blank));
    assert.equal(cleared.get("x-forwarded-for"), null, JSON.stringify(blank));
  }
});

test("consent upstream ignores a caller XFF and marker", () => {
  const secret = "c".repeat(32);
  const headers = consentUpstreamHeaders(
    (name) => ({
      "x-real-ip": "203.0.113.9",
      "x-forwarded-for": "1.1.1.1",
      "x-sb-oauth-proxy": "caller",
    })[name] ?? null,
    secret,
    "",
    { authorization: "Bearer supabase-access-token" },
    true,
  );
  assert.equal(headers.get("x-sb-oauth-proxy"), secret);
  assert.equal(headers.get("x-forwarded-for"), "203.0.113.9");
  assert.equal(headers.get("authorization"), "Bearer supabase-access-token");
  const quiet = consentUpstreamHeaders(() => "1.1.1.1", "short", "", { authorization: "Bearer supabase-access-token" });
  assert.equal(quiet.get("x-sb-oauth-proxy"), null);
  assert.equal(quiet.get("x-forwarded-for"), null);
  assert.equal(quiet.get("authorization"), "Bearer supabase-access-token");
});

test("keeps the existing redirects and static rewrites", () => {
  assert.deepEqual(legacyRedirects(), [
    { source: "/legal/privacy-policy.html", destination: "/legal/privacy-policy", permanent: true },
    { source: "/legal/terms-of-use.html", destination: "/legal/terms-of-use", permanent: true },
    { source: "/for-ai", destination: "/knowledge", permanent: true },
    { source: "/for-bots", destination: "/knowledge", permanent: true },
    { source: "/knowledge-catalog", destination: "/knowledge", permanent: true },
  ]);
  assert.deepEqual(legacyAfterFilesRewrites(), [
    { source: "/signup", destination: "/signup.html" },
    { source: "/dashboard", destination: "/dashboard.html" },
  ]);
});

test("consent route is the only frame-ancestors target", () => {
  assert.deepEqual(consentSecurityHeaders(), [
    { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
    { key: "X-Frame-Options", value: "DENY" },
  ]);
  const screen = readFileSync(new URL("../app/oauth/consent/consent-screen.tsx", import.meta.url), "utf8");
  const headings = screen.match(/<h1[\s\S]*?<\/h1>/g) ?? [];
  const hostHeading = headings.find((heading) => heading.includes("redirectHost"));
  assert.ok(hostHeading);
  assert.equal(headings.some((heading) => heading.includes("clientName")), false);
  assert.match(screen, /Self-declared name/);
  assert.match(screen, /\/api\/oauth\/consent\?request_id=/);
  assert.match(screen, /sessionAuthorization\(session\.access_token\)/);
  const route = readFileSync(new URL("../app/api/oauth/consent/route.ts", import.meta.url), "utf8");
  assert.match(route, /authorization: auth/);
  assert.match(route, /sessionAuthorization\(match\[1\]\)/);
  assert.equal(sessionAuthorization("supabase-access-token"), "Bearer supabase-access-token");
  assert.equal(sessionAuthorization(""), null);
  assert.equal(sessionAuthorization("has space"), null);
  assert.equal(isValidRedirectHost("chat.example"), true);
  assert.equal(isValidRedirectHost(""), false);
  assert.equal(isValidRedirectHost("bad host"), false);
  assert.equal(redirectToMatchesDisplayedHost("https://chat.example/cb?code=1", "chat.example"), true);
  assert.equal(redirectToMatchesDisplayedHost("https://evil.example/cb?code=1", "chat.example"), false);
  assert.equal(redirectToMatchesDisplayedHost("https://chat.example/cb", null), false);
  assert.match(screen, /disabled=\{busy \|\| Boolean\(detailNote\) \|\| !isValidRedirectHost\(redirectHost\)\}/);
  assert.match(screen, /redirectToMatchesDisplayedHost\(redirectTo, phase\.redirectHost\)/);
});

test("consent return path rejects open redirects", () => {
  const origin = "https://squirrelbrainapp.com";
  assert.equal(
    safeConsentNext("/oauth/consent?request_id=orq_abc", origin),
    "/oauth/consent?request_id=orq_abc",
  );
  assert.equal(safeConsentNext("https://evil.example/oauth/consent", origin), null);
  assert.equal(safeConsentNext("//evil.example/oauth/consent", origin), null);
  assert.equal(safeConsentNext("/oauth/consent/../dashboard", origin), null);
  assert.equal(safeConsentNext("/dashboard?next=/oauth/consent", origin), null);
  assert.equal(
    dashboardSignInUrl("/oauth/consent?request_id=orq_abc"),
    "/dashboard?next=" + encodeURIComponent("/oauth/consent?request_id=orq_abc"),
  );
  assert.equal(isOAuthConsentPath("/oauth/consent"), true);
  assert.equal(isOAuthConsentPath("/mcp"), false);
});

test("request details and redirect_to parsing", () => {
  assert.equal(isConsentRequestId("orq_abc"), false);
  assert.equal(isConsentRequestId("orq_abcdefgh"), true);
  assert.deepEqual(
    consentDetailsFromJson({
      client_name: "Chat",
      redirect_uri: "https://chat.example/oauth/callback",
    }),
    {
      clientName: "Chat",
      redirectHost: "chat.example",
      redirectUri: "https://chat.example/oauth/callback",
    },
  );
  assert.equal(consentDetailsFromJson({ client_name: "Chat" }), null);
  assert.equal(consentDetailsFromJson({ error: "invalid_request" }), null);
  assert.equal(isSafeOAuthRedirect("https://chat.example/cb?code=occ_x&state=s1"), true);
  assert.equal(isSafeOAuthRedirect("http://127.0.0.1:17321/callback?code=1"), true);
  assert.equal(isSafeOAuthRedirect("http://evil.example/callback"), false);
  assert.equal(isSafeOAuthRedirect("javascript:alert(1)"), false);
  assert.equal(isLoginRequired({ error: "login_required" }), true);
  assert.equal(isLoginRequired({ jsonrpc: "2.0", error: { code: -32600, message: "Missing X-API-Key header" } }), false);
});

test("dashboard session reader ignores a missing token", () => {
  const storage = {
    getItem(key) {
      assert.equal(key, "sb_dash_session");
      return JSON.stringify({ access_token: "token-a", refresh_token: "r", email: "a@example.com" });
    },
  };
  assert.deepEqual(readDashboardSession(storage), {
    access_token: "token-a",
    refresh_token: "r",
    email: "a@example.com",
  });
  assert.equal(readDashboardSession({ getItem: () => "not-json" }), null);
  assert.equal(readDashboardSession({ getItem: () => JSON.stringify({ email: "a@example.com" }) }), null);
});
