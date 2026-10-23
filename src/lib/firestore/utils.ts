export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function sellerIdFromUid(uid: string) {
  return `seller-${uid}`;
}

export {
  getEscrowDepositAddress,
  getEscrowNetwork,
  hasEscrowDepositAddress,
} from "@/lib/escrow/deposit-addresses";
