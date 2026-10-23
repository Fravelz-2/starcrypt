export function draftListingsMessage(draftCount: number): string {
  if (draftCount <= 0) return "Tus listings aparecerán aquí.";
  const plural = draftCount === 1 ? "" : "es";
  const pending = draftCount === 1 ? "" : "s";
  return `${draftCount} borrador${plural} pendiente${pending} de publicar.`;
}
