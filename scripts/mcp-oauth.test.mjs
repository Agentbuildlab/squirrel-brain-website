import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import test from "node:test";
import { gzipSync } from "node:zlib";
import { readFileSync } from "node:fs";
import {
  EXACT_OAUTH_PATHS,
  MCP_FUNCTION_BASE,
  OAUTH_PROXY_HEADER,
  applyOauthProxyHeaders,
  consentUpstreamHeaders,
  fetchUpstream,
  filterClientResponseHeaders,
  forwardProxyResponse,
  isGatewayTimeout,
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
  consentPostMayReturn,
  consentUpstreamAction,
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
    "transfer-encoding": "chunked",
    "keep-alive": "timeout=5",
    upgrade: "websocket",
    te: "trailers",
    authorization: "Bearer token-a",
    host: "localhost:3456",
  });
  const secret = "t".repeat(32);
  const offVercel = applyOauthProxyHeaders(incoming, secret, "203.0.113.50", false);
  assert.equal(offVercel.get(OAUTH_PROXY_HEADER), secret);
  assert.equal(offVercel.get("x-forwarded-for"), null);
  const out = applyOauthProxyHeaders(incoming, secret, "203.0.113.50", true);
  assert.equal(out.get(OAUTH_PROXY_HEADER), secret);
  assert.equal(out.get("x-forwarded-for"), "203.0.113.50");
  assert.equal(out.get("authorization"), "Bearer token-a");
  assert.equal(out.get("host"), null);
  assert.equal(out.get("transfer-encoding"), null);
  assert.equal(out.get("keep-alive"), null);
  assert.equal(out.get("upgrade"), null);
  assert.equal(out.get("te"), null);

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
    "content-encoding": "gzip",
    "content-length": "12",
    "transfer-encoding": "chunked",
    connection: "close",
    "keep-alive": "timeout=5",
    "proxy-connection": "keep-alive",
    upgrade: "websocket",
    te: "trailers",
    trailer: "Expires",
    "set-cookie": "__cf_bm=abc; HttpOnly",
    "access-control-allow-origin": "*",
    "x-middleware-rewrite": "https://fn.example/mcp-server",
    "x-sb-oauth-proxy": secret,
  }));
  assert.equal(echoed.get("content-type"), "application/json");
  assert.equal(echoed.get("content-encoding"), null);
  assert.equal(echoed.get("content-length"), null);
  assert.equal(echoed.get("transfer-encoding"), null);
  assert.equal(echoed.get("connection"), null);
  assert.equal(echoed.get("keep-alive"), null);
  assert.equal(echoed.get("proxy-connection"), null);
  assert.equal(echoed.get("upgrade"), null);
  assert.equal(echoed.get("te"), null);
  assert.equal(echoed.get("trailer"), null);
  assert.equal(echoed.get("set-cookie"), null);
  assert.equal(echoed.get("access-control-allow-origin"), "*");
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
  assert.match(route, /consentPostMayReturn\(parsed, displayedHost\)/);
  assert.match(route, /if \(body\.approve === true\) return forwardConsent\(upstream, host\)/);
  assert.match(route, /return forward\(upstream\)/);
  const post = route.slice(route.indexOf("export async function POST"));
  const gate = post.indexOf("if (body.approve === true)");
  const lookup = post.indexOf("confirmedRedirectHost(req");
  assert.ok(gate >= 0 && lookup > gate);
  const denied = { redirect_to: "https://chat.example/cb?error=access_denied&state=s" };
  assert.equal(consentUpstreamAction(false, { ok: false, host: "" }, denied), "forward");
  assert.equal(consentUpstreamAction(false, { ok: true, host: "" }, denied), "forward");
  assert.equal(consentUpstreamAction(true, { ok: false, host: "" }, denied), "reject");
  assert.equal(consentUpstreamAction(true, { ok: true, host: "" }, denied), "reject");
  assert.equal(consentUpstreamAction(true, { ok: true, host: "chat.example" }, { redirect_to: "https://chat.example/cb?code=1" }), "forward");
  assert.equal(consentUpstreamAction(true, { ok: true, host: "chat.example" }, { redirect_to: "https://evil.example/cb?code=1" }), "reject");
  assert.equal(consentPostMayReturn({ error: "invalid_request" }, ""), true);
  assert.equal(consentPostMayReturn({ redirect_to: "https://chat.example/cb?code=1" }, "chat.example"), true);
  assert.equal(consentPostMayReturn({ redirect_to: "https://evil.example/cb?code=1" }, "chat.example"), false);
  assert.equal(consentPostMayReturn({ redirect_to: "https://chat.example/cb" }, ""), false);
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
  assert.match(screen, /allowed = approve \? redirectToMatchesDisplayedHost\(redirectTo, phase\.redirectHost\) : true/);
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

