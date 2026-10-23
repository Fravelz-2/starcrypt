"use client";

import { ShoppingBagIcon, StoreIcon, UsersIcon } from "lucide-react";

import { cn } from "@/lib/cn";
import type { SignupRolePreference } from "@/lib/auth/roles";

const options: {
  value: SignupRolePreference;
  title: string;
  description: string;
  icon: typeof ShoppingBagIcon;
}[] = [
  {
    value: "buyer",
    title: "Comprador",
    description: "Explorar y comprar productos en el marketplace.",
    icon: ShoppingBagIcon,
  },
  {
    value: "seller",
    title: "Vendedor",
    description: "Publicar listings y gestionar ventas.",
    icon: StoreIcon,
  },
  {
    value: "both",
    title: "Ambos",
    description: "Comprar y vender con la misma cuenta.",
    icon: UsersIcon,
  },
];

type RolePreferencePickerProps = {
  value: SignupRolePreference;
  onChange: (value: SignupRolePreference) => void;
  disabled?: boolean;
};

export function RolePreferencePicker({
  value,
  onChange,
  disabled,
}: RolePreferencePickerProps) {
  return (
    <fieldset className="grid gap-3" disabled={disabled}>
      <legend className="text-sm font-medium text-sc-text">
        ¿Cómo quieres usar Starcrypt?
      </legend>

      <div className="mt-3 grid gap-3">
        {options.map((option) => {
          const selected = value === option.value;
          const Icon = option.icon;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-left transition-colors",
                disabled && "cursor-not-allowed",
                selected
                  ? "border-sc-yellow bg-sc-yellow/10"
                  : "border-sc-border hover:border-sc-yellow/40",
              )}
            >
              <Icon
                className={cn(
                  "mt-0.5 size-5 shrink-0",
                  selected ? "text-sc-yellow-text" : "text-sc-text-muted",
                )}
              />
              <span>
                <span className="block text-sm font-medium text-sc-text">
                  {option.title}
                </span>
                <span className="mt-0.5 block text-xs text-sc-text-muted">
                  {option.description}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
