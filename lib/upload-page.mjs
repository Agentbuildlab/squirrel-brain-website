// Helpers for /upload, the one-photo page an assistant links to when it cannot
// send the file itself (save_photo with user_upload in squirrel-brain).
// The link is /upload#t=<token>. The token travels only in the X-Upload-Token
// header: never in a URL, storage, a cookie, or a log.

const UPLOAD_ORIGIN = "https://geczbtsjfbvfukdzdemr.supabase.co";

export const UPLOAD_ENDPOINT = `${UPLOAD_ORIGIN}/functions/v1/mcp-server/user-upload`;

export const UPLOAD_MAX_BYTES = 5_242_880;

export function isUploadPath(pathname) {
  return pathname === "/upload" ||
    (typeof pathname === "string" && pathname.startsWith("/upload/"));
}

// 'unsafe-inline' is for Next's own inline scripts and the token script below.
// The page renders no text from the address or the server.
export function uploadPageHeaders() {
  return [
    { key: "Cache-Control", value: "no-store" },
    { key: "Referrer-Policy", value: "no-referrer" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Robots-Tag", value: "noindex, nofollow" },
    { key: "X-Frame-Options", value: "DENY" },
    {
      key: "Content-Security-Policy",
      value: [
        "default-src 'none'",
        "script-src 'self' 'unsafe-inline'",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' blob: data:",
        "font-src 'self'",
        "manifest-src 'self'",
        `connect-src ${UPLOAD_ORIGIN}`,
        "base-uri 'none'",
        "form-action 'none'",
        "frame-ancestors 'none'",
      ].join("; "),
    },
  ];
}

// Runs while the HTML is parsed, before Next starts. Next's router remembers
// the address it starts with and can write it back later, so stripping the
// token from a React effect would be too late. The token waits in this closure
// and can be taken once.
export const TAKE_TOKEN_SCRIPT = `(function(){
var hash=location.hash;
if(hash)history.replaceState(null,'','/upload');
window.__sbTakeUploadHash=function(){var h=hash;hash='';return h};
})()`;

// "" means there is no usable token, so the page never calls the server.
export function tokenFromHash(hash) {
  const match = /^#t=([\w-]{1,2048})$/.exec(typeof hash === "string" ? hash : "");
  return match ? match[1] : "";
}

const TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/heic", "image/heif"];
const TYPE_BY_EXTENSION = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  heic: "image/heic",
  heif: "image/heif",
};

// Content-Type for a file sent as it is. Browsers often leave the type of a
// .heic file empty, so fall back to the name. null means the server refuses it.
export function rawUploadType(type, name) {
  const declared = (type || "").toLowerCase();
  if (declared) return TYPES.includes(declared) ? declared : null;
  return TYPE_BY_EXTENSION[(name || "").toLowerCase().split(".").pop()] ?? null;
}

const END_STATUSES = ["uploaded", "already_used", "expired", "invalid", "failed"];
const SAME_LINK_STATUSES = ["incomplete", "too_large", "unsupported_type", "try_again"];

// What the page does with a reply. Anything outside the contract, such as a
// gateway error page, counts as try_again: the link may still be good.
export function nextStep(method, status) {
  if (END_STATUSES.includes(status)) return { end: status };
  if (method === "GET") return status === "waiting" ? { pick: null } : { recheck: true };
  return { pick: SAME_LINK_STATUSES.includes(status) ? status : "try_again" };
}
