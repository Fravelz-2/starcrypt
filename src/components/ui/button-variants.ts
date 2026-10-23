import { cva, type VariantProps } from "class-variance-authority";

import { focusRing } from "@/lib/focus-ring";

export const buttonVariants = cva(
  [
    "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2",
    "rounded-lg text-sm font-semibold whitespace-nowrap transition-colors",
    focusRing,
    "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
  ].join(" "),
  {
    variants: {
      variant: {
        default:
          "bg-sc-yellow text-[#1e2329] hover:bg-sc-yellow-hover focus-visible:ring-sc-text",
        secondary:
          "border border-sc-border bg-sc-surface text-sc-text hover:border-sc-yellow/40 focus-visible:ring-sc-yellow/50",
        ghost:
          "text-sc-text-muted hover:bg-sc-surface hover:text-sc-text focus-visible:ring-sc-yellow/50",
        destructive:
          "bg-sc-negative text-white hover:bg-sc-negative/90 focus-visible:ring-sc-yellow/50",
        outline:
          "border border-sc-border bg-transparent text-sc-text hover:border-sc-yellow/40 focus-visible:ring-sc-yellow/50",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-11 rounded-lg px-6",
        icon: "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export type ButtonVariantProps = VariantProps<typeof buttonVariants>;
