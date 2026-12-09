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

// Vercel's request IP, then the platform forwarding headers, then the leftmost
// x-forwarded-for hop Vercel leaves on the request. The result is one IP.
export function trustedClientIp(getHeader, requestIp) {
  const platform = typeof requestIp === "string" ? requestIp.trim() : "";
  if (oneClientIp(platform)) return platform;
  const vercel = firstHop(getHeader("x-vercel-forwarded-for"));
  if (oneClientIp(vercel)) return vercel;
  const real = (getHeader("x-real-ip") ?? "").trim();
  if (oneClientIp(real)) return real;
  const left = firstHop(getHeader("x-forwarded-for"));
  if (oneClientIp(left)) return left;
  return "";
}

export function applyOauthProxyHeaders(incoming, secret, requestIp) {
  const headers = new Headers(incoming);
  headers.delete("host");
  headers.delete("connection");
  headers.delete("content-length");
  // A caller must not choose the marker. Set it only from the env secret.
  headers.delete(OAUTH_PROXY_HEADER);
  const value = typeof secret === "string" ? secret.trim() : "";
  if (!value) {
    headers.delete("x-forwarded-for");
    return headers;
  }
  headers.set(OAUTH_PROXY_HEADER, value);
  const ip = trustedClientIp((name) => incoming.get(name), requestIp);
  if (ip) headers.set("x-forwarded-for", ip);
  else headers.delete("x-forwarded-for");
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
