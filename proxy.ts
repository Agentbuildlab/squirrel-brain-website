import { NextResponse, type NextRequest } from "next/server";
import {
  EXACT_OAUTH_PATHS,
  applyOauthProxyHeaders,
  fetchUpstream,
  forwardProxyResponse,
  isGatewayTimeout,
  shouldProxyMcp,
  upstreamForPath,
} from "./lib/mcp-oauth.mjs";

function shouldProxy(request: NextRequest): boolean {
  const path = request.nextUrl.pathname;
  if (path === "/mcp") return shouldProxyMcp((name: string) => request.headers.get(name));
  return EXACT_OAUTH_PATHS.includes(path);
}

function onVercel(): boolean {
  return process.env.VERCEL === "1";
}

export async function proxy(request: NextRequest) {
  if (!shouldProxy(request)) return NextResponse.next();
  const upstream = upstreamForPath(request.nextUrl.pathname);
  if (!upstream) return NextResponse.next();
  const dest = new URL(upstream);
  dest.search = request.nextUrl.search;
  const runningOnVercel = onVercel();
  const requestIp = runningOnVercel ? (request as NextRequest & { ip?: string }).ip ?? "" : "";
  const headers = applyOauthProxyHeaders(
    request.headers,
    process.env.MCP_OAUTH_PROXY_SECRET,
    requestIp,
    runningOnVercel,
  );
  const init: RequestInit & { duplex?: "half" } = {
    method: request.method,
    headers,
    redirect: "manual",
    signal: request.signal,
  };
  if (request.method !== "GET" && request.method !== "HEAD") {
    init.body = request.body;
    init.duplex = "half";
  }
  try {
    const upstreamResponse = await fetchUpstream(dest, init);
    const forwarded = forwardProxyResponse(upstreamResponse);
    return new NextResponse(forwarded.body, {
      status: forwarded.status,
      statusText: forwarded.statusText,
      headers: forwarded.headers,
    });
  } catch (error) {
    if (isGatewayTimeout(error)) {
      return NextResponse.json(
        { error: "gateway_timeout" },
        { status: 504, headers: { "cache-control": "no-store" } },
      );
    }
    return NextResponse.json({ error: "server_error" }, { status: 502, headers: { "cache-control": "no-store" } });
  }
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
