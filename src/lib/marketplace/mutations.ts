import { isFirebaseConfigured } from "@/lib/firebase/enabled";
import { mergeAccountRoles, type AccountRole } from "@/lib/auth/roles";
import type { DraftListing } from "@/types/order";
import type { Category, Listing } from "@/types/marketplace";
import type { User, UserRole } from "@/types/user";

export async function createCategoryInFirestore(input: {
  name: string;
  icon?: Category["icon"];
}): Promise<Category> {
  if (!isFirebaseConfigured()) {
    throw new Error("Firebase no está configurado.");
  }

  const { getIdToken } = await import("@/lib/firebase/auth");
  const token = await getIdToken();
  if (!token) throw new Error("No autenticado");

  const res = await fetch("/api/categories", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(input),
  });

  if (!res.ok) {
    const payload = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(payload?.error ?? "No se pudo crear la categoría");
  }

  const data = (await res.json()) as { category: Category };
  return data.category;
}

export async function createListingInFirestore(
  draft: DraftListing,
  _sellerId: string,
  images?: string[],
): Promise<Listing | null> {
  if (!isFirebaseConfigured()) return null;

  const { getIdToken } = await import("@/lib/firebase/auth");
  const token = await getIdToken();
  if (!token) throw new Error("No autenticado");

  const res = await fetch("/api/listings", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      title: draft.title,
      description: draft.description,
      categoryId: draft.categoryId,
      priceFiat: draft.priceFiat,
      priceCrypto: draft.priceCrypto,
      cryptoSymbol: draft.cryptoSymbol,
      paymentMethods: draft.paymentMethods,
      stock: draft.stock,
      images,
      status: draft.status,
    }),
  });

  if (!res.ok) {
    const payload = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(payload?.error ?? "No se pudo crear la publicación");
  }

  const data = (await res.json()) as { listing: Listing };
  return data.listing;
}

export async function updateListingStatus(
  listingId: string,
  status: Listing["status"],
) {
  if (!isFirebaseConfigured()) return;

  const { getIdToken } = await import("@/lib/firebase/auth");
  const token = await getIdToken();
  if (!token) throw new Error("No autenticado");

  const res = await fetch(`/api/listings/${listingId}/status`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) {
    const payload = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(payload?.error ?? "No se pudo actualizar el listing");
  }
}

export async function updateListingDetails(
  listingId: string,
  input: {
    title: string;
    description: string;
    categoryId: string;
    priceFiat: number;
    priceCrypto?: number;
    cryptoSymbol?: string;
    paymentMethods: Listing["paymentMethods"];
    stock: number;
    images: string[];
  },
): Promise<Listing> {
  if (!isFirebaseConfigured()) {
    throw new Error("Firebase no está configurado.");
  }

  const { getIdToken } = await import("@/lib/firebase/auth");
  const token = await getIdToken();
  if (!token) throw new Error("No autenticado");

  const res = await fetch(`/api/listings/${listingId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(input),
  });

  if (!res.ok) {
    const payload = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(payload?.error ?? "No se pudo actualizar la publicación");
  }

  const data = (await res.json()) as { listing: Listing };
  return data.listing;
}

export async function fetchUserProfile(uid: string): Promise<User | null> {
  void uid;
  if (!isFirebaseConfigured()) return null;

  const res = await fetch("/api/users/me", { credentials: "include" });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("No se pudo cargar el perfil");

  const data = (await res.json()) as { user: User };
  return data.user;
}

export async function updateUserProfileFields(updates: {
  name?: string;
  avatarUrl?: string;
}): Promise<User> {
  const { getIdToken } = await import("@/lib/firebase/auth");
  const token = await getIdToken();

  const res = await fetch("/api/users/profile", {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    credentials: "include",
    body: JSON.stringify(updates),
  });

  if (!res.ok) {
    const payload = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(payload?.error ?? "No se pudo actualizar el perfil");
  }

  const data = (await res.json()) as { user: User };
  return data.user;
}

export async function uploadListingImage(file: File): Promise<string> {
  const { getIdToken } = await import("@/lib/firebase/auth");
  const token = await getIdToken();
  if (!token) throw new Error("No autenticado");

  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch("/api/listings/upload-image", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });

  if (!res.ok) {
    const payload = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(payload?.error ?? "No se pudo subir la imagen");
  }

  const data = (await res.json()) as { url: string };
  return data.url;
}

export async function uploadUserAvatar(file: File): Promise<User> {
  const { getIdToken } = await import("@/lib/firebase/auth");
  const token = await getIdToken();
  if (!token) throw new Error("No autenticado");

  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch("/api/users/profile/avatar", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });

  if (!res.ok) {
    const payload = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(payload?.error ?? "No se pudo subir la foto");
  }

  const data = (await res.json()) as { user: User };
  return data.user;
}

export async function updateUserAccountRoles(
  _uid: string,
  accountRoles: AccountRole[],
  existingRoles: User["roles"],
): Promise<UserRole[]> {
  const { getIdToken } = await import("@/lib/firebase/auth");
  const token = await getIdToken();

  const res = await fetch("/api/users/roles", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    credentials: "include",
    body: JSON.stringify({ roles: accountRoles }),
  });

  if (!res.ok) {
    const payload = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(payload?.error ?? "No se pudieron actualizar los roles");
  }

  const data = (await res.json()) as { roles: UserRole[] };
  return data.roles ?? mergeAccountRoles(accountRoles, existingRoles);
}
