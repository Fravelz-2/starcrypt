import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";

export async function writeAdminAudit(entry: {
  action: string;
  adminId: string;
  targetId?: string;
  details?: Record<string, unknown>;
}): Promise<void> {
  if (!isAdminConfigured()) return;
  await getAdminDb()
    .collection("admin_audit")
    .doc(`audit-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`)
    .set({
      ...entry,
      createdAt: new Date().toISOString(),
    });
}
