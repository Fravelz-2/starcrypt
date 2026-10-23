import { cva, type VariantProps } from "class-variance-authority";

export const badgeVariants = cva(
  [
    "inline-flex w-fit shrink-0 items-center justify-center gap-1",
    "rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "border-sc-yellow/30 bg-sc-yellow/10 text-sc-yellow-text",
        secondary: "border-sc-border bg-sc-surface text-sc-text-muted",
        fiat: "border-sc-positive/30 bg-sc-positive/10 text-sc-positive",
        crypto: "border-sc-yellow/30 bg-sc-yellow/10 text-sc-yellow-text",
        destructive: "border-sc-negative/30 bg-sc-negative/10 text-sc-negative",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export type BadgeVariantProps = VariantProps<typeof badgeVariants>;
