import { getIdToken } from "@/lib/firebase/auth";

type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string };

export async function fetchApi<T>(
  path: string,
  options: RequestInit = {},
): Promise<ApiResult<T>> {
  const token = await getIdToken();
  const res = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const body = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    return { ok: false, error: body.error ?? "Error de red" };
  }
  return { ok: true, data: body };
}
