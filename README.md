# Squirrel Brain website

## MCP OAuth proxy

`MCP_OAUTH_PROXY_SECRET` is read by `proxy.ts` and sent as the `x-sb-oauth-proxy` request header on the proxied OAuth and MCP paths. The mcp-server function trusts `x-forwarded-for` only when that header equals this secret. Set the same value on the website and on the function. Do not commit it.

When the variable is unset, those proxied requests send neither `x-sb-oauth-proxy` nor `x-forwarded-for`. A value supplied by the caller is always removed.