function listen(server) {
  server.listen(0, "127.0.0.1");
  return once(server, "listening").then(() => {
    const address = server.address();
    return `http://127.0.0.1:${address.port}`;
  });
}

test("a 302 Location reaches the client unchanged", async () => {
  const location = "https://chat.example/cb?code=1";
  const server = createServer((req, res) => {
    res.writeHead(302, {
      location,
      "access-control-allow-origin": "*",
      "content-encoding": "gzip",
      "content-length": "5",
    });
    res.end();
  });
  const url = await listen(server);
  try {
    const upstream = await fetch(url, { redirect: "manual" });
    const forwarded = forwardProxyResponse(upstream);
    assert.equal(forwarded.status, 302);
    assert.equal(forwarded.headers.get("location"), location);
    assert.equal(forwarded.headers.get("access-control-allow-origin"), "*");
    assert.equal(forwarded.headers.get("content-encoding"), null);
    assert.equal(forwarded.headers.get("content-length"), null);
    const proxySource = readFileSync(new URL("../proxy.ts", import.meta.url), "utf8");
    assert.match(proxySource, /redirect:\s*"manual"/);
    assert.equal(proxySource.includes("NextResponse.rewrite"), false);
    const verify = readFileSync(new URL("../scripts/verify-g2.sh", import.meta.url), "utf8");
    assert.match(verify, /this script cannot print the IP the function stored/);
    const proof = readFileSync(new URL("../docs/verify-g2-preview.md", import.meta.url), "utf8");
    assert.match(proof, /MCP_OAUTH_PROXY_SECRET/);
    assert.match(proof, /at least 32 characters/);
    assert.match(proof, /x-real-ip: 203\.0\.113\.99/);
    assert.match(proof, /ip-proof-b/);
    assert.match(proof, /must equal label A/);
    assert.match(proof, /must differ from label A/);
    assert.match(verify, /MCP SSE streamed through the fetch proxy/);
    assert.match(verify, /EXPECT_DEPLOYED=1 requires content-type text\/event-stream/);
    assert.match(verify, /redirect Location reached the client unchanged/);
    assert.match(verify, /G2_AUTHORIZE_QUERY/);
    assert.match(verify, /3xx Location check did not pass on status/);
  } finally {
    server.close();
  }
});

test("a gzip upstream is decoded and the decoded length is not advertised", async () => {
  const plain = '{"ok":true,"stream":1}';
  const packed = gzipSync(Buffer.from(plain));
  const server = createServer((req, res) => {
    res.writeHead(200, {
      "content-type": "application/json",
      "content-encoding": "gzip",
      "content-length": String(packed.length),
      "access-control-allow-origin": "*",
      "x-middleware-rewrite": "https://fn.example/mcp-server",
    });
    res.end(packed);
  });
  const url = await listen(server);
  try {
    const upstream = await fetch(url);
    const forwarded = forwardProxyResponse(upstream);
    const body = await new Response(forwarded.body).text();
    assert.equal(body, plain);
    assert.equal(body.length === packed.length, false);
    assert.equal(forwarded.headers.get("content-type"), "application/json");
    assert.equal(forwarded.headers.get("content-encoding"), null);
    assert.equal(forwarded.headers.get("content-length"), null);
    assert.equal(forwarded.headers.get("transfer-encoding"), null);
    assert.equal(forwarded.headers.get("access-control-allow-origin"), "*");
    assert.equal(forwarded.headers.get("x-middleware-rewrite"), null);
  } finally {
    server.close();
  }
});

