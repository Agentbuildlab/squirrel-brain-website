"use client";

import { useCallback, useEffect, useRef, useState, type ChangeEvent } from "react";
import { UPLOAD_ENDPOINT, nextStep, tokenFromHash } from "@/lib/upload-page.mjs";
import { preparePhoto } from "./prepare-photo";

type EndStatus = "uploaded" | "already_used" | "expired" | "invalid" | "failed";
type Notice = "incomplete" | "too_large" | "unsupported_type" | "try_again";

type Phase =
  | { kind: "checking" }
  | { kind: "recheck" }
  | { kind: "pick"; notice: Notice | null }
  | { kind: "busy"; text: string }
  | { kind: "end"; status: EndStatus };

const END_SCREENS: Record<EndStatus, { icon: string; title: string; text: string }> = {
  uploaded: { icon: "✅", title: "Photo added", text: "You can close this page." },
  already_used: {
    icon: "✅",
    title: "Your photo is already there",
    text: "This link was already used to add a photo. You can close this page.",
  },
  expired: {
    icon: "⏰",
    title: "This link has expired",
    text: "Go back to your assistant and ask for a new photo link.",
  },
  invalid: {
    icon: "🔗",
    title: "This link doesn't work",
    // Also shown after a reload, when the link itself may still be good.
    text: "Go back to your assistant and tap the photo link again. If that doesn't help, ask for a new one.",
  },
  failed: {
    icon: "⚠️",
    title: "Your photo wasn't saved",
    text: "Something went wrong and this link can't be used again. Ask your assistant for a new photo link.",
  },
};

const NOTICES: Record<Notice, string> = {
  incomplete: "The photo didn't come through completely. Please add it again.",
  too_large: "That photo is too big. Pick one under 5 MB, or take a screenshot of it and add that.",
  unsupported_type: "That file type won't work. Pick a JPEG, PNG, WebP or HEIC photo.",
  try_again: "We couldn't send your photo. Check your connection, wait a moment, then try again.",
};

const CHECK_TIMEOUT_MS = 20_000;
const SEND_TIMEOUT_MS = 120_000;

declare global {
  interface Window {
    __sbTakeUploadHash?: () => string;
  }
}

// Returns the status word, or "try_again" when no usable reply came back.
async function callServer(token: string, photo?: { body: Blob; type: string }): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), photo ? SEND_TIMEOUT_MS : CHECK_TIMEOUT_MS);
  try {
    const response = await fetch(UPLOAD_ENDPOINT, {
      method: photo ? "POST" : "GET",
      headers: photo ? { "X-Upload-Token": token, "Content-Type": photo.type } : { "X-Upload-Token": token },
      body: photo?.body,
      cache: "no-store",
      credentials: "omit",
      redirect: "error",
      referrerPolicy: "no-referrer",
      signal: controller.signal,
    });
    const reply = await response.json();
    return typeof reply?.status === "string" ? reply.status : "try_again";
  } catch {
    return "try_again";
  } finally {
    clearTimeout(timer);
  }
}

