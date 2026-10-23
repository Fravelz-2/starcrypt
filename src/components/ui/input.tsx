import * as React from "react";

import { cn } from "@/lib/cn";
import { focusInput } from "@/lib/focus-ring";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-10 w-full rounded-lg border border-sc-border bg-sc-bg px-3 py-2",
        "text-sm text-sc-text placeholder:text-sc-text-muted",
        focusInput,
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
