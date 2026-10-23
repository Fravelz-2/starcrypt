const PROTECTED_PREFIXES = [
  "/panel",
  "/cuenta",
  "/checkout",
  "/admin",
  "/vender",
] as const;

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}
