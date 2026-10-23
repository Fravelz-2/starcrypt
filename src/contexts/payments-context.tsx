"use client";

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import { collection, getDocs, query, where } from "firebase/firestore";

import { useAuth } from "@/contexts/auth-context";
import { useThrottledWindowFocus } from "@/hooks/use-throttled-window-focus";
import { useLocalStorageState } from "@/hooks/use-local-storage-state";
import { getDb } from "@/lib/firebase/client";
import { isFirebaseConfigured } from "@/lib/firebase/enabled";
import { canBuy, canSell } from "@/lib/auth/roles";
import { getIdToken } from "@/lib/firebase/auth";
import { trackEvent } from "@/lib/analytics/events";
import {
  mergePaymentsById,
  paymentsRemoteReducer,
} from "@/lib/payments/payments-remote-state";
import { resolveTrackedData } from "@/lib/storage/resolve-tracked-data";
import type { FiatCurrency } from "@/data/fiat-currencies";
import type { FiatPayment, SellerPayout } from "@/types/payment";

type PaymentsContextValue = {
  payments: FiatPayment[];
  payouts: SellerPayout[];
  isLoading: boolean;
  addPayment: (payment: FiatPayment) => void;
  requestPayout: (
    sellerId: string,
    amount: number,
    currency: FiatCurrency,
  ) => Promise<SellerPayout>;
  getSellerBalance: (sellerId: string) => number;
  getSellerPayments: (sellerId: string, orderIds: string[]) => FiatPayment[];
};

const PaymentsContext = createContext<PaymentsContextValue | null>(null);

const PAYMENTS_KEY = "starcrypt:payments";
const PAYOUTS_KEY = "starcrypt:payouts";

