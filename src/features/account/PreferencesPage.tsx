"use client";

import { RoleSettingsPage } from "@/features/account/RoleSettingsPage";
import { CurrencySettingsCard } from "@/features/account/components/CurrencySettingsCard";

export function PreferencesPage() {
  return (
    <div>
      <RoleSettingsPage />
      <CurrencySettingsCard />
    </div>
  );
}
