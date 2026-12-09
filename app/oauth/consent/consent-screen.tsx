"use client";

import { useEffect, useState } from "react";
import {
  DASHBOARD_SESSION_KEY,
  SUPABASE_ANON_KEY,
  SUPABASE_URL,
  consentDetailsFromJson,
  dashboardSignInUrl,
  isConsentRequestId,
  isLoginRequired,
  isSafeOAuthRedirect,
  readDashboardSession,
} from "@/lib/oauth-consent.mjs";

type Session = NonNullable<ReturnType<typeof readDashboardSession>>;

type Phase =
  | { kind: "boot" }
  | { kind: "need-request" }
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

async function refreshSession(session: Session): Promise<Session | null> {
  if (!session.refresh_token) return null;
  const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
    method: "POST",
    headers: { apikey: SUPABASE_ANON_KEY, "content-type": "application/json" },
    body: JSON.stringify({ refresh_token: session.refresh_token }),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as {
    access_token?: string;
    refresh_token?: string;
    user?: { email?: string };
  };
  if (!data.access_token || !data.refresh_token) return null;
  const next: Session = {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    email: data.user?.email || session.email,
  };
  localStorage.setItem(DASHBOARD_SESSION_KEY, JSON.stringify(next));
  return next;
}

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
  headers.set("authorization", `Bearer ${session.access_token}`);
  let res = await fetch(path, { ...init, headers });
  let body = await readBody(res);
  if (!isLoginRequired(body)) return { body, status: res.status, session };
  const refreshed = await refreshSession(session);
  if (!refreshed) return { body, status: res.status, session };
  headers.set("authorization", `Bearer ${refreshed.access_token}`);
  res = await fetch(path, { ...init, headers });
  body = await readBody(res);
  return { body, status: res.status, session: refreshed };
}

export default function ConsentScreen() {
  const [phase, setPhase] = useState<Phase>({ kind: "boot" });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestId = params.get("request_id") ?? "";
    if (!isConsentRequestId(requestId)) {
      setPhase({ kind: "need-request" });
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
      const { body, session: current } = await authorized(
        session,
        `/api/oauth/consent?request_id=${encodeURIComponent(requestId)}`,
        { method: "GET", headers: { accept: "application/json" } },
      );
      if (cancelled) return;
      if (isLoginRequired(body)) {
        localStorage.removeItem(DASHBOARD_SESSION_KEY);
        setPhase({ kind: "redirecting" });
        window.location.replace(dashboardSignInUrl(window.location.pathname + window.location.search));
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

  async function decide(approve: boolean) {
    if (phase.kind !== "ready") return;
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
      const { body, session } = await authorized(phase.session, "/api/oauth/consent", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({ request_id: requestId, approve }),
      });
      if (isLoginRequired(body)) {
        localStorage.removeItem(DASHBOARD_SESSION_KEY);
        window.location.replace(dashboardSignInUrl(window.location.pathname + window.location.search));
        return;
      }
      const redirectTo = body.redirect_to;
      if (typeof redirectTo !== "string" || !isSafeOAuthRedirect(redirectTo)) {
        const message = typeof body.error === "string" ? body.error : "The approval service did not return a redirect.";
        setError(message);
        setPhase({
          kind: "ready",
          session,
          clientName: phase.clientName,
          redirectHost: phase.redirectHost,
          redirectUri: phase.redirectUri,
          detailNote: phase.detailNote,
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
        <ConsentBody phase={phase} error={error} onDecide={decide} />
      </div>
    </main>
  );
}

function ConsentBody({
  phase,
  error,
  onDecide,
}: {
  phase: Phase;
  error: string | null;
  onDecide: (approve: boolean) => void;
}) {
  switch (phase.kind) {
    case "boot":
    case "redirecting":
      return <p className="text-muted">Loading…</p>;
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
}: {
  clientName: string | null;
  redirectHost: string | null;
  redirectUri: string | null;
  detailNote: string | null;
  email: string;
  busy: boolean;
  error: string | null;
  onDecide: (approve: boolean) => void;
}) {
  return (
    <>
      <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-accent">Connection request</p>
      <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight">Allow this app?</h1>
      {email ? <p className="mt-3 text-sm text-muted">Signed in as {email}</p> : null}
      <div className="mt-8 rounded-3xl border border-border bg-card p-6">
        <Label>App</Label>
        <p className="mt-1 text-xl font-bold">{clientName ?? "Not available"}</p>
        <Label>Sends you back to</Label>
        <p className="mt-1 break-all font-mono text-xl font-bold">{redirectHost ?? "Not available"}</p>
        {redirectUri ? <p className="mt-2 break-all text-sm text-muted">{redirectUri}</p> : null}
        {detailNote ? <p className="mt-4 text-sm text-muted">{detailNote}</p> : null}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            className="rounded-xl bg-accent px-5 py-3 font-extrabold text-white disabled:opacity-60"
            disabled={busy}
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

function Label({ children }: { children: string }) {
  return <p className="mt-4 text-xs font-extrabold uppercase tracking-[0.14em] text-muted first:mt-0">{children}</p>;
}
