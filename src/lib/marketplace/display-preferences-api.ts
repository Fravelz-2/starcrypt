import type { UserDisplayPreferences } from "@/types/user";

export async function fetchDisplayPreferences(): Promise<UserDisplayPreferences | null> {
  const { getIdToken } = await import("@/lib/firebase/auth");
  const token = await getIdToken();

  const res = await fetch("/api/users/preferences", {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    credentials: "include",
  });

  if (!res.ok) return null;
  const data = (await res.json()) as { preferences?: UserDisplayPreferences };
  return data.preferences ?? null;
}

export async function updateDisplayPreferences(
  patch: Partial<UserDisplayPreferences>,
): Promise<UserDisplayPreferences> {
  const { getIdToken } = await import("@/lib/firebase/auth");
  const token = await getIdToken();

  const res = await fetch("/api/users/preferences", {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    credentials: "include",
    body: JSON.stringify(patch),
  });

  if (!res.ok) {
    const payload = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(payload?.error ?? "No se pudieron guardar las preferencias");
  }

  const data = (await res.json()) as { preferences: UserDisplayPreferences };
  return data.preferences;
}

export async function fetchFxRatesClient() {
  const res = await fetch("/api/fx/rates");
  if (!res.ok) return null;
  const data = (await res.json()) as { rates: import("@/lib/fx/rates").FxRates };
  return data.rates;
}
