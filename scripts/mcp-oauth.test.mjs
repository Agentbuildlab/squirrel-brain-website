import assert from "node:assert/strict";
import test from "node:test";
import {
  MCP_FUNCTION_BASE,
  consentSecurityHeaders,
  legacyAfterFilesRewrites,
  legacyRedirects,
  mcpBeforeFilesRewrites,
} from "../lib/mcp-oauth.mjs";
import {
  consentDetailsFromJson,
  dashboardSignInUrl,
  isConsentRequestId,
  isLoginRequired,
  isOAuthConsentPath,
  isSafeOAuthRedirect,
  readDashboardSession,
  safeConsentNext,
} from "../lib/oauth-consent.mjs";

const EXACT = [
  "/.well-known/oauth-protected-resource",
  "/.well-known/oauth-protected-resource/mcp",
  "/.well-known/oauth-authorization-server",
  "/authorize",
  "/token",
  "/register",
];

function nextHeaderMatches(hasItem, headerValue) {
  if (headerValue == null || headerValue === "") return false;
  if (!hasItem.value) return true;
  return new RegExp(`^${hasItem.value}$`).test(headerValue);
}

test("proxies only the exact OAuth paths plus conditional /mcp", () => {
  const rewrites = mcpBeforeFilesRewrites();
  const sources = rewrites.map((rule) => rule.source);
  assert.deepEqual(sources.filter((source) => source !== "/mcp"), EXACT);
  assert.equal(sources.includes("/.well-known/:path*"), false);
  assert.equal(sources.includes("/.well-known/apple-app-site-association"), false);
  for (const rule of rewrites) {
    assert.equal(rule.destination.startsWith(MCP_FUNCTION_BASE), true);
    assert.equal(rule.destination.includes("?"), false);
    if (rule.source === "/mcp") {
      assert.equal(rule.destination, MCP_FUNCTION_BASE);
      assert.equal(rule.has.length, 1);
    } else {
      assert.equal(rule.destination, `${MCP_FUNCTION_BASE}${rule.source}`);
      assert.equal(rule.has, undefined);
    }
  }
  const mcpRules = rewrites.filter((rule) => rule.source === "/mcp");
  assert.equal(mcpRules.length, 4);
});

test("a browser GET /mcp matches no proxy rule", () => {
  const headers = {
    accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  };
  const mcpRules = mcpBeforeFilesRewrites().filter((rule) => rule.source === "/mcp");
  assert.equal(mcpRules.some((rule) => nextHeaderMatches(rule.has[0], headers[rule.has[0].key])), false);
});

test("MCP client headers match exactly one /mcp rule each", () => {
  const mcpRules = mcpBeforeFilesRewrites().filter((rule) => rule.source === "/mcp");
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
    const hits = mcpRules.filter((rule) => rule.has[0].key === sample.key && nextHeaderMatches(rule.has[0], sample.value));
    assert.equal(hits.length, 1, sample.value);
  }
  const jsonPatch = mcpRules.find((rule) => rule.has[0].key === "content-type");
  assert.equal(nextHeaderMatches(jsonPatch.has[0], "application/json-patch+json"), false);
  assert.equal(nextHeaderMatches(jsonPatch.has[0], "text/html"), false);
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
