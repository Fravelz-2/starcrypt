export const NEW_CATEGORY_VALUE = "__new__";

export type ListingPublishStatus = "draft" | "pending";

export type VenderFormState = {
  title: string;
  description: string;
  categoryId: string;
  newCategoryName: string;
  newCategoryIcon: string;
  priceFiat: string;
  priceCrypto: string;
  stock: string;
  paymentMethod: string;
  listingStatus: ListingPublishStatus;
  message: string | null;
  submitting: boolean;
  acceptedSellerTerms: boolean;
};

export const initialVenderFormState: VenderFormState = {
  title: "",
  description: "",
  categoryId: "",
  newCategoryName: "",
  newCategoryIcon: "layers",
  priceFiat: "",
  priceCrypto: "",
  stock: "1",
  paymentMethod: "both",
  listingStatus: "pending",
  message: null,
  submitting: false,
  acceptedSellerTerms: false,
};

type VenderFormAction = { type: "patch"; patch: Partial<VenderFormState> };

export function venderFormReducer(
  state: VenderFormState,
  action: VenderFormAction,
): VenderFormState {
  return action.type === "patch" ? { ...state, ...action.patch } : state;
}

export function isCreatingNewCategory(categoryId: string): boolean {
  return categoryId === NEW_CATEGORY_VALUE;
}
