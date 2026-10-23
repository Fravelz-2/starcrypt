"use client";

import { CheckIcon, ChevronsUpDownIcon } from "lucide-react";
import { useId, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/cn";

export type CurrencyComboboxOption = {
  value: string;
  label: string;
  keywords?: string;
  group?: "recommended" | "other";
  badge?: string;
};

type CurrencyComboboxProps = {
  id?: string;
  value: string;
  onValueChange: (value: string) => void;
  options: CurrencyComboboxOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  recommendedLabel?: string;
  otherLabel?: string;
};

export function CurrencyCombobox({
  id,
  value,
  onValueChange,
  options,
  placeholder = "Seleccionar...",
  searchPlaceholder = "Buscar moneda...",
  emptyMessage = "Sin resultados.",
  recommendedLabel = "Recomendadas",
  otherLabel = "Otras",
}: CurrencyComboboxProps) {
  const [open, setOpen] = useState(false);
  const listId = useId();

  const selected = options.find((o) => o.value === value);

  const { recommended, other } = useMemo(() => {
    const rec: CurrencyComboboxOption[] = [];
    const rest: CurrencyComboboxOption[] = [];
    for (const option of options) {
      if (option.group === "other") rest.push(option);
      else rec.push(option);
    }
    return { recommended: rec, other: rest };
  }, [options]);

  function renderItem(option: CurrencyComboboxOption) {
    return (
      <CommandItem
        key={option.value}
        value={`${option.value} ${option.label} ${option.keywords ?? ""}`}
        onSelect={() => {
          onValueChange(option.value);
          setOpen(false);
        }}
      >
        <CheckIcon
          className={cn(
            "size-4 shrink-0",
            value === option.value ? "opacity-100" : "opacity-0",
          )}
        />
        <span className="flex-1 truncate">{option.label}</span>
        {option.badge ? (
          <Badge variant="secondary" className="ml-auto shrink-0 text-[10px]">
            {option.badge}
          </Badge>
        ) : null}
      </CommandItem>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          className={cn(
            "h-10 w-full justify-between border-sc-border bg-sc-bg font-normal",
            "text-sc-text hover:bg-sc-bg hover:text-sc-text",
          )}
        >
          <span className="truncate">{selected?.label ?? placeholder}</span>
          <ChevronsUpDownIcon className="ml-2 size-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-0">
        <Command shouldFilter>
          <CommandInput placeholder={searchPlaceholder} />
          <CommandList id={listId}>
            <CommandEmpty>{emptyMessage}</CommandEmpty>
            {recommended.length > 0 ? (
              <CommandGroup heading={recommendedLabel}>
                {recommended.map(renderItem)}
              </CommandGroup>
            ) : null}
            {other.length > 0 ? (
              <CommandGroup heading={otherLabel}>{other.map(renderItem)}</CommandGroup>
            ) : null}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
