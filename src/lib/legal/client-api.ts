import { getIdToken } from "@/lib/firebase/auth";

export async function recordLegalAcceptance(): Promise<void> {
  const token = await getIdToken();
  if (!token) throw new Error("No autorizado");

  const res = await fetch("/api/users/me/legal-acceptance", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error("No se pudo registrar la aceptación legal");
  }
}

export type ReportListingInput = {
  listingId: string;
  listingSlug: string;
  listingTitle: string;
  reason: "illegal" | "counterfeit" | "fraud" | "ip_infringement" | "other";
  details: string;
};

export async function reportListing(input: ReportListingInput): Promise<void> {
  const token = await getIdToken().catch(() => null);
  const res = await fetch("/api/legal/report-listing", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(input),
  });

  if (!res.ok) {
    throw new Error("No se pudo enviar la denuncia");
  }
}

export async function requestDataDeletion(reason?: string): Promise<void> {
  const token = await getIdToken();
  if (!token) throw new Error("No autorizado");

  const res = await fetch("/api/legal/data-deletion-request", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ reason }),
  });

  if (!res.ok) {
    throw new Error("No se pudo enviar la solicitud de borrado");
  }
}
