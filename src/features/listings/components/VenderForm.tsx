"use client";

import { useReducer, useState } from "react";
import { useRouter } from "next/navigation";

import {
  parseCryptoInput,
  parsePaymentMethods,
} from "@/features/listings/utils/vender-form-utils";
import {
  initialVenderFormState,
  isCreatingNewCategory,
  venderFormReducer,
} from "@/features/listings/components/vender-form-state";
import { VenderFormFields } from "@/features/listings/components/VenderFormFields";
import { MarketplaceUnavailableBanner } from "@/features/listings/components/MarketplaceUnavailableBanner";
import { useAuth } from "@/contexts/auth-context";
import { useCanSellerPublish } from "@/hooks/use-seller-verified";
import { MAX_LISTING_STOCK } from "@/lib/marketplace/listing-status";
import { validateListingContent } from "@/lib/legal/prohibited-content";
import { createCategoryInFirestore } from "@/lib/marketplace/mutations";
import { isFirebaseConfigured } from "@/lib/firebase/enabled";
import { useUserListings } from "@/contexts/listings-context";
import { canSell } from "@/lib/auth/roles";
import { PermissionGate } from "@/features/auth/PermissionGate";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { Category, CategoryIconName } from "@/types/marketplace";

type VenderFormProps = {
  categories: Category[];
};

export function VenderForm({ categories }: VenderFormProps) {
  return (
    <PermissionGate permission="listings.create" title="Permiso de vendedor requerido">
      <VenderFormContent categories={categories} />
    </PermissionGate>
  );
}

function VenderFormContent({ categories }: VenderFormProps) {
  const { user, isLoading } = useAuth();
  const { publishListing } = useUserListings();
  const router = useRouter();
  const firebaseEnabled = isFirebaseConfigured();
  const sellerApproved = useCanSellerPublish();
  const [form, dispatch] = useReducer(venderFormReducer, {
    ...initialVenderFormState,
    listingStatus: sellerApproved ? initialVenderFormState.listingStatus : "draft",
  });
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
    acceptedSellerTerms,
  } = form;
  const [imageFiles, setImageFiles] = useState<File[]>([]);

  async function handleSubmit() {
    const initialStatus = form.listingStatus;
    if (!user || !canSell(user)) {
      dispatch({
        type: "patch",
        patch: { message: "Necesitas el rol de vendedor para publicar un listing." },
      });
      return;
    }
    if (!title.trim() || !description.trim() || !priceFiat) {
      dispatch({
        type: "patch",
        patch: { message: "Completa título, descripción y precio fiat." },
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

    const creatingCategory = isCreatingNewCategory(categoryId);
    if (!categoryId || (creatingCategory && !newCategoryName.trim())) {
      dispatch({
        type: "patch",
        patch: {
          message: creatingCategory
            ? "Indica el nombre de la nueva categoría."
            : "Selecciona una categoría o crea una nueva.",
        },
      });
      return;
    }

    const contentError = validateListingContent(title, description);
    if (contentError) {
      dispatch({ type: "patch", patch: { message: contentError } });
      return;
    }

    if (initialStatus !== "draft" && !sellerApproved) {
      dispatch({
        type: "patch",
        patch: {
          message:
            "Tu cuenta de vendedor debe ser aprobada por un administrador para publicar. Puedes guardar como borrador.",
          listingStatus: "draft",
        },
      });
      return;
    }

    if (initialStatus !== "draft" && !acceptedSellerTerms) {
      dispatch({
        type: "patch",
        patch: { message: "Debes aceptar los términos del vendedor para publicar." },
      });
      return;
    }

    dispatch({ type: "patch", patch: { submitting: true } });
    const crypto = parseCryptoInput(priceCrypto);
    const status = initialStatus;

    try {
      let resolvedCategoryId = categoryId;
      if (creatingCategory) {
        const category = await createCategoryInFirestore({
          name: newCategoryName.trim(),
          icon: newCategoryIcon as CategoryIconName,
        });
        resolvedCategoryId = category.id;
      }

      const listing = await publishListing(
        {
          title: title.trim(),
          description: description.trim(),
          categoryId: resolvedCategoryId,
          priceFiat: parseFloat(priceFiat),
          priceCrypto: crypto?.amount,
          cryptoSymbol: crypto?.symbol,
          paymentMethods: parsePaymentMethods(paymentMethod),
          stock: stockNum,
          status,
        },
        user.sellerId ?? user.id,
        imageFiles.length > 0 ? imageFiles : undefined,
      );

      const statusLabel =
        listing.status === "draft"
          ? "borrador"
          : listing.status === "pending"
            ? "revisión"
            : "publicado";

      dispatch({
        type: "patch",
        patch: {
          submitting: false,
          message: `Guardado como ${statusLabel}: ${listing.title}`,
        },
      });
      router.push("/panel/publicaciones");
    } catch (error) {
      dispatch({
        type: "patch",
        patch: {
          submitting: false,
          message:
            error instanceof Error
              ? error.message
              : "No se pudo guardar el listing. Inténtalo de nuevo.",
        },
      });
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
      {!firebaseEnabled && (
        <MarketplaceUnavailableBanner className="mb-6 rounded-lg border" />
      )}
      <h1 className="text-3xl font-bold text-sc-text">Publicar listing</h1>
      <p className="mt-2 text-sc-text-muted">
        {isLoading
          ? "Comprobando sesión…"
          : user
            ? `Publicando como ${user.name}.`
            : "Inicia sesión para publicar."}
      </p>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Detalles del producto</CardTitle>
          <CardDescription>Completa la información para tu listing.</CardDescription>
        </CardHeader>
        <VenderFormFields
          categories={categories}
          form={form}
          onPatch={(patch) => dispatch({ type: "patch", patch })}
          imageFiles={imageFiles}
          onImageFilesChange={setImageFiles}
          onSubmit={() => void handleSubmit()}
          identityApproved={sellerApproved}
        />
      </Card>
    </div>
  );
}
