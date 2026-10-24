const DEFAULT_OG = {
  url: "/opengraph-image.png",
  width: 1200,
  height: 630,
} as const;

/** Prefer raster URLs for social previews; SVG/external avatars fall back to site OG. */
export function resolveOgImage(
  candidate: string | undefined,
  alt: string,
): { url: string; width?: number; height?: number; alt: string } {
  if (candidate && /\.(jpg|jpeg|png|webp|gif)(\?|$)/i.test(candidate)) {
    return { url: candidate, alt };
  }
  return { ...DEFAULT_OG, alt };
}

export const SITE_OG_IMAGE = {
  url: "/opengraph-image.png",
  width: 1200,
  height: 630,
  alt: "Starcrypt — Marketplace con paneles y Mercado Pago",
} as const;
