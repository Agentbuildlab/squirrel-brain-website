#!/usr/bin/env bash
# Probe the public OAuth/MCP origin. Usage: scripts/verify-g2.sh <base-url>
set -u

if [ "${1:-}" = "" ]; then
  echo "usage: scripts/verify-g2.sh <base-url>" >&2
  exit 2
fi

BASE="${1%/}"
case "$BASE" in
  http://*|https://*) ;;
  *)
    echo "base-url must start with http:// or https://" >&2
    exit 2
    ;;
esac

ORIGIN="https://squirrelbrainapp.com"
fail=0
tmpdir="$(mktemp -d)"
trap 'rm -rf "$tmpdir"' EXIT

ok() { printf 'PASS %s\n' "$1"; }
bad() { printf 'FAIL %s\n' "$1"; fail=$((fail + 1)); }

fetch() {
  local name="$1"
  shift
  curl -sS -D "$tmpdir/$name.headers" -o "$tmpdir/$name.body" "$@"
  printf '%s' "$(awk 'BEGIN{c=""} /^HTTP/{c=$2} END{print c}' "$tmpdir/$name.headers")"
}

header_value() {
  local file="$1"
  local name="$2"
  awk -v name="$name" 'BEGIN{IGNORECASE=1} tolower($0) ~ "^" tolower(name) ":" { sub(/^[^:]+:[[:space:]]*/, ""); sub(/\r$/, ""); print; exit }' "$file"
}

echo "verify-g2 $BASE"
echo "note: x-sb-oauth-proxy is not echoed; this script checks routing. A caller-supplied marker must not change the response into site HTML."

forge_status="$(fetch forge "$BASE/authorize" -H "x-sb-oauth-proxy: forged-marker" -H "x-forwarded-for: 1.2.3.4")"
forge_type="$(header_value "$tmpdir/forge.headers" content-type)"
if ! grep -q 'forged-marker' "$tmpdir/forge.body" \
  && ! grep -qi '<html' "$tmpdir/forge.body" \
  && { [ "$forge_status" = "405" ] || printf '%s' "$forge_type" | grep -qi 'application/json'; }; then
  ok "caller-supplied x-sb-oauth-proxy and x-forwarded-for are not reflected on /authorize (status $forge_status)"
else
  bad "forged proxy headers changed /authorize (status $forge_status, type ${forge_type:-none})"
  echo "    body: $(head -c 220 "$tmpdir/forge.body" | tr '\n' ' ')"
fi

real_status="$(fetch realip "$BASE/authorize" -H "x-real-ip: 203.0.113.99" -H "x-forwarded-for: 198.51.100.8")"
real_type="$(header_value "$tmpdir/realip.headers" content-type)"
real_mw="$(header_value "$tmpdir/realip.headers" x-middleware-rewrite)"
real_marker="$(header_value "$tmpdir/realip.headers" x-sb-oauth-proxy)"
if ! grep -q '203.0.113.99' "$tmpdir/realip.body" \
  && ! grep -qi '<html' "$tmpdir/realip.body" \
  && [ -z "$real_mw" ] && [ -z "$real_marker" ] \
  && { [ "$real_status" = "405" ] || printf '%s' "$real_type" | grep -qi 'application/json'; }; then
  ok "forged x-real-ip is not reflected and proxy headers are not echoed (status $real_status)"
else
  bad "forged x-real-ip changed /authorize (status $real_status, type ${real_type:-none}, middleware ${real_mw:-none}, marker ${real_marker:-none})"
  echo "    body: $(head -c 220 "$tmpdir/realip.body" | tr '\n' ' ')"
fi

for path in \
  /.well-known/oauth-protected-resource \
  /.well-known/oauth-protected-resource/mcp \
  /.well-known/oauth-authorization-server
do
  name="wk$(echo "$path" | tr '/.' '__')"
  status="$(fetch "$name" "$BASE$path")"
  detail="$(python3 - "$tmpdir/$name.body" "$path" "$status" "$ORIGIN" <<'PY'
import json, sys
body_path, path, status, origin = sys.argv[1:]
raw = open(body_path, "rb").read()
try:
    doc = json.loads(raw)
except Exception:
    print(f"not-json status={status} body={raw[:180]!r}")
    sys.exit(1)
if status != "200":
    print(f"status={status} body={raw[:180]!r}")
    sys.exit(1)
if path.endswith("oauth-authorization-server"):
    if doc.get("issuer") != origin:
        print(f"issuer={doc.get('issuer')!r}")
        sys.exit(1)
else:
    resource = doc.get("resource")
    if not isinstance(resource, str) or not resource.startswith(origin):
        print(f"resource={resource!r}")
        sys.exit(1)
servers = doc.get("authorization_servers")
if servers is not None and not all(isinstance(item, str) and item.startswith(origin) for item in servers):
    print(f"authorization_servers={servers!r}")
    sys.exit(1)
PY
)"
  py_status=$?
  if [ "$py_status" -eq 0 ]; then
    ok "$path is 200 JSON using $ORIGIN"
  else
    bad "$path expected 200 JSON whose issuer/resource uses $ORIGIN (status $status)"
    echo "    $detail"
    echo "    body: $(head -c 220 "$tmpdir/$name.body" | tr '\n' ' ')"
  fi
