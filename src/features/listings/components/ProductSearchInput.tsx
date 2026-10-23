"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { SearchIcon } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/cn";

type ProductSearchInputProps = {
  id: string;
  label?: string;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  showIcon?: boolean;
};

export function ProductSearchInput({
  id,
  label = "Buscar productos",
  placeholder = "Buscar productos...",
  className,
  inputClassName,
  showIcon = false,
}: ProductSearchInputProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/explorar?q=${encodeURIComponent(trimmed)}` : "/explorar");
  }

  return (
    <form onSubmit={handleSubmit} className={cn("relative", className)}>
      <Label htmlFor={id} className="sr-only">
        {label}
      </Label>
      {showIcon && (
        <SearchIcon className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-sc-text-muted" />
      )}
      <Input
        id={id}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={placeholder}
        className={cn(showIcon && "pl-9", inputClassName)}
      />
    </form>
  );
}
