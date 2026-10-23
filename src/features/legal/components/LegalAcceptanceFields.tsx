import Link from "next/link";

import { cn } from "@/lib/cn";

type LegalAcceptanceFieldsProps = {
  acceptedTerms: boolean;
  acceptedAge: boolean;
  onAcceptedTermsChange: (value: boolean) => void;
  onAcceptedAgeChange: (value: boolean) => void;
  disabled?: boolean;
  className?: string;
};

export function LegalAcceptanceFields({
  acceptedTerms,
  acceptedAge,
  onAcceptedTermsChange,
  onAcceptedAgeChange,
  disabled = false,
  className,
}: LegalAcceptanceFieldsProps) {
  return (
    <div className={cn("grid gap-3 text-sm text-sc-text-muted", className)}>
      <label className="flex cursor-pointer items-start gap-2">
        <input
          type="checkbox"
          checked={acceptedAge}
          onChange={(e) => onAcceptedAgeChange(e.target.checked)}
          disabled={disabled}
          className="mt-0.5 size-4 shrink-0 accent-sc-yellow"
        />
        <span>Confirmo que soy mayor de 18 años.</span>
      </label>
      <label className="flex cursor-pointer items-start gap-2">
        <input
          type="checkbox"
          checked={acceptedTerms}
          onChange={(e) => onAcceptedTermsChange(e.target.checked)}
          disabled={disabled}
          className="mt-0.5 size-4 shrink-0 accent-sc-yellow"
        />
        <span>
          He leído y acepto los{" "}
          <Link href="/terminos" className="text-sc-yellow-text hover:underline">
            Términos de uso
          </Link>{" "}
          y la{" "}
          <Link href="/privacidad" className="text-sc-yellow-text hover:underline">
            Política de privacidad
          </Link>
          .
        </span>
      </label>
    </div>
  );
}
