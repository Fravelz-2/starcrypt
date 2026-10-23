import * as React from "react";

import { badgeVariants, type BadgeVariantProps } from "@/components/ui/badge-variants";
import { cn } from "@/lib/cn";

function Badge({
  className,
  variant,
  ...props
}: React.ComponentProps<"span"> & BadgeVariantProps) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge };
