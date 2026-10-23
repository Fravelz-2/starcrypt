import type { Category } from "@/types/marketplace";

export const categories: Category[] = [
  { id: "cat-electronics", slug: "electronica", name: "Electrónica", icon: "laptop" },
  { id: "cat-fashion", slug: "moda", name: "Moda", icon: "shirt" },
  {
    id: "cat-collectibles",
    slug: "coleccionables",
    name: "Coleccionables",
    icon: "layers",
  },
  { id: "cat-services", slug: "servicios", name: "Servicios", icon: "wrench" },
  { id: "cat-gaming", slug: "gaming", name: "Gaming", icon: "gamepad-2" },
  { id: "cat-art", slug: "arte", name: "Arte digital", icon: "palette" },
  { id: "cat-other", slug: "otros", name: "Otros", icon: "layout-grid" },
];
