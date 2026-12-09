import type { NextConfig } from "next";
import {
  consentSecurityHeaders,
  legacyAfterFilesRewrites,
  legacyRedirects,
} from "./lib/mcp-oauth.mjs";

const nextConfig: NextConfig = {
  // Preserve legacy static pages that live in /public.
  // OAuth/MCP forwarding lives in proxy.ts so it can set x-sb-oauth-proxy and
  // replace x-forwarded-for. next.config rewrites cannot add request headers.
  async redirects() {
    return legacyRedirects();
  },
  async rewrites() {
    return legacyAfterFilesRewrites();
  },
  async headers() {
    return [
      {
        source: "/oauth/consent",
        headers: consentSecurityHeaders(),
      },
    ];
  },
};

export default nextConfig;
