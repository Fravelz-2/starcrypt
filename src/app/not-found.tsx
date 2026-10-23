import { BuyerShell } from "@/components/layout/BuyerShell";
import { NotFoundContent } from "@/components/layout/NotFoundContent";

export const metadata = {
  title: "Página no encontrada",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <BuyerShell>
      <NotFoundContent />
    </BuyerShell>
  );
}
