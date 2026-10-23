/** Relative in-app paths only; blocks open redirects via ?next= */
export function sanitizeNextPath(next: string | null | undefined): string | null {
  if (!next) return null;
  if (!next.startsWith("/") || next.startsWith("//")) return null;
  if (next.includes("\\") || next.includes("@")) return null;
  return next;
}
