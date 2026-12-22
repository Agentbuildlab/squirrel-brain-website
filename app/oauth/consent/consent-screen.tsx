"use client";

import { useEffect, useState } from "react";
import {
  DASHBOARD_SESSION_KEY,
  CONSENT_LINK_EXPIRED,
  CONSENT_LINK_INVALID,
  buildSwitchAccountUrl,
  clearLocalAuthSessions,
  consentDetailsFromJson,
  consentFailureDisablesApprove,
  consentFailureMessage,
  dashboardSignInUrl,
  isConsentRequestId,
  isExpiredConsentLookup,
  isLoginRequired,
  isSafeOAuthRedirect,
  isValidRedirectHost,
  readDashboardSession,
  redirectToMatchesDisplayedHost,
  sessionAuthorization,
} from "@/lib/oauth-consent.mjs";

type Session = NonNullable<ReturnType<typeof readDashboardSession>>;

type Phase =
  | { kind: "boot" }
  | { kind: "need-request" }
  | { kind: "expired" }
  | { kind: "invalid-link" }
  | { kind: "redirecting" }
  | {
      kind: "ready";
      session: Session;
      clientName: string | null;
      redirectHost: string | null;
      redirectUri: string | null;
      detailNote: string | null;
    }
  | { kind: "submitting"; session: Session; clientName: string | null; redirectHost: string | null; redirectUri: string | null };

type JsonBody = Record<string, unknown>;

async function readBody(res: Response): Promise<JsonBody> {
  const text = await res.text();
  try {
    const parsed = JSON.parse(text) as unknown;
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed as JsonBody;
  } catch {
    return {};
  }
  return {};
}

// Only oauth's login_required means the dashboard session is missing or expired.
// The currently deployed function answers other 401s (missing API key) and must
// not wipe that session.
async function authorized(
  session: Session,
  path: string,
  init: RequestInit,
): Promise<{ body: JsonBody; status: number; session: Session }> {
  const headers = new Headers(init.headers);
  const authorization = sessionAuthorization(session.access_token);
  if (!authorization) throw new Error("missing session");
  headers.set("authorization", authorization);
  let res = await fetch(path, { ...init, headers });
  const body = await readBody(res);
  return { body, status: res.status, session };
}

// Dashboard refreshes the session (it already has the anon key) and comes back
// with oauth_refreshed=1. A second login_required after that clears the session
// so the two pages cannot bounce forever.
function sendToSignIn() {
  const here = new URL(window.location.href);
  const alreadyTried = here.searchParams.get("oauth_refreshed") === "1";
  if (alreadyTried) localStorage.removeItem(DASHBOARD_SESSION_KEY);
  here.searchParams.delete("oauth_refreshed");
  window.location.replace(dashboardSignInUrl(here.pathname + here.search));
}

