const PROHIBITED_PATTERNS: { pattern: RegExp; label: string }[] = [
  {
    pattern: /\b(cuenta\s*hackeada|cuentas?\s*hackeadas?)\b/i,
    label: "cuentas hackeadas",
  },
  { pattern: /\b(credential\s*stuff|combo\s*list)\b/i, label: "credenciales robadas" },
  {
    pattern: /\b(droga|coca[ií]na|hero[ií]na|marihuana|mdma|lsd)\b/i,
    label: "sustancias controladas",
  },
  {
    pattern: /\b(arma|pistola|fusil|munici[oó]n|explosivo)\b/i,
    label: "armas o munición",
  },
  { pattern: /\b(replica\s*1:?1|fake\s*rolex|superfake)\b/i, label: "falsificaciones" },
  { pattern: /\b(carding|cvv\s*dump|fullz)\b/i, label: "fraude financiero" },
  { pattern: /\b(porn(o|ografía)\s*infantil|cp\b)/i, label: "contenido ilegal" },
  { pattern: /\b(esquema\s*piramidal|ponzi)\b/i, label: "esquemas fraudulentos" },
];

export type ProhibitedContentMatch = {
  label: string;
  matched: string;
};

export function findProhibitedContent(text: string): ProhibitedContentMatch | null {
  const normalized = text.trim();
  if (!normalized) return null;

  for (const { pattern, label } of PROHIBITED_PATTERNS) {
    const match = normalized.match(pattern);
    if (match) {
      return { label, matched: match[0] };
    }
  }

  return null;
}

export function validateListingContent(
  title: string,
  description: string,
): string | null {
  const inTitle = findProhibitedContent(title);
  if (inTitle) {
    return `El título contiene contenido no permitido (${inTitle.label}).`;
  }

  const inDescription = findProhibitedContent(description);
  if (inDescription) {
    return `La descripción contiene contenido no permitido (${inDescription.label}).`;
  }

  return null;
}
