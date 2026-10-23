import { TERMS_VERSION } from "@/lib/legal/constants";
import type { User } from "@/types/user";

export function userNeedsTermsAcceptance(user: User | null | undefined): boolean {
  if (!user) return true;
  return user.termsVersion !== TERMS_VERSION || !user.acceptedTermsAt;
}
