import type { NextConfig } from "next";
import {
  consentSecurityHeaders,
  legacyAfterFilesRewrites,
  legacyRedirects,
  mcpBeforeFilesRewrites,
} from "./lib/mcp-oauth.mjs";

const nextConfig: NextConfig = {
  // Preserve legacy static pages that live in /public
  async redirects() {
    return legacyRedirects();
  },
  async rewrites() {
    return {
      // OAuth/MCP proxy runs before the App Router page at /mcp. A browser GET
      // does not match the /mcp header rules, so the marketing page still renders.
      // Only the exact paths in mcpBeforeFilesRewrites are forwarded. There is
      // no /.well-known wildcard, so apple-app-site-association stays on this site.
      beforeFiles: mcpBeforeFilesRewrites(),
      afterFiles: legacyAfterFilesRewrites(),
    };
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
