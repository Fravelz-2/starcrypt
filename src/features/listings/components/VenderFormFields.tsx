"use client";

import Link from "next/link";

import { cn } from "@/lib/cn";
import { focusInput } from "@/lib/focus-ring";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CategoryIcon } from "@/features/listings/components/CategoryIcon";
import { MAX_LISTING_STOCK } from "@/lib/marketplace/listing-status";
import { CategoryLabel } from "@/features/listings/components/CategoryLabel";
import { ListingImagePicker } from "@/features/listings/components/ListingImagePicker";
import {
  isCreatingNewCategory,
  NEW_CATEGORY_VALUE,
  type VenderFormState,
} from "@/features/listings/components/vender-form-state";
import type { Category, CategoryIconName } from "@/types/marketplace";
import Image from "next/image";
import { XIcon } from "lucide-react";

const CATEGORY_ICON_OPTIONS: { value: CategoryIconName; label: string }[] = [
  { value: "laptop", label: "Electrónica" },
  { value: "shirt", label: "Moda" },
  { value: "layers", label: "Coleccionables" },
  { value: "wrench", label: "Servicios" },
  { value: "gamepad-2", label: "Gaming" },
  { value: "palette", label: "Arte" },
  { value: "layout-grid", label: "Otros" },
];

const EMPTY_EXISTING_IMAGES: string[] = [];

type VenderFormFieldsProps = {
  categories: Category[];
  form: VenderFormState;
  onPatch: (patch: Partial<VenderFormState>) => void;
  imageFiles: File[];
  onImageFilesChange: (files: File[]) => void;
  onSubmit: () => void;
  mode?: "create" | "edit";
  existingImages?: string[];
  onRemoveExistingImage?: (index: number) => void;
  maxNewImages?: number;
  submitLabel?: string;
  identityApproved?: boolean;
};

