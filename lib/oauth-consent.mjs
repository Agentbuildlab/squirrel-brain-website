// Helpers for /oauth/consent. The session is the same localStorage record
// dashboard.html already writes (sb_dash_session) for this Supabase project.
// Token refresh stays in dashboard.html, which already holds the anon key.
// This file does not copy that key.
// Approve and deny match the mcp-server consent handler:
//   GET  /oauth/consent?request_id=  -> { client_name, redirect_host }
//   POST /oauth/consent { request_id, approve } -> { redirect_to }
// GET does not consume the grant. A 400 invalid_request means the request is
// missing or already used. A 400 request_expired means it timed out. Anything
// other than approve:true is a
// deny and consumes the request, so the page must not POST a lookup.

export const DASHBOARD_SESSION_KEY = "sb_dash_session";

export const MCP_CONSENT_UPSTREAM =
  "https://geczbtsjfbvfukdzdemr.supabase.co/functions/v1/mcp-server/oauth/consent";

export function isOAuthConsentPath(pathname) {
  return pathname === "/oauth/consent" ||
    (typeof pathname === "string" && pathname.startsWith("/oauth/consent/"));
}

export function isConsentRequestId(value) {
  return typeof value === "string" && /^[A-Za-z0-9_-]{8,200}$/.test(value);
}

export function safeConsentNext(raw, origin = "https://squirrelbrainapp.com") {
  if (typeof raw !== "string" || raw.length === 0 || raw.length > 2048) return null;
  if (/[\u0000-\u001F\u007F]/.test(raw)) return null;
  if (!raw.startsWith("/oauth/consent") || raw.startsWith("//")) return null;
  if (raw.includes("\\") || raw.includes("://")) return null;
  const pathPart = raw.split("?")[0].split("#")[0];
  if (/%(?:25)*(?:2f|5c)/i.test(pathPart)) return null;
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

// Where Supabase should send the browser after Sign in with Apple.
// `next` is kept only when it is the same-origin consent page. Anything else
// is dropped so redirectTo cannot become an open redirect.
export function appleOAuthRedirectTo(origin, nextRaw) {
  let base;
  try {
    base = new URL(origin);
  } catch {
    return null;
  }
  if (base.protocol !== "https:" && base.protocol !== "http:") return null;
  const next = safeConsentNext(typeof nextRaw === "string" ? nextRaw : "", base.origin);
  const url = new URL("/dashboard", base.origin);
  if (next) url.searchParams.set("next", next);
  if (url.origin !== base.origin) return null;
  return url.toString();
}

export const CONSENT_LINK_EXPIRED =
  "This sign-in link expired. Go back to the app and try connecting again.";

export const CONSENT_LINK_INVALID = "This sign-in link isn't valid.";

export function isExpiredConsentLookup(status, body) {
  return status === 400 && !!body && (body.error === "invalid_request" || body.error === "request_expired");
}

export function consentFailureDisablesApprove(status, body) {
  if (isLoginRequired(body)) return false;
  if (isExpiredConsentLookup(status, body)) return true;
  return !!body && typeof body.error === "string" && body.error.length > 0;
}

export function consentFailureMessage(status, body) {
  if (isExpiredConsentLookup(status, body)) return CONSENT_LINK_EXPIRED;
  if (consentFailureDisablesApprove(status, body)) {
    return "The approval service could not complete this request. Go back to the app and try connecting again.";
  }
  return "The approval service did not return a redirect.";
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
  if (!isValidRedirectHost(redirectHost)) return null;
  return { clientName, redirectHost, redirectUri: redirectUri || null };
}

export function isValidRedirectHost(value) {
  if (typeof value !== "string") return false;
  const host = value.trim();
  if (!host || host.length > 253) return false;
  if (/[\s/@\\?#]/.test(host) || host.startsWith(".") || host.endsWith(".")) return false;
  return true;
}

// Approve returns redirect_to only when its host is the redirect_host this
// route already confirmed. Deny does not use this check: the function builds
// the access_denied redirect from the stored redirect_uri, and a failed
// details lookup must not swallow it.
export function consentPostMayReturn(body, displayedHost) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return true;
  if (typeof body.redirect_to !== "string") return true;
  return redirectToMatchesDisplayedHost(body.redirect_to, displayedHost);
}

// lookup is { ok, host } from the details GET. Deny ignores it and forwards
// the upstream body. Approve rejects a failed lookup, an empty host, or a
// redirect_to whose host differs.
export function consentUpstreamAction(approve, lookup, upstreamBody) {
  if (approve !== true) return "forward";
  if (!lookup || lookup.ok !== true || !isValidRedirectHost(lookup.host)) return "reject";
  if (!consentPostMayReturn(upstreamBody, lookup.host)) return "reject";
  return "forward";
}

export function redirectToMatchesDisplayedHost(redirectTo, displayedHost) {
  if (!isValidRedirectHost(displayedHost) || !isSafeOAuthRedirect(redirectTo)) return false;
  try {
    return new URL(redirectTo).host === displayedHost;
  } catch {
    return false;
  }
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

// The consent API must present the dashboard Supabase access token as
// Authorization: Bearer <session>. The token itself stays in localStorage.
export function sessionAuthorization(accessToken) {
  if (typeof accessToken !== "string" || accessToken.length === 0 || accessToken.length > 8192) return null;
  if (/\s/.test(accessToken)) return null;
  return `Bearer ${accessToken}`;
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

// Local-only. supabase.auth.signOut() still POSTs /auth/v1/logout in
// supabase-js 2.49.4 and would revoke this refresh token on other tabs.
export const SUPABASE_AUTH_TOKEN_KEY = "sb-geczbtsjfbvfukdzdemr-auth-token";
export const SUPABASE_AUTH_VERIFIER_KEY = "sb-geczbtsjfbvfukdzdemr-auth-token-code-verifier";

export function clearLocalAuthSessions(storage) {
  if (!storage || typeof storage.removeItem !== "function") return;
  storage.removeItem(DASHBOARD_SESSION_KEY);
  storage.removeItem(SUPABASE_AUTH_TOKEN_KEY);
  storage.removeItem(SUPABASE_AUTH_VERIFIER_KEY);
}

function stripOauthRefreshed(pathAndSearch) {
  const queryAt = pathAndSearch.indexOf("?");
  if (queryAt === -1) return pathAndSearch;
  const path = pathAndSearch.slice(0, queryAt);
  const params = new URLSearchParams(pathAndSearch.slice(queryAt + 1));
  params.delete("oauth_refreshed");
  const search = params.toString();
  return search ? `${path}?${search}` : path;
}

export function buildSwitchAccountUrl(currentPathAndSearch) {
  if (typeof currentPathAndSearch !== "string") return "/dashboard";
  return dashboardSignInUrl(stripOauthRefreshed(currentPathAndSearch));
}
