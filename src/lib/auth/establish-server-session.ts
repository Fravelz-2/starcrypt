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
): Promise<boolean> {
  const firstToken = await user.getIdToken(true);
  if (await syncSessionCookie(firstToken)) return true;

  const secondToken = await user.getIdToken(true);
  if (secondToken === firstToken) return false;
  return syncSessionCookie(secondToken);
}
