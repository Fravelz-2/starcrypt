const GENERIC_DISPLAY_NAMES = new Set(["usuario", "user"]);

function emailLocalPart(email: string): string {
  const local = email.split("@")[0]?.trim();
  return local || "Usuario";
}

export function resolveDisplayName(user: { name?: string; email: string }): string {
  const trimmed = user.name?.trim();
  if (trimmed && !GENERIC_DISPLAY_NAMES.has(trimmed.toLowerCase())) {
    return trimmed;
  }
  return emailLocalPart(user.email);
}

export function normalizeUserProfile<T extends { name: string; email: string }>(
  user: T,
): T {
  return {
    ...user,
    name: resolveDisplayName(user),
  };
}
