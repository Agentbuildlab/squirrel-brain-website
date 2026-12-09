// Public OAuth/MCP proxy. Destinations are the fixed Supabase function only.
// Do not add a wildcard here: `/.well-known/*` would swallow
// apple-app-site-association and break universal links.
//
// squirrel-brain#2317 trusts the first x-forwarded-for hop only when
// x-sb-oauth-proxy equals MCP_OAUTH_PROXY_SECRET. That value is an env secret.
// It is never stored in this repo. When the env var is unset, send neither header.

export const MCP_FUNCTION_BASE =
  "https://geczbtsjfbvfukdzdemr.supabase.co/functions/v1/mcp-server";

export const OAUTH_PROXY_HEADER = "x-sb-oauth-proxy";
export const OAUTH_PROXY_SECRET_MIN = 32;

// Empty, whitespace, and values shorter than 32 characters are unset.
export function oauthProxySecret(raw) {
  if (typeof raw !== "string") return "";
  const value = raw.trim();
  return value.length >= OAUTH_PROXY_SECRET_MIN ? value : "";
}

// Header values are matched the way Next anchored them: ^value$ and no i flag.
const MCP_HEADER_RULES = [
  { key: "content-type", value: "application/json(?:\\s*;.*)?" },
  { key: "accept", value: ".*text/event-stream.*" },
  { key: "mcp-protocol-version" },
  // CORS preflight. Browsers send this only on the OPTIONS probe.
  { key: "access-control-request-method" },
];

export const EXACT_OAUTH_PATHS = [
  "/.well-known/oauth-protected-resource",
  "/.well-known/oauth-protected-resource/mcp",
  "/.well-known/oauth-authorization-server",
  "/authorize",
  "/token",
  "/register",
  "/revoke",
];

export function mcpHeaderRules() {
  return MCP_HEADER_RULES.map((rule) => ({ ...rule }));
}

export function upstreamForPath(pathname) {
  if (pathname === "/mcp") return MCP_FUNCTION_BASE;
  if (EXACT_OAUTH_PATHS.includes(pathname)) return `${MCP_FUNCTION_BASE}${pathname}`;
  return null;
}

export function headerRuleMatches(rule, headerValue) {
  if (headerValue == null || headerValue === "") return false;
  if (!rule.value) return true;
  return new RegExp(`^${rule.value}$`).test(headerValue);
}

export function shouldProxyMcp(getHeader) {
  return MCP_HEADER_RULES.some((rule) => headerRuleMatches(rule, getHeader(rule.key)));
}

// Same single-IP check as squirrel-brain oauthClientIp's oneIp.
export function oneClientIp(value) {
  if (!value || value.length > 64 || /[\s/]/.test(value)) return false;
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(value)) {
    return value.split(".").every((part) => Number(part) <= 255);
  }
  return value.includes(":") && /^[0-9a-f:]+$/i.test(value);
}

function firstHop(value) {
  if (!value) return "";
  return value.split(",")[0].trim();
}

// On Vercel only. request.ip is read only after the VERCEL=1 gate: off Vercel
// that value is not a platform address. Then x-vercel-forwarded-for, then
// x-real-ip. Vercel calculates both and overwrites incoming client values
// (https://vercel.com/docs/headers/request-headers). Off Vercel a caller can
// forge x-real-ip, so no client IP is forwarded.
export function trustedClientIp(getHeader, requestIp, onVercel) {
  if (!onVercel) return "";
  const platform = typeof requestIp === "string" ? requestIp.trim() : "";
  if (oneClientIp(platform)) return platform;
  const vercelForwarded = firstHop(getHeader("x-vercel-forwarded-for"));
  if (oneClientIp(vercelForwarded)) return vercelForwarded;
  const real = (getHeader("x-real-ip") ?? "").trim();
  if (oneClientIp(real)) return real;
  return "";
}

const UPSTREAM_REQUEST_HOP_HEADERS = ["transfer-encoding", "keep-alive", "upgrade", "te"];

export const UPSTREAM_HEADERS_TIMEOUT_MS = 25_000;

export function applyOauthProxyHeaders(incoming, secret, requestIp, onVercel) {
  const headers = new Headers(incoming);
  headers.delete("host");
  headers.delete("connection");
  headers.delete("content-length");
  headers.delete("cookie");
  for (const name of UPSTREAM_REQUEST_HOP_HEADERS) headers.delete(name);
  for (const key of [...headers.keys()]) {
    if (key.toLowerCase().startsWith("x-middleware-")) headers.delete(key);
  }
  // A caller must not choose the marker. Set it only from the env secret.
  headers.delete(OAUTH_PROXY_HEADER);
  const value = oauthProxySecret(secret);
  if (!value) {
    headers.delete("x-forwarded-for");
    return headers;
  }
  headers.set(OAUTH_PROXY_HEADER, value);
  const ip = trustedClientIp((name) => incoming.get(name), requestIp, onVercel);
  if (ip) headers.set("x-forwarded-for", ip);
  else headers.delete("x-forwarded-for");
  return headers;
}

