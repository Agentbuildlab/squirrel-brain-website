// Public OAuth/MCP proxy. Destinations are the fixed Supabase function only.
// Do not add a wildcard here: `/.well-known/*` would swallow
// apple-app-site-association and break universal links.

export const MCP_FUNCTION_BASE =
  "https://geczbtsjfbvfukdzdemr.supabase.co/functions/v1/mcp-server";

// Next.js anchors `has.value` with ^ and $ (prepare-destination.js) and does
// not set the i flag, so these patterns must match the whole header value.
const MCP_PROTOCOL_HAS = [
  { type: "header", key: "content-type", value: "application/json(?:\\s*;.*)?" },
  { type: "header", key: "accept", value: ".*text/event-stream.*" },
  { type: "header", key: "mcp-protocol-version" },
  // CORS preflight. Browsers send this only on the OPTIONS probe.
  { type: "header", key: "access-control-request-method" },
];

const EXACT_UPSTREAM_PATHS = [
  "/.well-known/oauth-protected-resource",
  "/.well-known/oauth-protected-resource/mcp",
  "/.well-known/oauth-authorization-server",
  "/authorize",
  "/token",
  "/register",
];

export function mcpBeforeFilesRewrites() {
  const exact = EXACT_UPSTREAM_PATHS.map((path) => ({
    source: path,
    destination: `${MCP_FUNCTION_BASE}${path}`,
  }));
  // JSON-RPC is the function root. A plain browser GET does not match `has`
  // and keeps rendering app/mcp/page.tsx. These rules must stay in beforeFiles
  // so they run ahead of that page.
  const mcp = MCP_PROTOCOL_HAS.map((has) => ({
    source: "/mcp",
    destination: MCP_FUNCTION_BASE,
    has: [has],
  }));
  return [...exact, ...mcp];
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
