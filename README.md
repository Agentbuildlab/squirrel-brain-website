# Squirrel Brain website

## MCP OAuth proxy

`MCP_OAUTH_PROXY_SECRET` is read by `proxy.ts` and by `/api/oauth/consent`, and sent as the `x-sb-oauth-proxy` request header on the proxied OAuth and MCP paths. The mcp-server function trusts `x-forwarded-for` only when that header equals this secret. Set the same value on the website and on the function. Do not commit it. An empty value, or one shorter than 32 characters, is treated as unset.

When the variable is unset, those proxied requests send neither `x-sb-oauth-proxy` nor `x-forwarded-for`. A caller-supplied `x-sb-oauth-proxy` is always removed. Cookie and `x-middleware-*` request headers are not forwarded, and those names plus `x-sb-oauth-proxy` are not returned to the browser.

The forwarded client IP is taken only when the process is running on Vercel (`VERCEL=1`). `request.ip` is read only inside that gate, then `x-vercel-forwarded-for`, then `x-real-ip`. Vercel overwrites incoming `X-Forwarded-For` and sets `x-real-ip` to that same visitor address ([request headers](https://vercel.com/docs/headers/request-headers)). Off Vercel a caller can forge `x-real-ip`, so it is ignored and no client IP is forwarded.

`proxy.ts` calls `fetch` itself. It does not use `NextResponse.rewrite`. A rewrite attached `x-middleware-rewrite` to the browser response and exposed the function URL. `fetch` uses `redirect: "manual"`, so a 302 `Location` is returned unchanged instead of being followed on the server. The upstream body is passed through as a stream. `content-encoding`, `content-length`, and `transfer-encoding` are removed because `fetch` has already decoded the body. `Set-Cookie` is removed too: the function does not use cookies on this origin, and forwarding one would let the function host set a cookie on squirrelbrainapp.com.

The wait for upstream response headers is 25 seconds. If that elapses, the proxy returns `504` `{"error":"gateway_timeout"}` and does not include the function URL. The timer stops when the headers arrive, so an SSE body is not cut off. Outgoing requests also drop `transfer-encoding`, `keep-alive`, `upgrade`, and `te`.

The preview steps that compare `ip_` rate-limit labels are in `docs/verify-g2-preview.md`.
