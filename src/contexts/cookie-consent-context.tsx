"use client";

import { createContext, use, useCallback, useEffect, useMemo, useState } from "react";

import {
  readCookieConsent,
  writeCookieConsent,
  type CookieConsentValue,
} from "@/lib/legal/cookie-consent";

type CookieConsentContextValue = {
  consent: CookieConsentValue;
  hasAnalyticsConsent: boolean;
  acceptAnalytics: () => void;
  rejectAnalytics: () => void;
  showBanner: boolean;
};

const CookieConsentContext = createContext<CookieConsentContextValue | null>(null);

export function CookieConsentProvider({ children }: { children: React.ReactNode }) {
  const [consent, setConsent] = useState<CookieConsentValue>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (cancelled) return;
      setConsent(readCookieConsent());
      setHydrated(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const acceptAnalytics = useCallback(() => {
    writeCookieConsent("accepted");
    setConsent("accepted");
  }, []);

  const rejectAnalytics = useCallback(() => {
    writeCookieConsent("rejected");
    setConsent("rejected");
  }, []);

  const value = useMemo(
    () => ({
      consent,
      hasAnalyticsConsent: consent === "accepted",
      acceptAnalytics,
      rejectAnalytics,
      showBanner: hydrated && consent === null,
    }),
    [consent, acceptAnalytics, rejectAnalytics, hydrated],
  );

  return (
    <CookieConsentContext.Provider value={value}>
      {children}
    </CookieConsentContext.Provider>
  );
}

export function useCookieConsent() {
  const ctx = use(CookieConsentContext);
  if (!ctx) {
    throw new Error("useCookieConsent must be used within CookieConsentProvider");
  }
  return ctx;
}
