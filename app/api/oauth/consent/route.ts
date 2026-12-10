import type { NextRequest } from "next/server";
import { consentUpstreamHeaders, fetchUpstream, isGatewayTimeout } from "@/lib/mcp-oauth.mjs";
import { consentPostMayReturn, consentUpstreamAction, isConsentRequestId, isValidRedirectHost, MCP_CONSENT_UPSTREAM, sessionAuthorization } from "@/lib/oauth-consent.mjs";

export const dynamic = "force-dynamic";

const MAX_BODY = 4096;

function json(status: number, body: { error: string }): Response {
  return Response.json(body, { status, headers: { "cache-control": "no-store" } });
}

function bearer(req: Request): string | null {
  const value = req.headers.get("authorization") ?? "";
  const match = /^Bearer\s+(\S+)$/i.exec(value.trim());
  if (!match) return null;
  return sessionAuthorization(match[1]);
}

async function forward(upstream: Response): Promise<Response> {
  const text = await upstream.text();
  const headers = new Headers();
  const type = upstream.headers.get("content-type");
  if (type) headers.set("content-type", type);
  headers.set("cache-control", "no-store");
  return new Response(text.slice(0, 65536), { status: upstream.status, headers });
}

// GET forwards the non-consuming details lookup. The function returns
// client_name and redirect_host, or 400 invalid_request when the request is
// missing, expired, or already used. POST with approve other than true is a
// deny, so this route never forwards a lookup as POST.
function upstreamHeaders(req: NextRequest, extras: Record<string, string>): Headers {
  const onVercel = process.env.VERCEL === "1";
  const requestIp = onVercel ? (req as NextRequest & { ip?: string }).ip ?? "" : "";
  return consentUpstreamHeaders(
    (name: string) => req.headers.get(name),
    process.env.MCP_OAUTH_PROXY_SECRET,
    requestIp,
    extras,
    onVercel,
  );
}

async function forwardConsent(upstream: Response, displayedHost: string): Promise<Response> {
  const text = await upstream.text();
  let parsed: unknown = null;
  try {
    parsed = JSON.parse(text);
  } catch {
    parsed = null;
  }
  if (!consentPostMayReturn(parsed, displayedHost)) return json(400, { error: "invalid_redirect_host" });
  const headers = new Headers();
  const type = upstream.headers.get("content-type");
  if (type) headers.set("content-type", type);
  headers.set("cache-control", "no-store");
  return new Response(text.slice(0, 65536), { status: upstream.status, headers });
}

async function confirmedRedirectHost(req: NextRequest, auth: string, requestId: string): Promise<string> {
  const url = new URL(MCP_CONSENT_UPSTREAM);
  url.searchParams.set("request_id", requestId);
  const lookup = await fetchUpstream(url, {
    method: "GET",
    redirect: "manual",
    headers: upstreamHeaders(req, { authorization: auth, accept: "application/json" }),
    cache: "no-store",
  });
  if (!lookup.ok) return "";
  try {
    const data = (await lookup.json()) as { redirect_host?: unknown };
    return typeof data.redirect_host === "string" ? data.redirect_host : "";
  } catch {
    return "";
  }
}

export async function GET(req: NextRequest): Promise<Response> {
  const auth = bearer(req);
  if (!auth) return json(401, { error: "login_required" });
  const requestId = new URL(req.url).searchParams.get("request_id") ?? "";
  if (!isConsentRequestId(requestId)) return json(400, { error: "invalid_request" });
  const url = new URL(MCP_CONSENT_UPSTREAM);
  url.searchParams.set("request_id", requestId);
  try {
    const upstream = await fetchUpstream(url, {
      method: "GET",
      redirect: "manual",
      headers: upstreamHeaders(req, { authorization: auth, accept: "application/json" }),
      cache: "no-store",
    });
    return forward(upstream);
  } catch (error) {
    if (isGatewayTimeout(error)) return json(504, { error: "gateway_timeout" });
    return json(502, { error: "server_error" });
  }
}

export async function POST(req: NextRequest): Promise<Response> {
  const auth = bearer(req);
  if (!auth) return json(401, { error: "login_required" });
  const text = await req.text();
  if (text.length > MAX_BODY) return json(400, { error: "invalid_request" });
  let body: { request_id?: unknown; approve?: unknown };
  try {
    body = JSON.parse(text) as { request_id?: unknown; approve?: unknown };
  } catch {
    return json(400, { error: "invalid_request" });
  }
  const requestId = body.request_id;
  if (typeof requestId !== "string" || !isConsentRequestId(requestId) || typeof body.approve !== "boolean") {
    return json(400, { error: "invalid_request" });
  }
  // Deny does not look up redirect_host. The function's access_denied
  // redirect_to is the stored client redirect, and it has to reach the browser
  // even when the details GET failed or returned an empty host.
  let host = "";
  if (body.approve === true) {
    try {
      host = await confirmedRedirectHost(req, auth, requestId);
    } catch (error) {
      if (isGatewayTimeout(error)) return json(504, { error: "gateway_timeout" });
      return json(502, { error: "server_error" });
    }
    if (consentUpstreamAction(true, { ok: isValidRedirectHost(host), host }, null) === "reject") {
      return json(400, { error: "invalid_redirect_host" });
    }
  }
  try {
    const upstream = await fetchUpstream(MCP_CONSENT_UPSTREAM, {
      method: "POST",
      redirect: "manual",
      headers: upstreamHeaders(req, {
        authorization: auth,
        accept: "application/json",
        "content-type": "application/json",
      }),
      body: JSON.stringify({ request_id: body.request_id, approve: body.approve }),
      cache: "no-store",
    });
    if (body.approve === true) return forwardConsent(upstream, host);
    return forward(upstream);
  } catch (error) {
    if (isGatewayTimeout(error)) return json(504, { error: "gateway_timeout" });
    return json(502, { error: "server_error" });
  }
}
