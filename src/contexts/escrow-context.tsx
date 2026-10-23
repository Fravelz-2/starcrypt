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
import { escrowRemoteReducer } from "@/lib/escrow/escrow-remote-state";
import { resolveTrackedData } from "@/lib/storage/resolve-tracked-data";
import type { EscrowStatus, EscrowTransaction } from "@/types/escrow";

type EscrowContextValue = {
  escrows: EscrowTransaction[];
  isLoading: boolean;
  addEscrow: (escrow: EscrowTransaction) => Promise<EscrowTransaction>;
  updateEscrow: (id: string, patch: Partial<EscrowTransaction>) => Promise<void>;
  updateEscrowStatus: (id: string, status: EscrowStatus) => Promise<void>;
  getEscrowByOrder: (orderId: string) => EscrowTransaction | undefined;
  getBuyerEscrows: (buyerId: string) => EscrowTransaction[];
  getSellerEscrows: (sellerId: string) => EscrowTransaction[];
};

const EscrowContext = createContext<EscrowContextValue | null>(null);
const ESCROW_KEY = "starcrypt:escrows";

export function EscrowProvider({ children }: { children: React.ReactNode }) {
  const { user, hasPermission, permissionsLoaded } = useAuth();
  const firebaseEnabled = isFirebaseConfigured();
  const [localEscrows, setLocalEscrows] = useLocalStorageState<EscrowTransaction[]>(
    ESCROW_KEY,
    [],
  );
  const [remoteState, dispatchRemote] = useReducer(escrowRemoteReducer, {
    escrows: [],
    ready: false,
  });
  const [remoteFailed, setRemoteFailed] = useState(false);
  const loadGenerationRef = useRef(0);

  const trackRemote = firebaseEnabled && Boolean(user?.firebaseUid);

  const loadRemoteEscrows = useCallback(async () => {
    if (!trackRemote || !user?.firebaseUid) {
      dispatchRemote({ type: "reset" });
      setRemoteFailed(false);
      return;
    }

    const generation = ++loadGenerationRef.current;
    dispatchRemote({ type: "reset" });
    setRemoteFailed(false);

    const firebaseUid = user.firebaseUid;
    const sellerId = user.sellerId;
    const includeSellerEscrows = Boolean(
      sellerId &&
      (hasPermission("marketplace.sell") || (!permissionsLoaded && canSell(user))),
    );

    try {
      if (generation !== loadGenerationRef.current) return;
      const db = await getDb();

      const [buyerSnap, sellerSnap] = await Promise.all([
        getDocs(query(collection(db, "escrows"), where("buyerId", "==", firebaseUid))),
        includeSellerEscrows && sellerId
          ? getDocs(query(collection(db, "escrows"), where("sellerId", "==", sellerId)))
          : Promise.resolve(null),
      ]);
      if (generation !== loadGenerationRef.current) return;

      const buyerEscrows = buyerSnap.docs.map(
        (d) => ({ id: d.id, ...d.data() }) as EscrowTransaction,
      );
      dispatchRemote({ type: "mergeBuyer", buyerEscrows, sellerId });

      if (sellerSnap) {
        const sellerEscrows = sellerSnap.docs.map(
          (d) => ({ id: d.id, ...d.data() }) as EscrowTransaction,
        );
        dispatchRemote({
          type: "mergeSeller",
          sellerEscrows,
          buyerId: firebaseUid,
        });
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
      void loadRemoteEscrows();
    });
  }, [loadRemoteEscrows]);

  useThrottledWindowFocus(() => {
    void loadRemoteEscrows();
  }, trackRemote);

  const escrows = useMemo(
    () =>
      firebaseEnabled
        ? resolveTrackedData({
            trackRemote,
            local: localEscrows,
            remote: remoteState.escrows,
            ready: remoteState.ready,
            failed: remoteFailed,
          })
        : [],
    [
      firebaseEnabled,
      trackRemote,
      localEscrows,
      remoteState.escrows,
      remoteState.ready,
      remoteFailed,
    ],
  );
  const isLoading = trackRemote && !remoteState.ready && !remoteFailed;

  const addEscrow = useCallback(
    async (escrow: EscrowTransaction): Promise<EscrowTransaction> => {
      if (!firebaseEnabled || !user?.firebaseUid) {
        throw new Error("Firebase no está configurado.");
      }

      const result = await fetchApi<{ escrow: EscrowTransaction }>("/api/escrow", {
        method: "POST",
        body: JSON.stringify({
          orderId: escrow.orderId,
          amount: escrow.amount,
          symbol: escrow.symbol,
          depositAddress: escrow.depositAddress,
        }),
      });
      if (!result.ok) throw new Error(result.error);
      void loadRemoteEscrows();
      return result.data.escrow;
    },
    [firebaseEnabled, loadRemoteEscrows, user?.firebaseUid],
  );

  const updateEscrow = useCallback(
    async (id: string, patch: Partial<EscrowTransaction>) => {
      if (!firebaseEnabled || !user?.firebaseUid) {
        throw new Error("Firebase no está configurado.");
      }

      if (patch.status && Object.keys(patch).length === 1) {
        const result = await fetchApi<{ ok: boolean }>(`/api/escrow/${id}/status`, {
          method: "PATCH",
          body: JSON.stringify({ status: patch.status }),
        });
        if (!result.ok) throw new Error(result.error);
        void loadRemoteEscrows();
        return;
      }
      throw new Error("Actualización de escrow no permitida desde el cliente");
    },
    [firebaseEnabled, loadRemoteEscrows, user?.firebaseUid],
  );

  const updateEscrowStatus = useCallback(
    async (id: string, status: EscrowStatus) => {
      await updateEscrow(id, { status });
    },
    [updateEscrow],
  );

  const getEscrowByOrder = useCallback(
    (orderId: string) => escrows.find((e) => e.orderId === orderId),
    [escrows],
  );

  const getBuyerEscrows = useCallback(
    (buyerId: string) => escrows.filter((e) => e.buyerId === buyerId),
    [escrows],
  );

  const getSellerEscrows = useCallback(
    (sellerId: string) => escrows.filter((e) => e.sellerId === sellerId),
    [escrows],
  );

  const value = useMemo(
    () => ({
      escrows,
      isLoading,
      addEscrow,
      updateEscrow,
      updateEscrowStatus,
      getEscrowByOrder,
      getBuyerEscrows,
      getSellerEscrows,
    }),
    [
      escrows,
      isLoading,
      addEscrow,
      updateEscrow,
      updateEscrowStatus,
      getEscrowByOrder,
      getBuyerEscrows,
      getSellerEscrows,
    ],
  );

  return <EscrowContext.Provider value={value}>{children}</EscrowContext.Provider>;
}

export function useEscrow() {
  const ctx = use(EscrowContext);
  if (!ctx) throw new Error("useEscrow must be used within EscrowProvider");
  return ctx;
}
