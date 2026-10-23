"use client";

import { useEffect, useLayoutEffect, useRef } from "react";

const DEFAULT_MIN_INTERVAL_MS = 60_000;

export function useThrottledWindowFocus(
  callback: () => void,
  enabled = true,
  minIntervalMs = DEFAULT_MIN_INTERVAL_MS,
) {
  const callbackRef = useRef(callback);
  const lastRunRef = useRef(0);

  useLayoutEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!enabled) return;

    const handler = () => {
      const now = Date.now();
      if (now - lastRunRef.current < minIntervalMs) return;
      lastRunRef.current = now;
      callbackRef.current();
    };

    window.addEventListener("focus", handler);
    return () => window.removeEventListener("focus", handler);
  }, [enabled, minIntervalMs]);
}
