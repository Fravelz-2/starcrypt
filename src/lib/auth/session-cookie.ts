export async function syncSessionCookie(idToken: string): Promise<boolean> {
  const response = await fetch("/api/auth/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify({ idToken }),
  });
  return response.ok;
}

export async function clearSessionCookie() {
  await fetch("/api/auth/session", { method: "DELETE", credentials: "same-origin" });
}
