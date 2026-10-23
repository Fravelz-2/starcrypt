type CheckoutProtectionNoticeProps = {
  variant: "fiat" | "crypto";
};

export function CheckoutProtectionNotice({ variant }: CheckoutProtectionNoticeProps) {
  if (variant === "crypto") {
    return (
      <p className="rounded-lg border border-sc-positive/30 bg-sc-positive/5 px-4 py-3 text-sm text-sc-text-muted">
        <strong className="text-sc-text">Protección crypto:</strong> tus fondos quedan
        en escrow hasta que confirmes la recepción. Si hay un problema, puedes abrir una
        disputa con chat directo con el vendedor.
      </p>
    );
  }

  return (
    <p className="rounded-lg border border-sc-border bg-sc-bg-elevated px-4 py-3 text-sm text-sc-text-muted">
      <strong className="text-sc-text">Protección fiat:</strong> el vendedor cobra tras
      confirmar entrega o vencer el plazo de disputa (7 días). Puedes abrir disputa
      desde tus compras si algo sale mal.
    </p>
  );
}
