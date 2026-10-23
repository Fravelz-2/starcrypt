import type { SignupRolePreference } from "@/lib/auth/roles";

export type AuthFormState = {
  email: string;
  password: string;
  name: string;
  signupRole: SignupRolePreference;
  authTab: string;
  error: string | null;
  submitting: boolean;
  acceptedTerms: boolean;
  acceptedAge: boolean;
};

export const initialAuthFormState: AuthFormState = {
  email: "",
  password: "",
  name: "",
  signupRole: "buyer",
  authTab: "login",
  error: null,
  submitting: false,
  acceptedTerms: false,
  acceptedAge: false,
};

type AuthFormAction = { type: "patch"; patch: Partial<AuthFormState> };

export function authFormReducer(
  state: AuthFormState,
  action: AuthFormAction,
): AuthFormState {
  if (action.type === "patch") {
    return { ...state, ...action.patch };
  }
  return state;
}
