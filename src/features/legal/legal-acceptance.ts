export function isLegalAcceptanceComplete(
  acceptedTerms: boolean,
  acceptedAge: boolean,
): boolean {
  return acceptedTerms && acceptedAge;
}
