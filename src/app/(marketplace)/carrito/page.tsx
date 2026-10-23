import type { Metadata } from "next";

import { CartView } from "@/features/cart/CartView";
import { privatePageMetadata } from "@/lib/seo/private";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  ...privatePageMetadata,
  title: "Carrito",
};

export default function CarritoPage() {
  return <CartView />;
}
