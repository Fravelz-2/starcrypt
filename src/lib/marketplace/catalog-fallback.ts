export function isFirestoreUnavailable(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const message = error.message.toLowerCase();
  return (
    message.includes("resource_exhausted") ||
    message.includes("quota exceeded") ||
    message.includes("unavailable") ||
    message.includes("deadline exceeded")
  );
}
