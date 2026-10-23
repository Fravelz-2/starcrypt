export async function syncSessionCookie(idToken: string) {
  await fetch("/api/auth/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken }),
  });
}

export async function clearSessionCookie() {
  await fetch("/api/auth/session", { method: "DELETE" });
}
