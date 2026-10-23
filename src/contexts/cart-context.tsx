"use client";

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useEffectEvent,
  useMemo,
  useState,
} from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";

import { useAuth } from "@/contexts/auth-context";
import { useDebouncedCallback } from "@/hooks/use-debounced-callback";
import { useThrottledWindowFocus } from "@/hooks/use-throttled-window-focus";
import { useLocalStorageState } from "@/hooks/use-local-storage-state";
import { getDb } from "@/lib/firebase/client";
import { isFirebaseConfigured } from "@/lib/firebase/enabled";
import { trackEvent } from "@/lib/analytics/events";
import { STORAGE_KEYS } from "@/lib/storage/local-store";
import { mergeCartItems, normalizeCartItems } from "@/lib/cart/cart-utils";
import type { CartItem } from "@/types/marketplace";

type CartContextValue = {
  items: CartItem[];
  count: number;
  addItem: (listingId: string, quantity?: number) => void;
  removeItem: (listingId: string) => void;
  updateQuantity: (listingId: string, quantity: number) => void;
  clearCart: () => void;
  hasItem: (listingId: string) => boolean;
};

const CartContext = createContext<CartContextValue | null>(null);
const EMPTY_CART: CartItem[] = [];
const CART_SYNC_DEBOUNCE_MS = 600;

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useLocalStorageState<CartItem[]>(
    STORAGE_KEYS.cart,
    EMPTY_CART,
  );
  const [validListingIds, setValidListingIds] = useState<Set<string> | null>(null);
  const uid = user?.firebaseUid;
  const firebaseEnabled = isFirebaseConfigured();

  const syncRemoteImmediate = useCallback(
    async (next: CartItem[]) => {
      if (!firebaseEnabled || !uid) return;
      try {
        const db = await getDb();
        await setDoc(doc(db, "carts", uid), { items: next }, { merge: true });
      } catch {
        // Firestore opcional: el carrito sigue en localStorage
      }
    },
    [firebaseEnabled, uid],
  );

  const syncRemote = useDebouncedCallback(syncRemoteImmediate, CART_SYNC_DEBOUNCE_MS);

  const loadRemoteCart = useCallback(async () => {
    if (!firebaseEnabled || !uid) return;

    try {
      const db = await getDb();
      const snap = await getDoc(doc(db, "carts", uid));
      const remote = normalizeCartItems(snap.data()?.items);
      setItems((local) => {
        const merged = mergeCartItems(local, remote);
        const sameLength = merged.length === local.length;
        const sameItems =
          sameLength &&
          merged.every((item) => {
            const match = local.find((l) => l.listingId === item.listingId);
            return match?.quantity === item.quantity;
          });
        return sameItems ? local : merged;
      });
    } catch {
      // Sin permisos o sin red: mantener carrito local
    }
  }, [firebaseEnabled, setItems, uid]);

  useEffect(() => {
    queueMicrotask(() => {
      void loadRemoteCart();
    });
  }, [loadRemoteCart]);

  useThrottledWindowFocus(
    () => {
      void loadRemoteCart();
    },
    Boolean(firebaseEnabled && uid),
  );

  const applyValidListingIds = useCallback(
    (ids: Set<string>) => {
      setValidListingIds((prev) => {
        if (prev && prev.size === ids.size && [...ids].every((id) => prev.has(id))) {
          return prev;
        }
        return ids;
      });
      setItems((prev) => {
        const next = normalizeCartItems(prev).filter((item) => ids.has(item.listingId));
        const unchanged =
          next.length === prev.length &&
          next.every(
            (item, index) =>
              item.listingId === prev[index]?.listingId &&
              item.quantity === prev[index]?.quantity,
          );
        if (unchanged) return prev;
        syncRemote(next);
        return next;
      });
    },
    [setItems, syncRemote],
  );

  const loadValidListingIds = useCallback(async () => {
    try {
      const res = await fetch("/api/listings/browsable-ids");
      if (!res.ok) return;
      const data = (await res.json()) as { ids?: string[] };
      if (!data.ids) return;
      applyValidListingIds(new Set(data.ids));
    } catch {
      // Sin red: mantener items visibles sin filtrar por catálogo
    }
  }, [applyValidListingIds]);

  const syncValidListingIds = useEffectEvent(() => {
    void loadValidListingIds();
  });

  const cartItemCount = useMemo(() => normalizeCartItems(items).length, [items]);

  useEffect(() => {
    if (cartItemCount === 0) return;
    queueMicrotask(() => {
      syncValidListingIds();
    });
  }, [cartItemCount]);

  const updateCart = useCallback(
    (updater: (prev: CartItem[]) => CartItem[]) => {
      setItems((prev) => {
        const safePrev = normalizeCartItems(prev);
        const next = normalizeCartItems(updater(safePrev));
        syncRemote(next);
        return next;
      });
    },
    [setItems, syncRemote],
  );

  const addItem = useCallback(
    (listingId: string, quantity = 1) => {
      updateCart((prev) => {
        const existing = prev.find((item) => item.listingId === listingId);
        if (existing) {
          return prev.map((item) =>
            item.listingId === listingId
              ? { ...item, quantity: item.quantity + quantity }
              : item,
          );
        }
        return [...prev, { listingId, quantity }];
      });
      trackEvent("add_to_cart", { listingId });
    },
    [updateCart],
  );

  const removeItem = useCallback(
    (listingId: string) => {
      updateCart((prev) => prev.filter((item) => item.listingId !== listingId));
    },
    [updateCart],
  );

  const updateQuantity = useCallback(
    (listingId: string, quantity: number) => {
      updateCart((prev) =>
        quantity <= 0
          ? prev.filter((item) => item.listingId !== listingId)
          : prev.map((item) =>
              item.listingId === listingId ? { ...item, quantity } : item,
            ),
      );
    },
    [updateCart],
  );

  const clearCart = useCallback(() => {
    updateCart(() => []);
  }, [updateCart]);

  const safeItems = useMemo(() => normalizeCartItems(items), [items]);

  const visibleItems = useMemo(() => {
    if (!validListingIds) return safeItems;
    return safeItems.filter((item) => validListingIds.has(item.listingId));
  }, [safeItems, validListingIds]);

  const hasItem = useCallback(
    (listingId: string) => visibleItems.some((item) => item.listingId === listingId),
    [visibleItems],
  );

  const count = useMemo(
    () => visibleItems.reduce((sum, item) => sum + item.quantity, 0),
    [visibleItems],
  );

  const value = useMemo(
    () => ({
      items: visibleItems,
      count,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      hasItem,
    }),
    [visibleItems, count, addItem, removeItem, updateQuantity, clearCart, hasItem],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = use(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
