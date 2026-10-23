"use client";

import { useEffect, useMemo, useReducer } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";

import { AdminListingReviewCard } from "@/features/admin/components/AdminListingReviewCard";
import { AdminActiveListingRow } from "@/features/admin/components/AdminActiveListingRow";
import {
  AdminPageRestricted,
  useAdminPageAccess,
} from "@/features/admin/hooks/use-admin-page-access";
import { categories as defaultCategories } from "@/data/categories";
import { setAdminListingStatus } from "@/lib/admin/client-api";
import { getDb } from "@/lib/firebase/client";
import { isFirebaseConfigured } from "@/lib/firebase/enabled";
import { mergeCategories } from "@/lib/marketplace/category-catalog";
import { categoryFromDoc, sellerFromDoc } from "@/lib/marketplace/firestore-mappers";
import type { Category, Listing, Seller } from "@/types/marketplace";

type AdminListingsState = {
  pendingListings: Listing[];
  activeListings: Listing[];
  categories: Category[];
  sellers: Seller[];
};

type AdminListingsAction =
  | { type: "pendingListings"; payload: Listing[] }
  | { type: "activeListings"; payload: Listing[] }
  | { type: "categories"; payload: Category[] }
  | { type: "sellers"; payload: Seller[] };

function adminListingsReducer(
  state: AdminListingsState,
  action: AdminListingsAction,
): AdminListingsState {
  switch (action.type) {
    case "pendingListings":
      return { ...state, pendingListings: action.payload };
    case "activeListings":
      return { ...state, activeListings: action.payload };
    case "categories":
      return { ...state, categories: action.payload };
    case "sellers":
      return { ...state, sellers: action.payload };
    default:
      return state;
  }
}

const initialAdminListingsState: AdminListingsState = {
  pendingListings: [],
  activeListings: [],
  categories: defaultCategories,
  sellers: [],
};

export function AdminListingsPage() {
  const { allowed } = useAdminPageAccess("listings.moderate");
  const [state, dispatch] = useReducer(adminListingsReducer, initialAdminListingsState);

  useEffect(() => {
    if (!isFirebaseConfigured() || !allowed) return;

    let cancelled = false;
    const unsubs: Array<() => void> = [];

    void getDb().then((db) => {
      if (cancelled) return;

      const pendingQuery = query(
        collection(db, "listings"),
        where("status", "==", "pending"),
      );
      unsubs.push(
        onSnapshot(pendingQuery, (snap) => {
          dispatch({
            type: "pendingListings",
            payload: snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Listing),
          });
        }),
      );

      const activeQuery = query(
        collection(db, "listings"),
        where("status", "==", "active"),
      );
      unsubs.push(
        onSnapshot(activeQuery, (snap) => {
          dispatch({
            type: "activeListings",
            payload: snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Listing),
          });
        }),
      );

      unsubs.push(
        onSnapshot(collection(db, "categories"), (snap) => {
          const fromFirestore = snap.docs.map((d) => categoryFromDoc(d.id, d.data()));
          dispatch({
            type: "categories",
            payload: mergeCategories(fromFirestore),
          });
        }),
      );

      unsubs.push(
        onSnapshot(collection(db, "sellers"), (snap) => {
          dispatch({
            type: "sellers",
            payload: snap.docs.map((d) => sellerFromDoc(d.id, d.data())),
          });
        }),
      );
    });

    return () => {
      cancelled = true;
      for (const unsub of unsubs) unsub();
    };
  }, [allowed]);

  const sellersById = useMemo(
    () => new Map(state.sellers.map((seller) => [seller.id, seller])),
    [state.sellers],
  );

  if (!allowed) return <AdminPageRestricted />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-sc-text">Moderación de listings</h1>
      <p className="mt-2 text-sc-text-muted">
        {state.pendingListings.length} pendientes de revisión ·{" "}
        {state.activeListings.length} activos en catálogo
      </p>

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-sc-text">Pendientes de revisión</h2>
        <div className="mt-6 space-y-6">
          {state.pendingListings.map((listing) => (
            <AdminListingReviewCard
              key={listing.id}
              listing={listing}
              categories={state.categories}
              seller={sellersById.get(listing.sellerId)}
              onApprove={() => void setAdminListingStatus(listing.id, "active")}
              onReject={() => void setAdminListingStatus(listing.id, "draft")}
            />
          ))}
          {state.pendingListings.length === 0 && (
            <p className="text-sc-text-muted">No hay listings pendientes.</p>
          )}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-semibold text-sc-text">Catálogo activo</h2>
        <p className="mt-2 text-sm text-sc-text-muted">
          Destaca en home u oculta (pasa a borrador y sale del catálogo browsable).
        </p>
        <div className="mt-6 space-y-3">
          {state.activeListings.map((listing) => (
            <AdminActiveListingRow
              key={listing.id}
              listing={listing}
              seller={sellersById.get(listing.sellerId)}
            />
          ))}
          {state.activeListings.length === 0 && (
            <p className="text-sc-text-muted">No hay publicaciones activas.</p>
          )}
        </div>
      </section>
    </div>
  );
}