export function PaymentsProvider({ children }: { children: React.ReactNode }) {
  const { user, hasPermission, permissionsLoaded } = useAuth();
  const firebaseEnabled = isFirebaseConfigured();
  const [localPayments, setLocalPayments] = useLocalStorageState<FiatPayment[]>(
    PAYMENTS_KEY,
    [],
  );
  const [localPayouts, setLocalPayouts] = useLocalStorageState<SellerPayout[]>(
    PAYOUTS_KEY,
    [],
  );
  const [remoteState, dispatchRemote] = useReducer(paymentsRemoteReducer, {
    buyerPayments: [],
    sellerPayments: [],
    remotePayouts: [],
    ready: false,
  });
  const [remoteFailed, setRemoteFailed] = useState(false);
  const loadGenerationRef = useRef(0);

  const trackRemote = firebaseEnabled && Boolean(user?.firebaseUid);

  const loadRemotePayments = useCallback(async () => {
    if (!trackRemote || !user?.firebaseUid) {
      dispatchRemote({ type: "clear" });
      setRemoteFailed(false);
      return;
    }

    const generation = ++loadGenerationRef.current;
    dispatchRemote({ type: "clear" });
    setRemoteFailed(false);

    const uid = user.firebaseUid;
    const sellerId = user.sellerId;
    const fetchBuyer =
      hasPermission("marketplace.buy") || (!permissionsLoaded && canBuy(user));
    const fetchSeller = Boolean(
      sellerId &&
      (hasPermission("marketplace.sell") || (!permissionsLoaded && canSell(user))),
    );
    if (!fetchBuyer && !fetchSeller) {
      dispatchRemote({ type: "clear" });
      return;
    }

    try {
      if (generation !== loadGenerationRef.current) return;
      const db = await getDb();

      const buyerSnapPromise = fetchBuyer
        ? getDocs(query(collection(db, "payments"), where("buyerId", "==", uid)))
        : null;
      const sellerBundlePromise =
        fetchSeller && sellerId
          ? Promise.all([
              getDocs(
                query(collection(db, "payments"), where("sellerId", "==", sellerId)),
              ),
              getDocs(
                query(collection(db, "payouts"), where("sellerId", "==", sellerId)),
              ),
            ])
          : null;

      const [buyerSnap, sellerBundle] = await Promise.all([
        buyerSnapPromise,
        sellerBundlePromise,
      ]);
      if (generation !== loadGenerationRef.current) return;

      if (buyerSnap) {
        dispatchRemote({
          type: "buyer",
          payments: buyerSnap.docs.map(
            (d) => ({ id: d.id, ...d.data() }) as FiatPayment,
          ),
        });
      }

      if (sellerBundle) {
        const [sellerSnap, payoutsSnap] = sellerBundle;
        dispatchRemote({
          type: "seller",
          payments: sellerSnap.docs.map(
            (d) => ({ id: d.id, ...d.data() }) as FiatPayment,
          ),
        });
        dispatchRemote({
          type: "payouts",
          payouts: payoutsSnap.docs.map(
            (d) => ({ id: d.id, ...d.data() }) as SellerPayout,
          ),
        });
      }
    } catch {
      if (generation === loadGenerationRef.current) {
        setRemoteFailed(true);
        dispatchRemote({ type: "clear" });
      }
    }
  }, [trackRemote, user, hasPermission, permissionsLoaded]);

  const remotePayments = useMemo(
    () => mergePaymentsById(remoteState.buyerPayments, remoteState.sellerPayments),
    [remoteState.buyerPayments, remoteState.sellerPayments],
  );

  const payments = useMemo(
    () =>
      firebaseEnabled
        ? resolveTrackedData({
            trackRemote,
            local: localPayments,
            remote: remotePayments,
            ready: remoteState.ready,
            failed: remoteFailed,
          })
        : [],
    [
      firebaseEnabled,
      trackRemote,
      localPayments,
      remotePayments,
      remoteState.ready,
      remoteFailed,
    ],
  );

  const payouts = useMemo(
    () =>
      firebaseEnabled
        ? resolveTrackedData({
            trackRemote,
            local: localPayouts,
            remote: remoteState.remotePayouts,
            ready: remoteState.ready,
            failed: remoteFailed,
          })
        : [],
    [
      firebaseEnabled,
      trackRemote,
      localPayouts,
      remoteState.remotePayouts,
      remoteState.ready,
      remoteFailed,
    ],
  );

  useEffect(() => {
    queueMicrotask(() => {
      void loadRemotePayments();
    });
  }, [loadRemotePayments]);

  useThrottledWindowFocus(() => {
    void loadRemotePayments();
  }, trackRemote);

  const isLoading = trackRemote && !remoteState.ready && !remoteFailed;

  const addPayment = useCallback((_payment: FiatPayment) => {
    throw new Error("Los pagos fiat deben registrarse vía checkout.");
  }, []);

  const requestPayout = useCallback(
    async (
      sellerId: string,
      amount: number,
      currency: FiatCurrency,
    ): Promise<SellerPayout> => {
      if (!firebaseEnabled || !user?.firebaseUid) {
        throw new Error("Firebase no está configurado.");
      }

      const token = await getIdToken();
      const res = await fetch("/api/payouts/request", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ amount, currency }),
      });
      if (!res.ok) throw new Error("No se pudo solicitar el retiro");
      const data = (await res.json()) as { payoutId: string };
      trackEvent("payout_requested", { amount, currency });
      void loadRemotePayments();
      return {
        id: data.payoutId,
        sellerId,
        amount,
        currency,
        method: "bank_transfer",
        status: "pending",
        createdAt: new Date().toISOString(),
      };
    },
    [firebaseEnabled, loadRemotePayments, user?.firebaseUid],
  );

  const getSellerPayments = useCallback(
    (sellerId: string, orderIds: string[]) =>
      payments.filter(
        (p) =>
          p.sellerId === sellerId &&
          orderIds.includes(p.orderId) &&
          p.status === "succeeded",
      ),
    [payments],
  );

  const getSellerBalance = useCallback(
    (sellerId: string) => {
      const paidOut = payouts
        .filter((p) => p.sellerId === sellerId)
        .reduce((sum, p) => sum + p.amount, 0);
      const earned = payments
        .filter((p) => p.sellerId === sellerId && p.status === "succeeded")
        .reduce((sum, p) => sum + p.sellerAmount, 0);
      return Math.max(0, earned - paidOut);
    },
    [payments, payouts],
  );

  const value = useMemo(
    () => ({
      payments,
      payouts,
      isLoading,
      addPayment,
      requestPayout,
      getSellerBalance,
      getSellerPayments,
    }),
    [
      payments,
      payouts,
      isLoading,
      addPayment,
      requestPayout,
      getSellerBalance,
      getSellerPayments,
    ],
  );

  return <PaymentsContext.Provider value={value}>{children}</PaymentsContext.Provider>;
}

export function usePayments() {
  const ctx = use(PaymentsContext);
  if (!ctx) throw new Error("usePayments must be used within PaymentsProvider");
  return ctx;
}
