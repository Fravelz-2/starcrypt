import { AlertTriangleIcon } from "lucide-react";

import { cn } from "@/lib/cn";

type MarketplaceUnavailableBannerProps = {
  className?: string;
};

export function MarketplaceUnavailableBanner({
  className,
}: MarketplaceUnavailableBannerProps) {
  return (
    <output
      className={cn(
        "block border-b border-sc-yellow/30 bg-sc-yellow/10 px-4 py-3 text-sm text-sc-text",
        className,
      )}
    >
      <div className="mx-auto flex max-w-7xl items-start gap-3 sm:px-6 lg:px-8">
        <AlertTriangleIcon className="mt-0.5 size-4 shrink-0 text-sc-yellow-text" />
        <p>
          <span className="font-semibold text-sc-yellow-text">
            Marketplace no disponible.
          </span>{" "}
          Firebase no está configurado en este entorno, así que no hay catálogo ni
          publicaciones en vivo. Configura las variables{" "}
          <code className="rounded bg-sc-surface px-1 py-0.5 text-xs">
            NEXT_PUBLIC_FIREBASE_*
          </code>{" "}
          para activar el marketplace.
        </p>
      </div>
    </output>
  );
}
