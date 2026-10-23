"use client";

import { useCallback, useSyncExternalStore } from "react";

import { readJson, writeJson } from "@/lib/storage/local-store";

const listeners = new Map<string, Set<() => void>>();
const snapshotCache = new Map<string, { raw: string | null; value: unknown }>();

function subscribe(key: string, callback: () => void) {
  let set = listeners.get(key);
  if (!set) {
    set = new Set();
    listeners.set(key, set);
  }
  set.add(callback);
  return () => {
    set!.delete(callback);
  };
}

function emitChange(key: string) {
  listeners.get(key)?.forEach((listener) => listener());
}

function readRaw(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function getCachedSnapshot<T>(key: string, fallback: T): T {
  const raw = readRaw(key);
  const cached = snapshotCache.get(key);
  if (cached && cached.raw === raw) {
    return cached.value as T;
  }

  const value = raw === null ? fallback : readJson(key, fallback);
  snapshotCache.set(key, { raw, value });
  return value;
}

function cacheSnapshot(key: string, value: unknown) {
  snapshotCache.set(key, { raw: JSON.stringify(value), value });
}

export function useLocalStorageState<T>(key: string, fallback: T) {
  const value = useSyncExternalStore(
    (callback) => subscribe(key, callback),
    () => getCachedSnapshot(key, fallback),
    () => fallback,
  );

  const setValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      const current = getCachedSnapshot<T>(key, fallback);
      const resolved =
        typeof next === "function" ? (next as (prev: T) => T)(current) : next;
      writeJson(key, resolved);
      cacheSnapshot(key, resolved);
      emitChange(key);
    },
    [key, fallback],
  );

  return [value, setValue] as const;
}