export default function ConsentScreen() {
  const [phase, setPhase] = useState<Phase>({ kind: "boot" });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    function onPageShow(event: PageTransitionEvent) {
      if (event.persisted) window.location.reload();
    }
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestId = params.get("request_id");
    if (requestId === null || requestId === "") {
      setPhase({ kind: "need-request" });
      return;
    }
    if (!isConsentRequestId(requestId)) {
      setPhase({ kind: "invalid-link" });
      return;
    }
    const session = readDashboardSession(localStorage);
    if (!session) {
      setPhase({ kind: "redirecting" });
      window.location.replace(dashboardSignInUrl(window.location.pathname + window.location.search));
      return;
    }
    let cancelled = false;
    (async () => {
      const { body, status, session: current } = await authorized(
        session,
        `/api/oauth/consent?request_id=${encodeURIComponent(requestId)}`,
        { method: "GET", headers: { accept: "application/json" } },
      );
      if (cancelled) return;
      if (isLoginRequired(body)) {
        sendToSignIn();
        return;
      }
      if (isExpiredConsentLookup(status, body)) {
        setPhase({ kind: "expired" });
        return;
      }
      if (consentFailureDisablesApprove(status, body)) {
        setPhase({
          kind: "ready",
          session: current,
          clientName: null,
          redirectHost: null,
          redirectUri: null,
          detailNote: consentFailureMessage(status, body),
        });
        return;
      }
      const details = consentDetailsFromJson(body);
      if (cancelled) return;
      setPhase({
        kind: "ready",
        session: current,
        clientName: details?.clientName ?? null,
        redirectHost: details?.redirectHost ?? null,
        redirectUri: details?.redirectUri ?? null,
        detailNote: details
          ? null
          : "The approval service did not return the app name or the site it will send you back to. Deny if you do not recognize this request.",
      });
    })().catch(() => {
      if (cancelled) return;
      setPhase({
        kind: "ready",
        session,
        clientName: null,
        redirectHost: null,
        redirectUri: null,
        detailNote: "The approval service did not return the app name or the site it will send you back to. Deny if you do not recognize this request.",
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  function switchAccount() {
    clearLocalAuthSessions(localStorage);
    setPhase({ kind: "redirecting" });
    window.location.replace(buildSwitchAccountUrl(window.location.pathname + window.location.search));
  }

  async function decide(approve: boolean) {
    if (phase.kind !== "ready") return;
    if (approve && (phase.detailNote || !isValidRedirectHost(phase.redirectHost))) return;
    const requestId = new URLSearchParams(window.location.search).get("request_id") ?? "";
    if (!isConsentRequestId(requestId)) return;
    setError(null);
    setPhase({
      kind: "submitting",
      session: phase.session,
      clientName: phase.clientName,
      redirectHost: phase.redirectHost,
      redirectUri: phase.redirectUri,
    });
    try {
      const { body, status, session } = await authorized(phase.session, "/api/oauth/consent", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({ request_id: requestId, approve }),
      });
      if (isLoginRequired(body)) {
        sendToSignIn();
        return;
      }
      if (isExpiredConsentLookup(status, body)) {
        setPhase({ kind: "expired" });
        return;
      }
      const redirectTo = body.redirect_to;
      const safe = typeof redirectTo === "string" && isSafeOAuthRedirect(redirectTo);
      // Deny follows the function's access_denied redirect without comparing hosts.
      // Approve still has to match the site shown above.
      let allowed = false;
      if (typeof redirectTo === "string" && isSafeOAuthRedirect(redirectTo)) {
        allowed = approve ? redirectToMatchesDisplayedHost(redirectTo, phase.redirectHost) : true;
      }
      if (!allowed || typeof redirectTo !== "string") {
        const blocksApprove = consentFailureDisablesApprove(status, body);
        const message = approve && safe
          ? "The return site does not match the site shown above."
          : consentFailureMessage(status, body);
        setError(blocksApprove ? null : message);
        setPhase({
          kind: "ready",
          session,
          clientName: phase.clientName,
          redirectHost: phase.redirectHost,
          redirectUri: phase.redirectUri,
          detailNote: blocksApprove ? message : phase.detailNote,
        });
        return;
      }
      window.location.assign(redirectTo);
    } catch {
      setError("Could not reach the approval service.");
      setPhase({
        kind: "ready",
        session: phase.session,
        clientName: phase.clientName,
        redirectHost: phase.redirectHost,
        redirectUri: phase.redirectUri,
        detailNote: phase.detailNote,
      });
    }
  }

  return (
    <main className="min-h-screen bg-bg px-6 py-16 text-ink">
      <div className="mx-auto w-full max-w-lg">
        <a href="/" className="mb-10 flex items-center gap-3 no-underline">
          <img src="/assets/icon.png" alt="" width={36} height={36} className="rounded-lg" />
          <span className="font-display text-sm font-extrabold tracking-widest">
            SQUIRREL <span className="text-accent">BRAIN</span>
          </span>
        </a>
        <ConsentBody phase={phase} error={error} onDecide={decide} onSwitchAccount={switchAccount} />
      </div>
    </main>
  );
}

function ConsentBody({
  phase,
  error,
  onDecide,
  onSwitchAccount,
}: {
  phase: Phase;
  error: string | null;
  onDecide: (approve: boolean) => void;
  onSwitchAccount: () => void;
}) {
  switch (phase.kind) {
    case "boot":
    case "redirecting":
      return <p className="text-muted">Loading…</p>;
    case "expired":
      return (
        <>
          <h1 className="font-display text-3xl font-extrabold tracking-tight">{CONSENT_LINK_EXPIRED}</h1>
          <button type="button" className="mt-6 rounded-xl bg-accent px-5 py-3 font-extrabold text-white disabled:opacity-60" disabled>
            Approve
          </button>
        </>
      );
    case "invalid-link":
      return (
        <>
          <h1 className="font-display text-3xl font-extrabold tracking-tight">{CONSENT_LINK_INVALID}</h1>
          <button type="button" className="mt-6 rounded-xl bg-accent px-5 py-3 font-extrabold text-white disabled:opacity-60" disabled>
            Approve
          </button>
        </>
      );
    case "need-request":
      return (
        <>
          <h1 className="font-display text-3xl font-extrabold tracking-tight">No connection request</h1>
          <p className="mt-4 text-muted">
            This page opens from an app that wants to connect to Squirrel Brain. Start again from that app.
          </p>
        </>
      );
    case "ready":
    case "submitting":
      return (
        <ConsentCard
          clientName={phase.clientName}
          redirectHost={phase.redirectHost}
          redirectUri={phase.redirectUri}
          detailNote={phase.kind === "ready" ? phase.detailNote : null}
          email={phase.session.email}
          busy={phase.kind === "submitting"}
          error={error}
          onDecide={onDecide}
          onSwitchAccount={onSwitchAccount}
        />
      );
    default: {
      const _exhaustive: never = phase;
      return _exhaustive;
    }
  }
}

function ConsentCard({
  clientName,
  redirectHost,
  redirectUri,
  detailNote,
  email,
  busy,
  error,
  onDecide,
  onSwitchAccount,
}: {
  clientName: string | null;
  redirectHost: string | null;
  redirectUri: string | null;
  detailNote: string | null;
  email: string;
  busy: boolean;
  error: string | null;
  onDecide: (approve: boolean) => void;
  onSwitchAccount: () => void;
}) {
  return (
    <>
      <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-accent">Connection request</p>
      <p className="mt-3 text-sm text-muted">Sends you back to</p>
      <h1 className="mt-1 break-all font-mono text-3xl font-extrabold tracking-tight">{redirectHost ?? "Unknown site"}</h1>
      <p className="mt-3 text-sm text-muted">
        {email ? <>Signed in as {email}{" "}</> : null}
        <button
          type="button"
          className="font-semibold text-accent underline underline-offset-4"
          onClick={onSwitchAccount}
        >
          Wrong account? Switch account
        </button>
      </p>
      <div className="mt-8 rounded-3xl border border-border bg-card p-6">
        <p className="text-sm text-muted">
          Self-declared name: {clientName || "Not available"}. The app chooses this name. The site in the heading is where this approval returns.
        </p>
        {redirectUri ? <p className="mt-2 break-all text-sm text-muted">{redirectUri}</p> : null}
        {detailNote ? <p className="mt-4 text-sm text-muted">{detailNote}</p> : null}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            className="rounded-xl bg-accent px-5 py-3 font-extrabold text-white disabled:opacity-60"
            disabled={busy || Boolean(detailNote) || !isValidRedirectHost(redirectHost)}
            onClick={() => onDecide(true)}
          >
            Approve
          </button>
          <button
            type="button"
            className="rounded-xl border border-border bg-bg px-5 py-3 font-extrabold disabled:opacity-60"
            disabled={busy}
            onClick={() => onDecide(false)}
          >
            Deny
          </button>
        </div>
        {error ? <p className="mt-4 text-sm text-red-800">{error}</p> : null}
      </div>
    </>
  );
}
