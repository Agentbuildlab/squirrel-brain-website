import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import {
  TAKE_TOKEN_SCRIPT,
  UPLOAD_ENDPOINT,
  isUploadPath,
  nextStep,
  rawUploadType,
  tokenFromHash,
  uploadPageHeaders,
} from "../lib/upload-page.mjs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("the inline script strips the fragment at once and hands it over one time", () => {
  const calls = [];
  const window = {};
  vm.runInNewContext(TAKE_TOKEN_SCRIPT, {
    window,
    location: { hash: "#t=abc_DEF-1" },
    history: { replaceState: (...args) => calls.push(args) },
  });
  assert.deepEqual(calls, [[null, "", "/upload"]]);
  assert.equal(window.__sbTakeUploadHash(), "#t=abc_DEF-1");
  assert.equal(window.__sbTakeUploadHash(), "");
});

test("only a well-formed #t= fragment gives a token", () => {
  assert.equal(tokenFromHash("#t=abc_DEF-1"), "abc_DEF-1");
  for (const bad of [undefined, "", "#", "#t=", "#x=abc", "#t=a b", "#t=é", "#t=a&b=c"]) {
    assert.equal(tokenFromHash(bad), "", String(bad));
  }
});

test("every status word leads to one screen, and unknown replies keep the link", () => {
  for (const word of ["uploaded", "already_used", "expired", "invalid", "failed"]) {
    assert.deepEqual(nextStep("GET", word), { end: word });
    assert.deepEqual(nextStep("POST", word), { end: word });
  }
  assert.deepEqual(nextStep("GET", "waiting"), { pick: null });
  for (const word of ["try_again", "incomplete", "surprise"]) assert.deepEqual(nextStep("GET", word), { recheck: true });
  for (const word of ["incomplete", "too_large", "unsupported_type", "try_again"]) {
    assert.deepEqual(nextStep("POST", word), { pick: word });
  }
  for (const word of ["waiting", "surprise"]) assert.deepEqual(nextStep("POST", word), { pick: "try_again" });
});

test("a file the browser cannot read keeps its own type", () => {
  assert.equal(rawUploadType("image/heic", "a.heic"), "image/heic");
  assert.equal(rawUploadType("", "IMG_1.HEIC"), "image/heic");
  assert.equal(rawUploadType("image/gif", "a.gif"), null);
  assert.equal(rawUploadType("application/pdf", "a.jpg"), null);
  assert.equal(rawUploadType("", "noextension"), null);
});

test("/upload is private: headers, no analytics, no storage, not in the sitemap", () => {
  const headers = Object.fromEntries(uploadPageHeaders().map(({ key, value }) => [key, value]));
  assert.equal(headers["Cache-Control"], "no-store");
  assert.equal(headers["Referrer-Policy"], "no-referrer");
  assert.equal(headers["X-Content-Type-Options"], "nosniff");
  assert.equal(headers["X-Robots-Tag"], "noindex, nofollow");
  const connect = headers["Content-Security-Policy"].split("; ").find((part) => part.startsWith("connect-src"));
  assert.equal(connect, `connect-src ${new URL(UPLOAD_ENDPOINT).origin}`);

  assert.equal(isUploadPath("/upload"), true);
  assert.equal(isUploadPath("/uploads"), false);
  for (const file of ["components/Analytics.tsx", "components/AhrefsAnalytics.tsx"]) {
    assert.match(read(file), /isUploadPath\(pathname\)\) return;/, file);
  }
  for (const file of ["app/upload/upload-screen.tsx", "app/upload/prepare-photo.ts", "app/upload/page.tsx"]) {
    assert.doesNotMatch(read(file), /localStorage|sessionStorage|document\.cookie|console\.|posthog/i, file);
  }
  assert.doesNotMatch(read("app/upload/upload-screen.tsx"), /capture=/);
  assert.doesNotMatch(read("app/sitemap.ts"), /\/upload/);
});
