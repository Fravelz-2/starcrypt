"use client";

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { useAuth } from "@/contexts/auth-context";
import { useLocalStorageState } from "@/hooks/use-local-storage-state";
import {
  DEFAULT_DISPLAY_PREFERENCES,
  normalizeDisplayPreferences,
} from "@/lib/marketplace/currency-defaults";
import {
  fetchDisplayPreferences,
  fetchFxRatesClient,
  updateDisplayPreferences,
} from "@/lib/marketplace/display-preferences-api";
import { FALLBACK_FX_RATES, type FxRates } from "@/lib/fx/rates";
import { isFirebaseConfigured } from "@/lib/firebase/enabled";
import { STORAGE_KEYS } from "@/lib/storage/local-store";
import type { UserDisplayPreferences } from "@/types/user";

type PreferencesContextValue = {
  preferences: UserDisplayPreferences;
  rates: FxRates;
  ratesReady: boolean;
  updatePreferences: (patch: Partial<UserDisplayPreferences>) => Promise<void>;
};

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const { user, refreshProfile } = useAuth();
  const firebaseEnabled = isFirebaseConfigured();
  const [localPreferences, setLocalPreferences] =
    useLocalStorageState<UserDisplayPreferences>(
      STORAGE_KEYS.preferences,
      DEFAULT_DISPLAY_PREFERENCES,
    );
  const [remotePreferences, setRemotePreferences] =
    useState<UserDisplayPreferences | null>(null);
  const [rates, setRates] = useState<FxRates>(FALLBACK_FX_RATES);
  const [ratesReady, setRatesReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void fetchFxRatesClient().then((next) => {
      if (cancelled) return;
      if (next) setRates(next);
      setRatesReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!firebaseEnabled || !user?.firebaseUid) {
      queueMicrotask(() => setRemotePreferences(null));
      return;
    }

    let cancelled = false;
    void fetchDisplayPreferences().then((next) => {
      if (cancelled || !next) return;
      setRemotePreferences(normalizeDisplayPreferences(next));
    });

    return () => {
      cancelled = true;
    };
  }, [firebaseEnabled, user?.firebaseUid, user?.preferences]);

  const preferences = useMemo(() => {
    if (firebaseEnabled && user) {
      const fromUser = user.preferences
        ? normalizeDisplayPreferences(user.preferences)
        : null;
      return fromUser ?? remotePreferences ?? localPreferences;
    }
    return normalizeDisplayPreferences(localPreferences);
  }, [firebaseEnabled, localPreferences, remotePreferences, user]);

  const updatePreferences = useCallback(
    async (patch: Partial<UserDisplayPreferences>) => {
      const next = normalizeDisplayPreferences({ ...preferences, ...patch });

      if (firebaseEnabled && user?.firebaseUid) {
        const saved = await updateDisplayPreferences(patch);
        setRemotePreferences(saved);
        setLocalPreferences(saved);
        await refreshProfile();
        return;
      }

      setLocalPreferences(next);
    },
    [
      firebaseEnabled,
      preferences,
      refreshProfile,
      setLocalPreferences,
      user?.firebaseUid,
    ],
  );

  const value = useMemo(
    () => ({
      preferences,
      rates,
      ratesReady,
      updatePreferences,
    }),
    [preferences, rates, ratesReady, updatePreferences],
  );

  return (
    <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
  );
}

export function useDisplayPreferences() {
  const ctx = use(PreferencesContext);
  if (!ctx) {
    throw new Error("useDisplayPreferences must be used within PreferencesProvider");
  }
  return ctx;
}
