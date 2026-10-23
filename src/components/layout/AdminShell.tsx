import Link from "next/link";

import { AdminAccountMenu } from "@/components/layout/AdminAccountMenu";
import { AdminNav } from "@/components/layout/AdminNav";
import { SkipToMain } from "@/components/layout/SkipToMain";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-sc-bg">
      <SkipToMain />
      <header className="border-b border-sc-border bg-sc-bg-elevated">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3 sm:gap-6">
            <Link href="/admin" className="shrink-0 text-lg font-bold text-sc-yellow">
              Starcrypt Admin
            </Link>
            <AdminNav />
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <AdminAccountMenu />
          </div>
        </div>
      </header>
      <main id="main-content" className="flex-1">
        {children}
      </main>
    </div>
  );
}
