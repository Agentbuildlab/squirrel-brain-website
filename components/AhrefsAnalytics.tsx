"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { isOAuthConsentPath } from "@/lib/oauth-consent.mjs";
import { isUploadPath } from "@/lib/upload-page.mjs";

// Ahrefs used to live in the root <head>, which also covered /oauth/consent.
// It is injected only for marketing pages so the consent document and the
// /upload page have no third-party script.
export default function AhrefsAnalytics() {
  const pathname = usePathname();

  useEffect(() => {
    if (isOAuthConsentPath(pathname) || isUploadPath(pathname)) return;
    if (document.querySelector("script[data-ahrefs-analytics]")) return;
    const script = document.createElement("script");
    script.src = "https://analytics.ahrefs.com/analytics.js";
    script.async = true;
    script.dataset.key = "qMxQHfN/LN3Zxqa/QVGzKQ";
    script.dataset.ahrefsAnalytics = "1";
    document.head.appendChild(script);
  }, [pathname]);

  return null;
}
