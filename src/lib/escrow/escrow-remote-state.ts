import type { EscrowTransaction } from "@/types/escrow";

export type EscrowRemoteState = {
  escrows: EscrowTransaction[];
  ready: boolean;
};

export type EscrowRemoteAction =
  | { type: "reset" }
  | { type: "mergeBuyer"; buyerEscrows: EscrowTransaction[]; sellerId?: string }
  | { type: "mergeSeller"; sellerEscrows: EscrowTransaction[]; buyerId: string };

function mergeEscrowLists(
  prev: EscrowTransaction[],
  incoming: EscrowTransaction[],
  preserve: (entry: EscrowTransaction) => boolean,
): EscrowTransaction[] {
  const preserved = prev.filter(preserve);
  const merged = new Map<string, EscrowTransaction>();
  for (const entry of [...preserved, ...incoming]) {
    merged.set(entry.id, entry);
  }
  return Array.from(merged.values());
}

export function escrowRemoteReducer(
  state: EscrowRemoteState,
  action: EscrowRemoteAction,
): EscrowRemoteState {
  switch (action.type) {
    case "reset":
      return { escrows: [], ready: false };
    case "mergeBuyer":
      return {
        ready: true,
        escrows: mergeEscrowLists(state.escrows, action.buyerEscrows, (entry) =>
          action.sellerId ? entry.sellerId === action.sellerId : false,
        ),
      };
    case "mergeSeller":
      return {
        ready: true,
        escrows: mergeEscrowLists(
          state.escrows,
          action.sellerEscrows,
          (entry) => entry.buyerId === action.buyerId,
        ),
      };
  }
}
