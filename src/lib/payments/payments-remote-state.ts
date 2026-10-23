import type { FiatPayment, SellerPayout } from "@/types/payment";

export type PaymentsRemoteState = {
  buyerPayments: FiatPayment[];
  sellerPayments: FiatPayment[];
  remotePayouts: SellerPayout[];
  ready: boolean;
};

export type PaymentsRemoteAction =
  | { type: "clear" }
  | { type: "buyer"; payments: FiatPayment[] }
  | { type: "seller"; payments: FiatPayment[] }
  | { type: "payouts"; payouts: SellerPayout[] };

export function paymentsRemoteReducer(
  state: PaymentsRemoteState,
  action: PaymentsRemoteAction,
): PaymentsRemoteState {
  switch (action.type) {
    case "clear":
      return {
        buyerPayments: [],
        sellerPayments: [],
        remotePayouts: [],
        ready: false,
      };
    case "buyer":
      return { ...state, buyerPayments: action.payments, ready: true };
    case "seller":
      return { ...state, sellerPayments: action.payments, ready: true };
    case "payouts":
      return { ...state, remotePayouts: action.payouts };
  }
}

export function mergePaymentsById(...lists: FiatPayment[][]): FiatPayment[] {
  const byId = new Map<string, FiatPayment>();
  for (const list of lists) {
    for (const payment of list) {
      byId.set(payment.id, payment);
    }
  }
  return [...byId.values()];
}