export function VenderFormFields({
  categories,
  form,
  onPatch,
  imageFiles,
  onImageFilesChange,
  onSubmit,
  mode = "create",
  existingImages = EMPTY_EXISTING_IMAGES,
  onRemoveExistingImage,
  maxNewImages,
  submitLabel,
  identityApproved = true,
}: VenderFormFieldsProps) {
  const {
    title,
    description,
    categoryId,
    newCategoryName,
    newCategoryIcon,
    priceFiat,
    priceCrypto,
    stock,
    paymentMethod,
    listingStatus,
    message,
    submitting,
    acceptedSellerTerms,
  } = form;
  const creatingNewCategory = isCreatingNewCategory(categoryId);
  const publishing = listingStatus === "pending";
  const isEdit = mode === "edit";
  const totalImages = existingImages.length + imageFiles.length;

  return (
    <CardContent className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor="title">Título</Label>
        <Input
          id="title"
          placeholder="Ej. Ledger Nano X — Nuevo sellado"
          value={title}
          onChange={(e) => onPatch({ title: e.target.value })}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="description">Descripción</Label>
        <textarea
          id="description"
          aria-label="Descripción"
          rows={4}
          placeholder="Describe tu producto..."
          value={description}
          onChange={(e) => onPatch({ description: e.target.value })}
          className={cn(
            "flex w-full rounded-lg border border-sc-border bg-sc-bg px-3 py-2",
            "text-sm text-sc-text placeholder:text-sc-text-muted",
            focusInput,
          )}
        />
      </div>
      {isEdit && existingImages.length > 0 && (
        <div className="grid gap-2">
          <p className="text-xs text-sc-text-muted">
            Imágenes actuales ({totalImages}/5)
          </p>
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {existingImages.map((src, index) => (
              <li
                key={`${src}-${index}`}
                className="relative aspect-square overflow-hidden rounded-lg border border-sc-border"
              >
                <Image src={src} alt="" fill className="object-cover" sizes="80px" />
                <button
                  type="button"
                  disabled={submitting || totalImages <= 1}
                  onClick={() => onRemoveExistingImage?.(index)}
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
        </div>
      )}
      <ListingImagePicker
        files={imageFiles}
        onChange={onImageFilesChange}
        disabled={submitting}
        maxFiles={maxNewImages}
        inputId={isEdit ? "edit-listing-images" : "listing-images"}
      />
      <div className="grid gap-2">
        <Label htmlFor="category">Categoría</Label>
        <Select
          value={categoryId}
          onValueChange={(value) => onPatch({ categoryId: value })}
        >
          <SelectTrigger id="category">
            <SelectValue placeholder="Seleccionar categoría" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.id}>
                <CategoryLabel category={cat} />
              </SelectItem>
            ))}
            <SelectItem value={NEW_CATEGORY_VALUE}>+ Crear nueva categoría</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {creatingNewCategory && (
        <div className="grid gap-4 rounded-lg border border-sc-border bg-sc-bg-elevated p-4">
          <div className="grid gap-2">
            <Label htmlFor="new-category-name">Nombre de la nueva categoría</Label>
            <Input
              id="new-category-name"
              placeholder="Ej. Accesorios crypto"
              value={newCategoryName}
              onChange={(e) => onPatch({ newCategoryName: e.target.value })}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="new-category-icon">Icono</Label>
            <Select
              value={newCategoryIcon}
              onValueChange={(value) => onPatch({ newCategoryIcon: value })}
            >
              <SelectTrigger id="new-category-icon">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORY_ICON_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    <span className="flex items-center gap-2">
                      <CategoryIcon icon={option.value} />
                      {option.label}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      )}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="price-fiat">Precio fiat (EUR)</Label>
          <Input
            id="price-fiat"
            type="number"
            placeholder="129"
            value={priceFiat}
            onChange={(e) => onPatch({ priceFiat: e.target.value })}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="price-crypto">Precio crypto (opcional)</Label>
          <Input
            id="price-crypto"
            placeholder="120 USDT"
            value={priceCrypto}
            onChange={(e) => onPatch({ priceCrypto: e.target.value })}
          />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="stock">Unidades disponibles (aprox.)</Label>
        <Input
          id="stock"
          type="number"
          min={1}
          max={MAX_LISTING_STOCK}
          placeholder="1"
          value={stock}
          onChange={(e) => onPatch({ stock: e.target.value })}
        />
        <p className="text-xs text-sc-text-muted">
          Cuando se vendan todas, la publicación dejará de estar disponible para compra.
        </p>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="payment-method">Métodos de pago aceptados</Label>
        <Select
          value={paymentMethod}
          onValueChange={(value) => onPatch({ paymentMethod: value })}
        >
          <SelectTrigger id="payment-method">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="fiat">Solo fiat</SelectItem>
            <SelectItem value="crypto">Solo crypto</SelectItem>
            <SelectItem value="both">Fiat + crypto</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {!isEdit && (
        <div className="grid gap-2">
          <Label htmlFor="listing-status">Estado de la publicación</Label>
          <Select
            value={identityApproved ? listingStatus : "draft"}
            onValueChange={(value) =>
              onPatch({ listingStatus: value as VenderFormState["listingStatus"] })
            }
            disabled={!identityApproved}
          >
            <SelectTrigger id="listing-status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="draft">Borrador — solo tú la ves</SelectItem>
              <SelectItem value="pending" disabled={!identityApproved}>
                Publicar — pasa a revisión y luego activa
              </SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-sc-text-muted">
            {!identityApproved
              ? "Un administrador debe aprobar tu cuenta de vendedor para publicar. Mientras tanto solo borradores."
              : listingStatus === "draft"
                ? "El borrador no aparece en explorar ni se puede comprar hasta que lo publiques."
                : "Tras la revisión del equipo, la publicación quedará activa y visible en el marketplace."}
          </p>
        </div>
      )}
      {!isEdit && (
        <label className="flex cursor-pointer items-start gap-2 text-sm text-sc-text-muted">
          <input
            type="checkbox"
            checked={acceptedSellerTerms}
            onChange={(e) => onPatch({ acceptedSellerTerms: e.target.checked })}
            disabled={submitting || !publishing}
            className="mt-0.5 size-4 shrink-0 accent-sc-yellow"
          />
          <span>
            Confirmo que el producto es legal, veraz y cumple la{" "}
            <Link href="/prohibidos" className="text-sc-yellow-text hover:underline">
              política de contenidos prohibidos
            </Link>{" "}
            y los{" "}
            <Link href="/terminos" className="text-sc-yellow-text hover:underline">
              términos del vendedor
            </Link>
            .
          </span>
        </label>
      )}
      {message && (
        <p role="status" className="text-sm text-sc-yellow-text">
          {message}
        </p>
      )}
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button
          type="button"
          className="flex-1"
          onClick={onSubmit}
          disabled={submitting || (!isEdit && publishing && !acceptedSellerTerms)}
        >
          {submitting
            ? "Guardando..."
            : (submitLabel ?? (publishing ? "Enviar a revisión" : "Guardar borrador"))}
        </Button>
      </div>
    </CardContent>
  );
}
