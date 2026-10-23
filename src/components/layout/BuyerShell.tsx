import { BuyerFooter } from "@/components/layout/BuyerFooter";
import { BuyerHeader } from "@/components/layout/BuyerHeader";
import { SkipToMain } from "@/components/layout/SkipToMain";

export function BuyerShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SkipToMain />
      <BuyerHeader />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <BuyerFooter />
    </div>
  );
}
