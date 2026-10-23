"use client";

import { useEffect, useMemo, useRef } from "react";
import Image from "next/image";
import { ImagePlusIcon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { MAX_LISTING_IMAGES } from "@/lib/blob/image-validation";
import { cn } from "@/lib/cn";

type ListingImagePickerProps = {
  files: File[];
  onChange: (files: File[]) => void;
  disabled?: boolean;
  maxFiles?: number;
  inputId?: string;
};

export function ListingImagePicker({
  files,
  onChange,
  disabled,
  maxFiles = MAX_LISTING_IMAGES,
  inputId = "listing-images",
}: ListingImagePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const previews = useMemo(
    () => files.map((file) => URL.createObjectURL(file)),
    [files],
  );

  useEffect(() => {
    return () => {
      for (const url of previews) URL.revokeObjectURL(url);
    };
  }, [previews]);

  function addFiles(incoming: FileList | null) {
    if (!incoming?.length) return;
    const merged = [...files, ...Array.from(incoming)].slice(0, maxFiles);
    onChange(merged);
    if (inputRef.current) inputRef.current.value = "";
  }

  function removeAt(index: number) {
    onChange(files.filter((_, i) => i !== index));
  }

  const atLimit = files.length >= maxFiles;

  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={inputId}>Imágenes (opcional)</Label>
        <span className="text-xs text-sc-text-muted">
          {files.length}/{maxFiles}
        </span>
      </div>
      <p className="text-xs text-sc-text-muted">
        JPG, PNG o WebP. Máximo 5 MB por imagen.
      </p>

      {previews.length > 0 && (
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {previews.map((src, index) => (
            <li
              key={`${src}-${index}`}
              className="relative aspect-square overflow-hidden rounded-lg border border-sc-border"
            >
              <Image
                src={src}
                alt=""
                fill
                unoptimized
                className="object-cover"
                sizes="96px"
              />
              <button
                type="button"
                disabled={disabled}
                onClick={() => removeAt(index)}
                className={cn(
                  "absolute top-1 right-1 rounded-full bg-sc-bg/90 p-0.5",
                  "text-sc-text-muted transition-colors hover:text-sc-text",
                  "disabled:pointer-events-none disabled:opacity-50",
                )}
                aria-label={`Quitar imagen ${index + 1}`}
              >
                <XIcon className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        multiple
        className="hidden"
        disabled={disabled || atLimit}
        aria-label="Seleccionar imágenes del producto"
        onChange={(e) => addFiles(e.target.files)}
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={disabled || atLimit}
        onClick={() => inputRef.current?.click()}
        aria-controls={inputId}
        className="w-fit"
      >
        <ImagePlusIcon className="size-4" />
        {files.length === 0 ? "Añadir imágenes" : "Añadir más imágenes"}
      </Button>
    </div>
  );
}
