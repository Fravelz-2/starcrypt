"use client";

import { useMemo, useReducer, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { VenderFormFields } from "@/features/listings/components/VenderFormFields";
import {
  initialVenderFormState,
  venderFormReducer,
} from "@/features/listings/components/vender-form-state";
import { ListingStatusBadge } from "@/features/listings/components/ListingStatusBadge";
import {
  formatCryptoInput,
  formatPaymentMethodValue,
  parseCryptoInput,
  parsePaymentMethods,
} from "@/features/listings/utils/vender-form-utils";
import { MAX_LISTING_STOCK } from "@/lib/marketplace/listing-status";
import { validateListingContent } from "@/lib/legal/prohibited-content";
import { MAX_LISTING_IMAGES } from "@/lib/blob/image-validation";
import { updateListingDetails, uploadListingImage } from "@/lib/marketplace/mutations";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Category, Listing } from "@/types/marketplace";

type EditListingFormProps = {
  listing: Listing;
  categories: Category[];
};

function listingToFormState(listing: Listing) {
  return {
    ...initialVenderFormState,
    title: listing.title,
    description: listing.description,
    categoryId: listing.categoryId,
    priceFiat: String(listing.priceFiat.amount),
    priceCrypto: formatCryptoInput(listing.priceCrypto),
    stock: listing.stock !== undefined ? String(listing.stock) : "",
    paymentMethod: formatPaymentMethodValue(listing.paymentMethods),
    listingStatus:
      listing.status === "draft" ? ("draft" as const) : ("pending" as const),
  };
}

export function EditListingForm({ listing, categories }: EditListingFormProps) {
  const router = useRouter();
  const [form, dispatch] = useReducer(venderFormReducer, listing, listingToFormState);
  const [removedImages, setRemovedImages] = useState<Set<string>>(() => new Set());
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const existingImages = useMemo(
    () => listing.images.filter((url) => !removedImages.has(url)),
    [listing.images, removedImages],
  );
  const maxNewImages = Math.max(0, MAX_LISTING_IMAGES - existingImages.length);

  async function handleSubmit() {
    const {
      title,
      description,
      categoryId,
      priceFiat,
      priceCrypto,
      stock,
      paymentMethod,
    } = form;

    if (!title.trim() || !description.trim() || !priceFiat || !categoryId) {
      dispatch({
        type: "patch",
        patch: { message: "Completa título, descripción, categoría y precio fiat." },
      });
      return;
    }

    const stockNum = parseInt(stock, 10);
    if (
      !stock.trim() ||
      !Number.isInteger(stockNum) ||
      stockNum < 1 ||
      stockNum > MAX_LISTING_STOCK
    ) {
      dispatch({
        type: "patch",
        patch: {
          message: `Indica cuántas unidades hay disponibles (entre 1 y ${MAX_LISTING_STOCK}).`,
        },
      });
      return;
    }

    const contentError = validateListingContent(title, description);
    if (contentError) {
      dispatch({ type: "patch", patch: { message: contentError } });
      return;
    }

    if (existingImages.length + imageFiles.length === 0) {
      dispatch({ type: "patch", patch: { message: "Añade al menos una imagen." } });
      return;
    }

    dispatch({ type: "patch", patch: { submitting: true, message: null } });
    const crypto = parseCryptoInput(priceCrypto);

    try {
      const uploaded = await Promise.all(
        imageFiles.map((file) => uploadListingImage(file)),
      );
      const images = [...existingImages, ...uploaded].slice(0, MAX_LISTING_IMAGES);

      await updateListingDetails(listing.id, {
        title: title.trim(),
        description: description.trim(),
        categoryId,
        priceFiat: parseFloat(priceFiat),
        priceCrypto: crypto?.amount,
        cryptoSymbol: crypto?.symbol,
        paymentMethods: parsePaymentMethods(paymentMethod),
        stock: stockNum,
        images,
      });

      router.push(`/producto/${listing.slug}`);
      router.refresh();
    } catch (error) {
      dispatch({
        type: "patch",
        patch: {
          submitting: false,
          message:
            error instanceof Error
              ? error.message
              : "No se pudo guardar los cambios. Inténtalo de nuevo.",
        },
      });
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Button asChild variant="outline" size="sm">
          <Link href={`/producto/${listing.slug}`}>← Vista previa</Link>
        </Button>
        <ListingStatusBadge status={listing.status} />
      </div>

      <h1 className="text-3xl font-bold text-sc-text">Editar publicación</h1>
      <p className="mt-2 text-sc-text-muted">
        Los borradores y publicaciones en revisión solo son accesibles con su enlace
        directo.
      </p>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>{listing.title}</CardTitle>
          <CardDescription>Actualiza la información de tu producto.</CardDescription>
        </CardHeader>
        <VenderFormFields
          mode="edit"
          categories={categories}
          form={form}
          onPatch={(patch) => dispatch({ type: "patch", patch })}
          imageFiles={imageFiles}
          onImageFilesChange={setImageFiles}
          existingImages={existingImages}
          onRemoveExistingImage={(index) => {
            const url = existingImages[index];
            if (!url) return;
            setRemovedImages((current) => new Set(current).add(url));
          }}
          maxNewImages={maxNewImages}
          submitLabel="Guardar cambios"
          onSubmit={() => void handleSubmit()}
        />
      </Card>
    </div>
  );
}
