import { readJson, writeJson } from "@/lib/storage/local-store";

export type CookieConsentValue = "accepted" | "rejected" | null;

const CONSENT_KEY = "starcrypt:cookie-consent";

export function readCookieConsent(): CookieConsentValue {
  const value = readJson<string | null>(CONSENT_KEY, null);
  if (value === "accepted" || value === "rejected") return value;
  return null;
}

export function writeCookieConsent(value: "accepted" | "rejected"): void {
  writeJson(CONSENT_KEY, value);
}

export function hasAnalyticsConsent(): boolean {
  return readCookieConsent() === "accepted";
}
