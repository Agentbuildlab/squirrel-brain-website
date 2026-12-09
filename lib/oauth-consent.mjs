// Helpers for /oauth/consent. The session is the same localStorage record
// dashboard.html already writes (sb_dash_session) for this Supabase project.
// Approve and deny match mcp-server evalSnapshot.ts approveConsent:
//   POST /oauth/consent  { request_id, approve: boolean }
//   200 { redirect_to }
// Anything other than approve:true is a deny and consumes the request, so the
// page must not POST a lookup. The merged function has no non-consuming
// details read (called out as follow-up on squirrel-brain#2316). The page
// still asks with GET ?request_id=, which that handler answers 405 without
// consuming the grant, and renders client_name plus redirect_host or
// redirect_uri when a later lookup returns them.

export const DASHBOARD_SESSION_KEY = "sb_dash_session";

export const SUPABASE_URL = "https://geczbtsjfbvfukdzdemr.supabase.co";

// Public anon key, already shipped in public/dashboard.html. Not a new secret.
export const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdlY3pidHNqZmJ2ZnVrZHpkZW1yIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc4NTA1OTksImV4cCI6MjA5MzQyNjU5OX0.Rdn6ujhp8t1qJNBmAc8VmV5xst10tpSzXh5tt6VCptM";

export const MCP_CONSENT_UPSTREAM = `${SUPABASE_URL}/functions/v1/mcp-server/oauth/consent`;

export function isOAuthConsentPath(pathname) {
  return pathname === "/oauth/consent" ||
    (typeof pathname === "string" && pathname.startsWith("/oauth/consent/"));
}

export function isConsentRequestId(value) {
  return typeof value === "string" && /^[A-Za-z0-9_-]{8,200}$/.test(value);
}

export function safeConsentNext(raw, origin = "https://squirrelbrainapp.com") {
  if (typeof raw !== "string" || raw.length === 0 || raw.length > 2048) return null;
  if (!raw.startsWith("/oauth/consent") || raw.startsWith("//")) return null;
  if (raw.includes("\\") || raw.includes("://") || raw.includes("\n") || raw.includes("\r") || raw.includes("\0")) {
    return null;
  }
  let url;
  try {
    url = new URL(raw, origin);
  } catch {
    return null;
  }
  if (url.origin !== origin || url.pathname !== "/oauth/consent") return null;
  return url.pathname + url.search;
}

export function dashboardSignInUrl(consentPathAndQuery) {
  const next = safeConsentNext(consentPathAndQuery);
  if (!next) return "/dashboard";
  return `/dashboard?next=${encodeURIComponent(next)}`;
}

export function consentDetailsFromJson(body) {
  if (!body || typeof body !== "object") return null;
  const clientName = typeof body.client_name === "string" ? body.client_name.trim() : "";
  const redirectUri = typeof body.redirect_uri === "string" ? body.redirect_uri.trim() : "";
  let redirectHost = typeof body.redirect_host === "string" ? body.redirect_host.trim() : "";
  if (!redirectHost && redirectUri) {
    try {
      redirectHost = new URL(redirectUri).host;
    } catch {
      redirectHost = "";
    }
  }
  if (!clientName || !redirectHost) return null;
  if (redirectHost.includes("@") || redirectHost.includes("/") || redirectHost.includes(" ") || redirectHost.includes("\\")) {
    return null;
  }
  return { clientName, redirectHost, redirectUri: redirectUri || null };
}

export function isSafeOAuthRedirect(value) {
  if (typeof value !== "string" || value.length === 0 || value.length > 2048) return false;
  let url;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  if (url.username || url.password) return false;
  if (url.protocol === "https:") return url.hostname.length > 0;
  if (url.protocol !== "http:") return false;
  const host = url.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  return host === "127.0.0.1" || host === "localhost" || host === "::1";
}

export function isLoginRequired(body) {
  return !!body && typeof body === "object" && body.error === "login_required";
}

export function readDashboardSession(storage) {
  if (!storage) return null;
  let parsed;
  try {
    const raw = storage.getItem(DASHBOARD_SESSION_KEY);
    if (!raw) return null;
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed.access_token !== "string" || parsed.access_token.length === 0) return null;
  return {
    access_token: parsed.access_token,
    refresh_token: typeof parsed.refresh_token === "string" ? parsed.refresh_token : "",
    email: typeof parsed.email === "string" ? parsed.email : "",
  };
}
