export function resolveTrackedData<T>({
  trackRemote,
  local,
  remote,
  ready,
  failed,
}: {
  trackRemote: boolean;
  local: T;
  remote: T;
  ready: boolean;
  failed: boolean;
}): T {
  if (!trackRemote) return local;
  if (failed || !ready) return local;
  return remote;
}
