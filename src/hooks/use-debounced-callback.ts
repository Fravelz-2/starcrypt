"use client";

import { useCallback, useLayoutEffect, useRef } from "react";

export function useDebouncedCallback<T extends (...args: never[]) => void>(
  callback: T,
  delayMs: number,
): T {
  const callbackRef = useRef(callback);

  useLayoutEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestArgsRef = useRef<Parameters<T> | null>(null);

  useLayoutEffect(
    () => () => {
      const timerId = timerRef.current;
      if (timerId !== null) clearTimeout(timerId);
    },
    [],
  );

  return useCallback(
    (...args: Parameters<T>) => {
      latestArgsRef.current = args;
      if (timerRef.current !== null) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        if (latestArgsRef.current) {
          callbackRef.current(...latestArgsRef.current);
        }
      }, delayMs);
    },
    [delayMs],
  ) as T;
}
