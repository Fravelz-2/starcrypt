"use client";

import { track } from "@vercel/analytics";
import { logEvent } from "firebase/analytics";
import { getAnalytics, isSupported } from "firebase/analytics";

import { hasAnalyticsConsent } from "@/lib/legal/cookie-consent";
import { isFirebaseConfigured } from "@/lib/firebase/enabled";

export type AnalyticsEvent =
  | "sign_up"
  | "sign_in"
  | "listing_created"
  | "add_to_cart"
  | "checkout_started"
  | "payment_succeeded"
  | "escrow_deposited"
  | "payout_requested";

let analyticsInit = false;

async function getFirebaseAnalytics() {
  if (!hasAnalyticsConsent()) return null;
  if (!isFirebaseConfigured()) return null;
  if (analyticsInit) return null;
  const supported = await isSupported();
  if (!supported) return null;
  try {
    const { getApps, initializeApp } = await import("firebase/app");
    const { getFirebaseConfig } = await import("@/lib/firebase/config");
    const app = getApps().length ? getApps()[0]! : initializeApp(getFirebaseConfig());
    analyticsInit = true;
    return getAnalytics(app);
  } catch {
    return null;
  }
}

export function trackEvent(
  event: AnalyticsEvent,
  properties?: Record<string, string | number | boolean>,
) {
  if (!hasAnalyticsConsent()) return;
  track(event, properties);
  void getFirebaseAnalytics().then((analytics) => {
    if (analytics) logEvent(analytics, event as string, properties);
  });
}
