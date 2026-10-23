import { getIdToken } from "@/lib/firebase/auth";

export type SellerPayoutBalance = {
  available: number;
  pending: number;
};

export async function fetchSellerPayoutBalance(): Promise<SellerPayoutBalance> {
  const token = await getIdToken();
  const res = await fetch("/api/payouts/balance", {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    credentials: "include",
  });
  if (!res.ok) {
    throw new Error("No se pudo cargar el saldo");
  }
  return (await res.json()) as SellerPayoutBalance;
}
