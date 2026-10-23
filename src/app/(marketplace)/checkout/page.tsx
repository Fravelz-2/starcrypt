import { Suspense } from "react";
import type { Metadata } from "next";

import { CheckoutView } from "@/features/checkout/CheckoutView";
import { CheckoutSkeleton } from "@/features/checkout/CheckoutSkeleton";
import { isFirebaseConfigured } from "@/lib/firebase/enabled";
import { getSessionUser } from "@/lib/firebase/server-auth";
import { privatePageMetadata } from "@/lib/seo/private";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  ...privatePageMetadata,
  title: "Finalizar compra",
};

export default async function CheckoutPage() {
  const assumeAuthenticated = isFirebaseConfigured()
    ? Boolean(await getSessionUser())
    : false;

  return (
    <Suspense fallback={<CheckoutSkeleton />}>
      <CheckoutView assumeAuthenticated={assumeAuthenticated} />
    </Suspense>
  );
}