const DECODED_BODY_HEADERS = new Set([
  "connection",
  "keep-alive",
  "proxy-connection",
  "upgrade",
  "te",
  "trailer",
  "transfer-encoding",
  "content-encoding",
  "content-length",
  // The function authenticates with headers and JSON, not cookies. Forwarding
  // Set-Cookie would let the function host, including its edge, set a cookie
  // on squirrelbrainapp.com. Nothing on this site reads that cookie.
  "set-cookie",
]);

export function filterClientResponseHeaders(upstream) {
  const headers = new Headers(upstream);
  for (const key of [...headers.keys()]) {
    const name = key.toLowerCase();
    if (name.startsWith("x-middleware-") || name === OAUTH_PROXY_HEADER || DECODED_BODY_HEADERS.has(name)) {
      headers.delete(key);
    }
  }
  return headers;
}

// fetch() has already decoded the body and, with redirect "manual", has not
// followed a 302. Pass that body stream through and keep the filtered headers.
export function forwardProxyResponse(upstream) {
  return {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: filterClientResponseHeaders(upstream.headers),
    body: upstream.body,
  };
}

export function isGatewayTimeout(error) {
  return Boolean(error) && typeof error === "object" && error.name === "GatewayTimeout";
}

function combineSignals(signals) {
  const active = signals.filter(Boolean);
  if (active.length === 0) return undefined;
  if (active.length === 1) return active[0];
  if (typeof AbortSignal.any === "function") return AbortSignal.any(active);
  const controller = new AbortController();
  const abortFrom = (signal) => {
    if (!controller.signal.aborted) controller.abort(signal.reason);
  };
  for (const signal of active) {
    if (signal.aborted) {
      abortFrom(signal);
      return controller.signal;
    }
    signal.addEventListener("abort", () => abortFrom(signal), { once: true });
  }
  return controller.signal;
}

// The timeout aborts only until response headers arrive. A caller's signal
// stays combined with it, so an abandoned SSE still closes the upstream after
// the timer is cleared. A caller abort is not reported as a gateway timeout.
export async function fetchUpstream(url, init = {}, timeoutMs = UPSTREAM_HEADERS_TIMEOUT_MS) {
  const timeoutController = new AbortController();
  const timer = setTimeout(() => timeoutController.abort(), timeoutMs);
  const caller = init.signal;
  const signal = combineSignals([timeoutController.signal, caller]);
  try {
    const response = await fetch(url, { ...init, signal });
    clearTimeout(timer);
    return response;
  } catch (error) {
    clearTimeout(timer);
    const aborted = error && typeof error === "object" && (error.name === "AbortError" || error.name === "TimeoutError");
    if (aborted && timeoutController.signal.aborted && !caller?.aborted) {
      const timeout = new Error("gateway_timeout");
      timeout.name = "GatewayTimeout";
      throw timeout;
    }
    throw error;
  }
}

// Consent API calls the function directly. Seed only Vercel-set addresses so a
// caller-supplied x-forwarded-for or x-sb-oauth-proxy cannot be copied through.
export function consentUpstreamHeaders(getHeader, secret, requestIp, extras, onVercel) {
  const seed = new Headers();
  if (onVercel) {
    const forwarded = getHeader("x-vercel-forwarded-for");
    const real = getHeader("x-real-ip");
    if (forwarded) seed.set("x-vercel-forwarded-for", forwarded);
    if (real) seed.set("x-real-ip", real);
  }
  const headers = applyOauthProxyHeaders(seed, secret, requestIp, onVercel);
  for (const [key, value] of Object.entries(extras)) headers.set(key, value);
  return headers;
}

export function legacyAfterFilesRewrites() {
  return [
    { source: "/signup", destination: "/signup.html" },
    { source: "/dashboard", destination: "/dashboard.html" },
  ];
}

export function legacyRedirects() {
  return [
    { source: "/legal/privacy-policy.html", destination: "/legal/privacy-policy", permanent: true },
    { source: "/legal/terms-of-use.html", destination: "/legal/terms-of-use", permanent: true },
    { source: "/for-ai", destination: "/knowledge", permanent: true },
    { source: "/for-bots", destination: "/knowledge", permanent: true },
    { source: "/knowledge-catalog", destination: "/knowledge", permanent: true },
  ];
}

export function consentSecurityHeaders() {
  return [
    { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
    { key: "X-Frame-Options", value: "DENY" },
  ];
}
