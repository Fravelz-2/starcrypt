import { resolveDisplayName } from "@/lib/auth/display-name";
import { signupPreferenceToRoles, type SignupRolePreference } from "@/lib/auth/roles";
import { sellerIdFromUid } from "@/lib/firestore/utils";
import type { User } from "@/types/user";

export function createFallbackUser(
  uid: string,
  email: string,
  name?: string,
  rolePreference: SignupRolePreference = "buyer",
): User {
  return {
    id: uid,
    firebaseUid: uid,
    email,
    name: resolveDisplayName({ name, email }),
    roles: signupPreferenceToRoles(rolePreference),
    sellerId: sellerIdFromUid(uid),
    createdAt: new Date().toISOString(),
  };
}