export default function UploadScreen() {
  const [phase, setPhase] = useState<Phase>({ kind: "checking" });
  const token = useRef<string | null>(null);
  // Each check or send is one run. A reply from an older run is ignored.
  const run = useRef(0);
  const inFlight = useRef(false);
  const lastFile = useRef<File | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const check = useCallback(async () => {
    const current = token.current;
    if (!current) {
      run.current++;
      inFlight.current = false;
      setPhase({ kind: "end", status: "invalid" });
      return;
    }
    const thisRun = ++run.current;
    inFlight.current = true;
    setPhase({ kind: "checking" });
    const step = nextStep("GET", await callServer(current));
    if (run.current !== thisRun) return;
    inFlight.current = false;
    if (step.end) setPhase({ kind: "end", status: step.end as EndStatus });
    else if (step.recheck) setPhase({ kind: "recheck" });
    else setPhase({ kind: "pick", notice: null });
  }, []);

  useEffect(() => {
    // Only the first run takes the token: React runs effects twice in dev.
    if (token.current === null) token.current = tokenFromHash(window.__sbTakeUploadHash?.());
    void check();

    // Opening a second link in this tab changes only the fragment, so the page
    // does not reload.
    function onHashChange() {
      const hash = window.location.hash;
      if (!hash) return;
      window.history.replaceState(null, "", "/upload");
      const next = tokenFromHash(hash);
      // The same link tapped again must not interrupt a photo being sent.
      if (inFlight.current && next === token.current) return;
      token.current = next;
      lastFile.current = null;
      void check();
    }
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [check]);

  async function send(file: File) {
    const current = token.current;
    if (!current) return;
    const thisRun = ++run.current;
    inFlight.current = true;
    lastFile.current = file;
    setPhase({ kind: "busy", text: "Getting your photo ready…" });
    const photo = await preparePhoto(file);
    if (run.current !== thisRun) return;
    if ("problem" in photo) {
      inFlight.current = false;
      setPhase({ kind: "pick", notice: photo.problem });
      return;
    }
    setPhase({ kind: "busy", text: "Sending your photo… Keep this page open." });
    const step = nextStep("POST", await callServer(current, photo));
    if (run.current !== thisRun) return;
    inFlight.current = false;
    if (step.end) setPhase({ kind: "end", status: step.end as EndStatus });
    else setPhase({ kind: "pick", notice: step.pick as Notice });
  }

  function onChoose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Cleared so that picking the same photo again still counts as a change.
    event.target.value = "";
    if (file) void send(file);
  }

  const openPicker = () => input.current?.click();

  return (
    <main className="mx-auto flex min-h-[100svh] max-w-md flex-col items-center justify-center px-6 py-12 text-center">
      <p className="font-display text-lg font-extrabold">🐿️ Squirrel Brain</p>
      <div className="mt-8 w-full" aria-live="polite">
        {renderPhase()}
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*,.heic,.heif"
        className="hidden"
        aria-label="Choose a photo"
        onChange={onChoose}
      />
    </main>
  );

  function renderPhase() {
    switch (phase.kind) {
      case "checking":
        return <p className="text-lg">Checking your link…</p>;
      case "recheck":
        return (
          <>
            <Title>We couldn&apos;t check your link</Title>
            <p className="mt-3 text-lg">Check your connection, wait a moment, then try again.</p>
            <BigButton onClick={() => void check()}>Try again</BigButton>
          </>
        );
      case "pick":
      case "busy": {
        const busy = phase.kind === "busy";
        const notice = busy ? null : phase.notice;
        const resend = notice === "try_again" ? lastFile.current : null;
        return (
          <>
            <Title>Add your photo</Title>
            <p className="mt-3 text-lg">
              {busy ? phase.text : notice ? NOTICES[notice] : "Your assistant is waiting for one photo."}
            </p>
            <BigButton disabled={busy} onClick={resend ? () => void send(resend) : openPicker}>
              {busy ? "Please wait…" : resend ? "Try again" : "Add photo"}
            </BigButton>
            {resend ? (
              <button type="button" className="mt-5 p-2 font-semibold underline underline-offset-4" onClick={openPicker}>
                Pick a different photo
              </button>
            ) : null}
          </>
        );
      }
      case "end": {
        const screen = END_SCREENS[phase.status];
        return (
          <>
            <p className="text-5xl" aria-hidden="true">{screen.icon}</p>
            <div className="mt-4"><Title>{screen.title}</Title></div>
            <p className="mt-3 text-lg">{screen.text}</p>
          </>
        );
      }
    }
  }
}

function Title({ children }: { children: React.ReactNode }) {
  return <h1 className="font-display text-3xl font-extrabold tracking-tight">{children}</h1>;
}

function BigButton({ children, disabled, onClick }: { children: React.ReactNode; disabled?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      className="mt-8 w-full rounded-3xl bg-accent px-6 py-6 text-2xl font-extrabold text-ink disabled:opacity-60"
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
