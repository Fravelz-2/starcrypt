/** Anillo de foco por teclado (focus-visible) — amarillo Starcrypt */
export const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-sc-yellow/50 focus-visible:ring-offset-2 focus-visible:ring-offset-sc-bg";

/** Variante sobre superficies elevadas (modales, tarjetas) */
export const focusRingOnSurface =
  "outline-none focus-visible:ring-2 focus-visible:ring-sc-yellow/50 focus-visible:ring-offset-2 focus-visible:ring-offset-sc-surface";

/** Controles de formulario (input, textarea, select trigger) */
export const focusInput =
  "outline-none focus-visible:border-sc-yellow focus-visible:ring-2 focus-visible:ring-sc-yellow/30";

/** Ítems de menú/lista (Radix usa :focus con roving tabindex) */
export const focusMenuItem =
  "outline-none focus:bg-sc-yellow/10 focus:text-sc-text focus:ring-2 focus:ring-inset focus:ring-sc-yellow/40";

/** Anillo interior sin offset (tabs, controles compactos) */
export const focusRingInset =
  "outline-none focus-visible:ring-2 focus-visible:ring-sc-yellow/30 focus-visible:ring-offset-0";
