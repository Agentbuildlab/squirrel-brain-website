# Squirrel Brain website

## MCP OAuth proxy

`MCP_OAUTH_PROXY_SECRET` is read by `proxy.ts` and by `/api/oauth/consent`, and sent as the `x-sb-oauth-proxy` request header on the proxied OAuth and MCP paths. The mcp-server function trusts `x-forwarded-for` only when that header equals this secret. Set the same value on the website and on the function. Do not commit it. An empty value, or one shorter than 32 characters, is treated as unset.

When the variable is unset, those proxied requests send neither `x-sb-oauth-proxy` nor `x-forwarded-for`. A caller-supplied `x-sb-oauth-proxy` is always removed. Cookie and `x-middleware-*` request headers are not forwarded, and those names plus `x-sb-oauth-proxy` are not returned to the browser.

The forwarded client IP is taken only when the process is running on Vercel (`VERCEL=1`). The source is `request.ip` if the runtime still sets it, then `x-vercel-forwarded-for`, then `x-real-ip`. Vercel overwrites incoming `X-Forwarded-For` and sets `x-real-ip` to that same visitor address ([request headers](https://vercel.com/docs/headers/request-headers)). Off Vercel a caller can forge `x-real-ip`, so it is ignored and no client IP is forwarded.
