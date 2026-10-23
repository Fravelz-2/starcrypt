import {
  Gamepad2,
  Laptop,
  Layers,
  LayoutGrid,
  Palette,
  Shirt,
  Wrench,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/cn";
import type { CategoryIconName } from "@/types/marketplace";

const iconMap: Record<CategoryIconName, LucideIcon> = {
  laptop: Laptop,
  shirt: Shirt,
  layers: Layers,
  wrench: Wrench,
  "gamepad-2": Gamepad2,
  palette: Palette,
  "layout-grid": LayoutGrid,
};

type CategoryIconProps = {
  icon: CategoryIconName;
  className?: string;
};

export function CategoryIcon({ icon, className }: CategoryIconProps) {
  const Icon = iconMap[icon];
  return <Icon className={cn("size-4 shrink-0", className)} aria-hidden />;
}
