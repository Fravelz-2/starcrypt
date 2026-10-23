import Link from "next/link";

import { WalletConnectButton } from "@/features/wallet/WalletConnectButton";

type CryptoEscrowAlertsProps = {
  missingDepositAddress: boolean;
  symbol?: string;
};

export function CryptoEscrowAlerts({
  missingDepositAddress,
  symbol,
}: CryptoEscrowAlertsProps) {
  return (
    <>
      {missingDepositAddress && (
        <p
          role="alert"
          aria-live="assertive"
          aria-atomic="true"
          className={[
            "rounded-lg border border-sc-negative/40 bg-sc-negative/10",
            "px-4 py-3 text-sm text-sc-negative",
          ].join(" ")}
        >
          Escrow no configurado{symbol ? ` para ${symbol}` : ""}: define la dirección de
          depósito en las variables de entorno o contacta soporte.{" "}
          <Link href="/soporte" className="font-medium underline hover:text-sc-text">
            Contactar soporte
          </Link>
        </p>
      )}
      <WalletConnectButton className="w-full" />
    </>
  );
}
