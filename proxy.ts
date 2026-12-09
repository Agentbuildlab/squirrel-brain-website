import { NextResponse, type NextRequest } from "next/server";
import {
  EXACT_OAUTH_PATHS,
  applyOauthProxyHeaders,
  shouldProxyMcp,
  upstreamForPath,
} from "./lib/mcp-oauth.mjs";

function shouldProxy(request: NextRequest): boolean {
  const path = request.nextUrl.pathname;
  if (path === "/mcp") return shouldProxyMcp((name: string) => request.headers.get(name));
  return EXACT_OAUTH_PATHS.includes(path);
}

export function proxy(request: NextRequest) {
  if (!shouldProxy(request)) return NextResponse.next();
  const upstream = upstreamForPath(request.nextUrl.pathname);
  if (!upstream) return NextResponse.next();
  const dest = new URL(upstream);
  dest.search = request.nextUrl.search;
  const requestIp = (request as NextRequest & { ip?: string }).ip ?? "";
  return NextResponse.rewrite(dest, {
    request: {
      headers: applyOauthProxyHeaders(request.headers, process.env.MCP_OAUTH_PROXY_SECRET, requestIp),
    },
  });
}

// Static on purpose: Next reads this export literally and will not follow an import.
export const config = {
  matcher: [
    "/.well-known/oauth-protected-resource",
    "/.well-known/oauth-protected-resource/mcp",
    "/.well-known/oauth-authorization-server",
    "/authorize",
    "/token",
    "/register",
    "/revoke",
    "/mcp",
  ],
};
