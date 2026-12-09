# Preview proof for the `ip_` rate-limit label

Run this against a Vercel preview of this site after the OAuth function is deployed. Do not run it against production. Do not commit a secret.

## Before any request

Set `MCP_OAUTH_PROXY_SECRET` to the same value on the website and on the mcp-server function. It must be at least 32 characters. If it is missing or different on either side, the function ignores `x-forwarded-for` and buckets every preview caller by the platform address of the website, so source A and source B share one label and this proof is meaningless.

The function also needs `RATE_LIMIT_IP_HMAC_KEY` (already required for per-IP limits). Without it there is no `ip_` label: the log line is `[rateLimit] mcp-oauth-register refused: ...` and every caller is refused together.

The label is `ip_` plus 16 hex characters: the first 8 bytes of HMAC-SHA256 of the trusted client IP. A 429 body is `{ "error": "rate_limited" }` and does not contain the label. Read `p_identifier` from the `check_rate_limit` call whose `p_bucket` is `mcp-oauth-register` (the rate-limit row, or the Postgres log of that RPC) at the time of the 429. The edge function does not print the label on an ordinary 429.

Registration allows 10 requests per source per 86400 seconds, then returns 429. These steps use that quota for two source addresses. A request reaches the limiter only when `redirect_uris` is an https or loopback URL. The preview must send `VERCEL=1` so the proxy supplies the visitor IP.

## Source A

From one network, send 11 registrations:

```bash
PREVIEW=https://your-preview.example
BODY='{"client_name":"ip-proof-a","redirect_uris":["https://example.com/cb"],"token_endpoint_auth_method":"none"}'
for i in 1 2 3 4 5 6 7 8 9 10 11; do
  curl -sS -D - -o /tmp/reg-a.body -X POST "$PREVIEW/register" \
    -H "content-type: application/json" \
    --data "$BODY"
  echo
done
```

The 11th response is status 429 and `"error":"rate_limited"`. Record that call's `ip_` label. Call it label A.

Immediately repeat one POST from the same machine with a forged address:

```bash
curl -sS -D - -o /tmp/reg-a-forged.body -X POST "$PREVIEW/register" \
  -H "content-type: application/json" \
  -H "x-real-ip: 203.0.113.99" \
  -H "x-forwarded-for: 198.51.100.8" \
  --data "$BODY"
```

That response is also 429. Its `ip_` label must equal label A. `203.0.113.99` and `198.51.100.8` must not appear as a new label. The proxy overwrites `x-forwarded-for` with the Vercel visitor address and does not trust a caller-forged `x-real-ip`.

## Source B

From a genuinely different egress (another network, not a forged header on source A), run the same 11 POSTs with `client_name` `ip-proof-b` and no forged IP headers. The 11th response is 429. Its `ip_` label must differ from label A.
