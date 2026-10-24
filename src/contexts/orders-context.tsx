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
import { canSell } from "@/lib/auth/roles";
import { useLocalStorageState } from "@/hooks/use-local-storage-state";
import { fetchApi } from "@/lib/api/fetch-json";
import { getDb } from "@/lib/firebase/client";
import { isFirebaseConfigured } from "@/lib/firebase/enabled";
import { ordersRemoteReducer } from "@/lib/orders/orders-remote-state";
import { resolveTrackedData } from "@/lib/storage/resolve-tracked-data";
import { STORAGE_KEYS } from "@/lib/storage/local-store";
import type { CreateOrderInput, Order, OrderStatus } from "@/types/order";

type OrdersContextValue = {
  orders: Order[];
  isLoading: boolean;
  createOrder: (input: CreateOrderInput, buyerId: string) => Promise<Order>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  getBuyerOrders: (buyerId: string) => Order[];
  getSellerOrders: (sellerId: string) => Order[];
};

const OrdersContext = createContext<OrdersContextValue | null>(null);

export function OrdersProvider({ children }: { children: React.ReactNode }) {
  const { user, hasPermission, permissionsLoaded } = useAuth();
  const firebaseEnabled = isFirebaseConfigured();
  const [localOrders, setLocalOrders] = useLocalStorageState<Order[]>(
    STORAGE_KEYS.orders,
    [],
  );
  const [remoteState, dispatchRemote] = useReducer(ordersRemoteReducer, {
    orders: [],
    ready: false,
  });
  const [remoteFailed, setRemoteFailed] = useState(false);
  const loadGenerationRef = useRef(0);

  const trackRemote = firebaseEnabled && Boolean(user?.firebaseUid);

  const loadRemoteOrders = useCallback(async () => {
    if (!trackRemote || !user?.firebaseUid) {
      dispatchRemote({ type: "reset" });
      setRemoteFailed(false);
      return;
    }

    const generation = ++loadGenerationRef.current;
    dispatchRemote({ type: "reset" });
    setRemoteFailed(false);

    const uid = user.firebaseUid;
    const sellerId = user.sellerId;
    const includeSellerOrders = Boolean(
      sellerId &&
      (hasPermission("marketplace.sell") || (!permissionsLoaded && canSell(user))),
    );

    try {
      if (generation !== loadGenerationRef.current) return;
      const db = await getDb();

      const [buyerSnap, sellerSnap] = await Promise.all([
        getDocs(query(collection(db, "orders"), where("buyerId", "==", uid))),
        includeSellerOrders && sellerId
          ? getDocs(query(collection(db, "orders"), where("sellerId", "==", sellerId)))
          : Promise.resolve(null),
      ]);
      if (generation !== loadGenerationRef.current) return;

      const buyerOrders = buyerSnap.docs.map(
        (d) => ({ id: d.id, ...d.data() }) as Order,
      );
      dispatchRemote({ type: "mergeBuyer", buyerOrders, sellerId });

      if (sellerSnap) {
        const sellerOrders = sellerSnap.docs.map(
          (d) => ({ id: d.id, ...d.data() }) as Order,
        );
        dispatchRemote({ type: "mergeSeller", sellerOrders, buyerId: uid });
      }
    } catch {
      if (generation === loadGenerationRef.current) {
        setRemoteFailed(true);
        dispatchRemote({ type: "reset" });
      }
    }
  }, [trackRemote, user, hasPermission, permissionsLoaded]);

  useEffect(() => {
    queueMicrotask(() => {
      void loadRemoteOrders();
    });
  }, [loadRemoteOrders]);

  useThrottledWindowFocus(() => {
    void loadRemoteOrders();
  }, trackRemote);

  useEffect(() => {
    function onRefresh() {
      void loadRemoteOrders();
    }
    window.addEventListener("starcrypt:orders-refresh", onRefresh);
    return () => window.removeEventListener("starcrypt:orders-refresh", onRefresh);
  }, [loadRemoteOrders]);

  const orders = useMemo(
    () =>
      firebaseEnabled
        ? resolveTrackedData({
            trackRemote,
            local: localOrders,
            remote: remoteState.orders,
            ready: remoteState.ready,
            failed: remoteFailed,
          })
        : [],
    [
      firebaseEnabled,
      trackRemote,
      localOrders,
      remoteState.orders,
      remoteState.ready,
      remoteFailed,
    ],
  );
  const isLoading = trackRemote && !remoteState.ready && !remoteFailed;

  const createOrder = useCallback(
    async (input: CreateOrderInput, buyerId: string): Promise<Order> => {
      if (!firebaseEnabled || !user?.firebaseUid) {
        throw new Error("Firebase no está configurado.");
      }

      if (input.paymentType !== "crypto") {
        throw new Error("Las órdenes fiat deben crearse vía checkout");
      }
      const result = await fetchApi<{ order: Order }>("/api/orders", {
        method: "POST",
        body: JSON.stringify({ order: input }),
      });
      if (!result.ok) throw new Error(result.error);
      void loadRemoteOrders();
      return result.data.order;
    },
    [firebaseEnabled, loadRemoteOrders, user?.firebaseUid],
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus) => {
      if (!firebaseEnabled || !user?.firebaseUid) {
        throw new Error("Firebase no está configurado.");
      }

      const result = await fetchApi<{ ok: boolean }>(`/api/orders/${orderId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      if (!result.ok) throw new Error(result.error);
      void loadRemoteOrders();
    },
    [firebaseEnabled, loadRemoteOrders, user?.firebaseUid],
  );

  const getBuyerOrders = useCallback(
    (buyerId: string) => orders.filter((order) => order.buyerId === buyerId),
    [orders],
  );

  const getSellerOrders = useCallback(
    (sellerId: string) => orders.filter((order) => order.sellerId === sellerId),
    [orders],
  );

  const value = useMemo(
    () => ({
      orders,
      isLoading,
      createOrder,
      updateOrderStatus,
      getBuyerOrders,
      getSellerOrders,
    }),
    [
      orders,
      isLoading,
      createOrder,
      updateOrderStatus,
      getBuyerOrders,
      getSellerOrders,
    ],
  );

  return <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>;
}

export function useOrders() {
  const ctx = use(OrdersContext);
  if (!ctx) throw new Error("useOrders must be used within OrdersProvider");
  return ctx;
}