done

aasa_status="$(fetch aasa "$BASE/.well-known/apple-app-site-association")"
aasa_type="$(header_value "$tmpdir/aasa.headers" content-type)"
if [ "$aasa_status" = "404" ] && printf '%s' "$aasa_type" | grep -qi 'text/html' \
  && ! grep -q 'authorization_endpoint' "$tmpdir/aasa.body" \
  && ! grep -q 'Method Not Allowed. Squirrel Brain MCP Server' "$tmpdir/aasa.body"; then
  ok "/.well-known/apple-app-site-association is still the site 404, not the OAuth function"
else
  bad "/.well-known/apple-app-site-association changed (status $aasa_status, type ${aasa_type:-none})"
fi

browser_status="$(fetch browser "$BASE/mcp" -H "Accept: text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8")"
browser_type="$(header_value "$tmpdir/browser.headers" content-type)"
if [ "$browser_status" = "200" ] && printf '%s' "$browser_type" | grep -qi 'text/html' \
  && grep -q 'The MCP memory' "$tmpdir/browser.body"; then
  ok "browser GET /mcp returns the marketing HTML"
else
  bad "browser GET /mcp expected marketing HTML (status $browser_status, type ${browser_type:-none})"
fi

post_status="$(fetch postmcp -X POST "$BASE/mcp" \
  -H "content-type: application/json" \
  -H "accept: application/json, text/event-stream" \
  --data '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}')"
post_type="$(header_value "$tmpdir/postmcp.headers" content-type)"
if printf '%s' "$post_type" | grep -qi 'application/json' \
  && ! grep -qi '<html' "$tmpdir/postmcp.body" \
  && python3 -c 'import json,sys; json.load(open(sys.argv[1]))' "$tmpdir/postmcp.body"; then
  ok "POST /mcp with JSON returns the function JSON (status $post_status), not HTML"
else
  bad "POST /mcp expected function JSON-RPC/401, not HTML (status $post_status, type ${post_type:-none})"
  echo "    body: $(head -c 220 "$tmpdir/postmcp.body" | tr '\n' ' ')"
fi

reg_status="$(fetch register -X POST "$BASE/register" \
  -H "content-type: application/json" \
  --data '{"client_name":"verify-g2","redirect_uris":["http://evil.example/callback"],"token_endpoint_auth_method":"none"}')"
reg_type="$(header_value "$tmpdir/register.headers" content-type)"
reg_error="$(python3 -c 'import json,sys
try:
    print(json.load(open(sys.argv[1])).get("error",""))
except Exception:
    print("")' "$tmpdir/register.body")"
if [ "$reg_status" = "400" ] && [ "$reg_error" = "invalid_redirect_uri" ] \
  && printf '%s' "$reg_type" | grep -qi 'application/json'; then
  ok "/register rejects a non-https, non-loopback redirect_uri"
else
  bad "/register expected 400 invalid_redirect_uri (status $reg_status, error ${reg_error:-none}, type ${reg_type:-none})"
  echo "    body: $(head -c 220 "$tmpdir/register.body" | tr '\n' ' ')"
fi

revoke_status="$(fetch revoke -X POST "$BASE/revoke" \
  -H "content-type: application/json" \
  -H "x-forwarded-for: 1.1.1.1" \
  -H "x-sb-oauth-proxy: evil.example" \
  --data '{"token":"not-a-token"}')"
revoke_type="$(header_value "$tmpdir/revoke.headers" content-type)"
if printf '%s' "$revoke_type" | grep -qi 'application/json' \
  && ! grep -qi '<html' "$tmpdir/revoke.body"; then
  ok "POST /revoke is proxied to the function (status $revoke_status), not site HTML"
else
  bad "POST /revoke expected function JSON, not HTML (status $revoke_status, type ${revoke_type:-none})"
  echo "    body: $(head -c 220 "$tmpdir/revoke.body" | tr '\n' ' ')"
fi

consent_status="$(fetch consent "$BASE/oauth/consent")"
csp="$(header_value "$tmpdir/consent.headers" content-security-policy)"
xfo="$(header_value "$tmpdir/consent.headers" x-frame-options)"
if [ "$consent_status" = "200" ] && printf '%s' "$csp" | grep -q "frame-ancestors 'none'" \
  && printf '%s' "$xfo" | grep -qi '^DENY$'; then
  ok "/oauth/consent sends frame-ancestors 'none' and X-Frame-Options: DENY"
else
  bad "/oauth/consent frame headers missing (status $consent_status, csp ${csp:-none}, xfo ${xfo:-none})"
fi

if grep -q 'analytics.ahrefs.com' "$tmpdir/consent.body" || grep -q 'posthog' "$tmpdir/consent.body"; then
  bad "/oauth/consent HTML includes a third-party analytics script"
else
  ok "/oauth/consent HTML has no Ahrefs or PostHog script"
fi

if [ "$fail" -eq 0 ]; then
  echo "verify-g2: all checks passed"
else
  echo "verify-g2: $fail check(s) failed"
fi
exit "$fail"
