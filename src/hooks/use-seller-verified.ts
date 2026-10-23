"use client";

import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";

import { useAuth } from "@/contexts/auth-context";
import { getDb } from "@/lib/firebase/client";
import { isFirebaseConfigured } from "@/lib/firebase/enabled";
import { resolveUserSellerId } from "@/lib/marketplace/resolve-user-seller-id";

export function useSellerVerified(): boolean | null {
  const { user } = useAuth();
  const sellerId = user ? resolveUserSellerId(user) : undefined;
  const configured = isFirebaseConfigured();
  const [firestoreVerified, setFirestoreVerified] = useState<boolean | null>(null);

  useEffect(() => {
    if (!configured || !sellerId) return;

    let cancelled = false;
    let unsub: (() => void) | undefined;

    void getDb().then((db) => {
      if (cancelled) return;
      unsub = onSnapshot(doc(db, "sellers", sellerId), (snap) => {
        setFirestoreVerified(snap.exists() ? Boolean(snap.data()?.verified) : false);
      });
    });

    return () => {
      cancelled = true;
      unsub?.();
    };
  }, [configured, sellerId]);

  if (!configured) return true;
  if (!sellerId) return false;
  return firestoreVerified;
}

export function useCanSellerPublish(): boolean {
  const verified = useSellerVerified();
  if (!isFirebaseConfigured()) return true;
  return verified === true;
}
