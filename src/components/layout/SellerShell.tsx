import { SellerFooter } from "@/components/layout/SellerFooter";
import { SellerHeader } from "@/components/layout/SellerHeader";
import { SkipToMain } from "@/components/layout/SkipToMain";

export function SellerShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SkipToMain />
      <SellerHeader />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SellerFooter />
    </div>
  );
}