test("an SSE upstream streams the first event before the server finishes", async () => {
  let releaseSecond = () => {};
  const second = new Promise((resolve) => {
    releaseSecond = resolve;
  });
  const server = createServer((req, res) => {
    res.writeHead(200, {
      "content-type": "text/event-stream",
      "access-control-allow-origin": "*",
      "cache-control": "no-cache",
    });
    res.write("data: one\n\n");
    second.then(() => {
      res.end("data: two\n\n");
    });
  });
  const url = await listen(server);
  try {
    const upstream = await fetch(url, { headers: { accept: "text/event-stream" } });
    const forwarded = forwardProxyResponse(upstream);
    assert.equal(forwarded.headers.get("content-type"), "text/event-stream");
    const reader = forwarded.body.getReader();
    const first = await Promise.race([
      reader.read(),
      new Promise((_, reject) => setTimeout(() => reject(new Error("first SSE event was buffered")), 1000)),
    ]);
    assert.equal(first.done, false);
    assert.match(Buffer.from(first.value).toString(), /data: one/);
    releaseSecond();
    let rest = "";
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      rest += Buffer.from(chunk.value).toString();
    }
    assert.match(rest, /data: two/);
  } finally {
    releaseSecond();
    server.close();
  }
});

test("upstream headers time out with a clean 504 and an SSE body stays open", async () => {
  const hung = createServer(() => {});
  const hungUrl = await listen(hung);
  try {
    await assert.rejects(() => fetchUpstream(hungUrl, { method: "GET" }, 80), (error) => {
      assert.equal(isGatewayTimeout(error), true);
      assert.equal(error.message, "gateway_timeout");
      assert.equal(String(error.message).includes(hungUrl), false);
      return true;
    });
  } finally {
    hung.close();
  }

  let releaseSecond = () => {};
  const second = new Promise((resolve) => {
    releaseSecond = resolve;
  });
  const server = createServer((req, res) => {
    res.writeHead(200, { "content-type": "text/event-stream" });
    res.write("data: one\n\n");
    second.then(() => res.end("data: two\n\n"));
  });
  const url = await listen(server);
  try {
    const response = await fetchUpstream(url, { headers: { accept: "text/event-stream" } }, 80);
    await new Promise((resolve) => setTimeout(resolve, 120));
    const reader = response.body.getReader();
    const first = await reader.read();
    assert.equal(first.done, false);
    assert.match(Buffer.from(first.value).toString(), /data: one/);
    releaseSecond();
    await reader.cancel();
  } finally {
    releaseSecond();
    server.close();
  }

  const proxySource = readFileSync(new URL("../proxy.ts", import.meta.url), "utf8");
  assert.match(proxySource, /status: 504/);
  assert.match(proxySource, /error: "gateway_timeout"/);
  assert.equal(proxySource.includes("geczbtsjfbvfukdzdemr"), false);
});

test("an aborted caller closes the upstream and is not a gateway timeout", async () => {
  let closed = false;
  let arrived = () => {};
  const arrivedPromise = new Promise((resolve) => {
    arrived = resolve;
  });
  const hung = createServer((req) => {
    req.on("close", () => {
      closed = true;
    });
    arrived();
  });
  const hungUrl = await listen(hung);
  const caller = new AbortController();
  try {
    const pending = fetchUpstream(hungUrl, { method: "GET", signal: caller.signal }, 5000);
    await arrivedPromise;
    caller.abort();
    await assert.rejects(pending, (error) => {
      assert.equal(isGatewayTimeout(error), false);
      assert.equal(error.name, "AbortError");
      return true;
    });
    await new Promise((resolve) => setTimeout(resolve, 100));
    assert.equal(closed, true);
  } finally {
    hung.close();
  }

  let streamClosed = false;
  const server = createServer((req, res) => {
    req.on("close", () => {
      streamClosed = true;
    });
    res.writeHead(200, { "content-type": "text/event-stream" });
    res.write("data: one\n\n");
  });
  const url = await listen(server);
  const streamCaller = new AbortController();
  try {
    const response = await fetchUpstream(url, { signal: streamCaller.signal }, 5000);
    const reader = response.body.getReader();
    const first = await reader.read();
    assert.match(Buffer.from(first.value).toString(), /data: one/);
    streamCaller.abort();
    await new Promise((resolve) => setTimeout(resolve, 50));
    assert.equal(streamClosed, true);
    await reader.cancel().catch(() => {});
  } finally {
    server.close();
  }

  const proxySource = readFileSync(new URL("../proxy.ts", import.meta.url), "utf8");
  assert.match(proxySource, /signal: request\.signal/);
  const route = readFileSync(new URL("../app/api/oauth/consent/route.ts", import.meta.url), "utf8");
  assert.equal(route.split("fetchUpstream(").length - 1, 3);
  assert.equal((route.match(/redirect: "manual"/g) ?? []).length, 3);
});
