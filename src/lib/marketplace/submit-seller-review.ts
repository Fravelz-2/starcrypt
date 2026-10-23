import type { SubmitSellerReviewInput } from "@/types/review";

export async function submitSellerReview(
  sellerId: string,
  input: SubmitSellerReviewInput,
): Promise<void> {
  const { getIdToken } = await import("@/lib/firebase/auth");
  const token = await getIdToken();

  const res = await fetch(`/api/sellers/${sellerId}/reviews`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    credentials: "include",
    body: JSON.stringify(input),
  });

  if (!res.ok) {
    const payload = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(payload?.error ?? "No se pudo enviar la valoración");
  }
}

export async function fetchReviewedOrderIds(): Promise<string[]> {
  const { getIdToken } = await import("@/lib/firebase/auth");
  const token = await getIdToken();

  const res = await fetch("/api/users/me/reviewed-orders", {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    credentials: "include",
  });

  if (!res.ok) return [];
  const data = (await res.json()) as { orderIds?: string[] };
  return data.orderIds ?? [];
}
