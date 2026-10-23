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
import { resolveUserSellerId } from "@/lib/marketplace/resolve-user-seller-id";
import { useLocalStorageState } from "@/hooks/use-local-storage-state";
import { getDb } from "@/lib/firebase/client";
import { isFirebaseConfigured } from "@/lib/firebase/enabled";
import { resolveTrackedData } from "@/lib/storage/resolve-tracked-data";
import {
  createListingInFirestore,
  updateListingStatus,
} from "@/lib/marketplace/mutations";
import { uploadListingImage } from "@/lib/marketplace/mutations";
import { MAX_LISTING_IMAGES } from "@/lib/blob/image-validation";
import { STORAGE_KEYS } from "@/lib/storage/local-store";
import { trackEvent } from "@/lib/analytics/events";
import type { DraftListing } from "@/types/order";
import type { Listing } from "@/types/marketplace";

type ListingsContextValue = {
  userListings: Listing[];
  isLoading: boolean;
  publishListing: (
    draft: DraftListing,
    sellerId: string,
    imageFiles?: File[],
  ) => Promise<Listing>;
  updateListing: (listingId: string, status: Listing["status"]) => Promise<void>;
  getListingsBySellerId: (sellerId: string) => Listing[];
};

const ListingsContext = createContext<ListingsContextValue | null>(null);

type RemoteState = {
  listings: Listing[];
  ready: boolean;
};

type RemoteAction = { type: "reset" } | { type: "snapshot"; listings: Listing[] };

function remoteReducer(state: RemoteState, action: RemoteAction): RemoteState {
  switch (action.type) {
    case "reset":
      return { listings: [], ready: false };
    case "snapshot":
      return { listings: action.listings, ready: true };
  }
}

export function ListingsProvider({ children }: { children: React.ReactNode }) {
  const { user, hasPermission, permissionsLoaded } = useAuth();
  const firebaseEnabled = isFirebaseConfigured();
  const [localListings, setLocalListings] = useLocalStorageState<Listing[]>(
    STORAGE_KEYS.userListings,
    [],
  );
  const [remoteState, dispatchRemote] = useReducer(remoteReducer, {
    listings: [],
    ready: false,
  });
  const [remoteFailed, setRemoteFailed] = useState(false);
  const loadGenerationRef = useRef(0);

  const trackRemote =
    firebaseEnabled &&
    Boolean(
      user?.sellerId &&
      user &&
      (hasPermission("listings.create") || (!permissionsLoaded && canSell(user))),
    );

  const loadRemoteListings = useCallback(async () => {
    if (!trackRemote || !user) {
      dispatchRemote({ type: "reset" });
      setRemoteFailed(false);
      return;
    }

    const generation = ++loadGenerationRef.current;
    dispatchRemote({ type: "reset" });
    setRemoteFailed(false);

    try {
      const sellerId = resolveUserSellerId(user);
      if (!sellerId) {
        dispatchRemote({ type: "reset" });
        return;
      }

      if (generation !== loadGenerationRef.current) return;
      const db = await getDb();

      const snap = await getDocs(
        query(collection(db, "listings"), where("sellerId", "==", sellerId)),
      );
      if (generation !== loadGenerationRef.current) return;

      dispatchRemote({
        type: "snapshot",
        listings: snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Listing),
      });
    } catch {
      if (generation === loadGenerationRef.current) {
        setRemoteFailed(true);
        dispatchRemote({ type: "reset" });
      }
    }
  }, [trackRemote, user]);

  useEffect(() => {
    queueMicrotask(() => {
      void loadRemoteListings();
    });
  }, [loadRemoteListings]);

  useThrottledWindowFocus(() => {
    void loadRemoteListings();
  }, trackRemote);

  const remoteOrLocal = useMemo(
    () =>
      firebaseEnabled
        ? resolveTrackedData({
            trackRemote,
            local: localListings,
            remote: remoteState.listings,
            ready: remoteState.ready,
            failed: remoteFailed,
          })
        : [],
    [
      firebaseEnabled,
      trackRemote,
      localListings,
      remoteState.listings,
      remoteState.ready,
      remoteFailed,
    ],
  );
  const userListings = useMemo(
    () => (user ? remoteOrLocal : []),
    [remoteOrLocal, user],
  );
  const isLoading = trackRemote && !remoteState.ready && !remoteFailed;

  const publishListing = useCallback(
    async (
      draft: DraftListing,
      sellerId: string,
      imageFiles?: File[],
    ): Promise<Listing> => {
      if (!firebaseEnabled) {
        throw new Error("Firebase no está configurado.");
      }

      let images: string[] | undefined;
      if (imageFiles?.length) {
        const files = imageFiles.slice(0, MAX_LISTING_IMAGES);
        images = await Promise.all(files.map((file) => uploadListingImage(file)));
      }

      const listing = await createListingInFirestore(draft, sellerId, images);
      if (!listing) {
        throw new Error("No se pudo crear el listing.");
      }
      trackEvent("listing_created", { listingId: listing.id });
      void loadRemoteListings();
      return listing;
    },
    [firebaseEnabled, loadRemoteListings],
  );

  const updateListing = useCallback(
    async (listingId: string, status: Listing["status"]) => {
      if (!firebaseEnabled) {
        throw new Error("Firebase no está configurado.");
      }
      await updateListingStatus(listingId, status);
      void loadRemoteListings();
    },
    [firebaseEnabled, loadRemoteListings],
  );

  const getListingsBySellerId = useCallback(
    (sellerId: string) => {
      if (!user) return [];
      const effectiveSellerId = resolveUserSellerId(user);
      const ownsSeller =
        sellerId === effectiveSellerId || sellerId === (user.sellerId ?? user.id);
      if (!ownsSeller) return [];
      return userListings.filter((listing) => listing.status !== "sold");
    },
    [user, userListings],
  );

  const value = useMemo(
    () => ({
      userListings,
      isLoading,
      publishListing,
      updateListing,
      getListingsBySellerId,
    }),
    [userListings, isLoading, publishListing, updateListing, getListingsBySellerId],
  );

  return <ListingsContext.Provider value={value}>{children}</ListingsContext.Provider>;
}

export function useUserListings() {
  const ctx = use(ListingsContext);
  if (!ctx) throw new Error("useUserListings must be used within ListingsProvider");
  return ctx;
}
