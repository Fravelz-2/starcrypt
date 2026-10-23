"use client";

import { Analytics } from "@vercel/analytics/react";

import { useCookieConsent } from "@/contexts/cookie-consent-context";

export function ConditionalAnalytics() {
  const { hasAnalyticsConsent } = useCookieConsent();
  if (!hasAnalyticsConsent) return null;
  return <Analytics />;
}
