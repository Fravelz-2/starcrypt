import { normalizeUserProfile } from "@/lib/auth/display-name";
import { getIdToken } from "@/lib/firebase/auth";
import { createFallbackUser } from "@/lib/auth/user-factories";
import type { SignupRolePreference } from "@/lib/auth/roles";
import { fetchUserProfile } from "@/lib/marketplace/mutations";
import type { User } from "@/types/user";

type LoadUserProfileParams = {
  uid: string;
  email: string;
  name?: string;
  rolePreference?: SignupRolePreference;
  recordTermsAcceptance?: boolean;
};

export async function loadUserProfile({
  uid,
  email,
  name,
  rolePreference,
  recordTermsAcceptance,
}: LoadUserProfileParams): Promise<User> {
  let profile: User | null = null;

  try {
    profile = await fetchUserProfile(uid);
  } catch {
    profile = null;
  }

  if (!profile) {
    const token = await getIdToken();
    if (token) {
      try {
        const res = await fetch("/api/users/bootstrap", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ name, rolePreference, recordTermsAcceptance }),
        });
        if (res.ok) {
          const data = (await res.json()) as { user: User };
          profile = data.user;
        }
      } catch {
        profile = null;
      }
    }
  }

  if (!profile) {
    return createFallbackUser(uid, email, name, rolePreference ?? "buyer");
  }

  return normalizeUserProfile(profile);
}
