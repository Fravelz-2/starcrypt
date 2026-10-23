import { cn } from "@/lib/cn";

export function SkipToMain() {
  return (
    <a
      href="#main-content"
      className={cn(
        "sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50",
        "focus:rounded-lg focus:bg-sc-yellow focus:px-4 focus:py-2",
        "focus:text-sm focus:font-semibold focus:text-[#1e2329]",
        "focus:ring-2 focus:ring-sc-text focus:outline-none",
      )}
    >
      Saltar al contenido principal
    </a>
  );
}
