/** Firebase only mints a session cookie from an ID token issued in the last 5 minutes. */
const SESSION_TOKEN_MAX_AGE_MS = 4 * 60 * 1000;

export type SessionTokenUser = {
  getIdToken: (forceRefresh?: boolean) => Promise<string>;
  getIdTokenResult: (forceRefresh?: boolean) => Promise<{
    token: string;
    issuedAtTime: string;
  }>;
};

export class SessionSyncError extends Error {
  constructor() {
    super("SESSION_SYNC_FAILED");
    this.name = "SessionSyncError";
  }
}

export async function establishServerSession(
  user: SessionTokenUser,
  syncSessionCookie: (idToken: string) => Promise<boolean>,
  now = Date.now,
): Promise<boolean> {
  const current = await user.getIdTokenResult();
  const issuedAt = Date.parse(current.issuedAtTime);
  const age = now() - issuedAt;
  const stale = !Number.isFinite(issuedAt) || age >= SESSION_TOKEN_MAX_AGE_MS;

  const firstToken = stale ? await user.getIdToken(true) : current.token;
  if (await syncSessionCookie(firstToken)) return true;
  if (stale) return false;

  const freshToken = await user.getIdToken(true);
  return syncSessionCookie(freshToken);
}
