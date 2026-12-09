# Squirrel Brain website

## MCP OAuth proxy

`MCP_OAUTH_PROXY_SECRET` is read by `proxy.ts` and by `/api/oauth/consent`, and sent as the `x-sb-oauth-proxy` request header on the proxied OAuth and MCP paths. The mcp-server function trusts `x-forwarded-for` only when that header equals this secret. Set the same value on the website and on the function. Do not commit it. An empty value, or one shorter than 32 characters, is treated as unset.

When the variable is unset, those proxied requests send neither `x-sb-oauth-proxy` nor `x-forwarded-for`. A caller-supplied `x-sb-oauth-proxy` is always removed. The forwarded client IP comes from `request.ip` or Vercel's `x-real-ip`, not from a caller-supplied `x-forwarded-for`. Vercel overwrites `X-Forwarded-For` on the way in ([request headers](https://vercel.com/docs/headers/request-headers)).
