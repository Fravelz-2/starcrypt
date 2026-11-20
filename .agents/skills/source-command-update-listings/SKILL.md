---
name: "source-command-update-listings"
description: "Migrated source command `update-listings`"
---

# source-command-update-listings

Use this skill when the user asks to run the migrated source command `update-listings`.

## Command Template

# Instrucción: actualizar datos del catálogo (`src/data/` y Firestore)

## Cuándo usar este documento

Cuando el usuario **crea o edita** categorías por defecto, monedas de checkout o datos del catálogo en Firestore y quiere mantener coherencia en todo el marketplace.

## Qué debe adjuntar el usuario

1. El comando **`/update-listings`** (o este archivo) **o** indicación explícita de que aplica esta instrucción.
2. El archivo o flujo tocado, por ejemplo `src/data/categories.ts`, `src/data/fiat-currencies.ts`, `src/data/crypto-currencies.ts`, o cambios en publicaciones/vendedores vía panel o seed de Firestore.

## Qué debe hacer el asistente

1. **Leer** `src/types/marketplace.ts` — respetar tipos `Listing`, `Seller`, `Category`, `CategoryIconName`, precios fiat/crypto.
2. **Publicaciones y vendedores** viven en **Firestore** (`listings`, `sellers`). No hay arrays mock en `src/data/`; las consultas pasan por `src/lib/marketplace/queries.ts` y la caché en `queries-cached.ts`.
3. **Categorías por defecto** en `src/data/categories.ts`: `icon` debe ser un `CategoryIconName` válido (`laptop`, `shirt`, `layers`, `wrench`, `gamepad-2`, `palette`); la UI usa `CategoryIcon` / `CategoryLabel` con Lucide.
4. **Merge de categorías**: `src/lib/marketplace/category-catalog.ts` combina las de Firestore con las por defecto (Firestore gana en conflicto de `id`). Sin Firebase, `getCategories()` devuelve solo las por defecto.
5. **Categorías nuevas en runtime**: formulario `/vender` (`VenderForm`) o `POST /api/categories` → `createCategoryInFirestore` en `mutations.ts`; invalida caché con `revalidateCategories()`.
6. **Slugs únicos** en listings y sellers en Firestore; deben coincidir con rutas `/producto/[slug]` y `/vendedor/[slug]`.
7. **Referencias cruzadas**: `categoryId` en listings debe existir en el catálogo mergeado; `sellerId` debe existir en `sellers`.
8. **Sitemap**: `src/app/sitemap.ts` obtiene URLs desde Firestore vía `src/lib/marketplace/sitemap-catalog.ts` (no desde arrays estáticos).
9. **Imágenes**: URLs remotas deben estar permitidas en `next.config.ts` (`images.remotePatterns`).
10. **Corregir ortografía en español** en títulos y descripciones si detecta errores.

## Archivos relacionados

| Archivo                                   | Rol                                            |
| ----------------------------------------- | ---------------------------------------------- |
| `src/data/categories.ts`                  | Categorías por defecto (fallback sin Firebase) |
| `src/data/fiat-currencies.ts`             | Monedas fiat LATAM en checkout                 |
| `src/data/crypto-currencies.ts`           | Stablecoins en checkout crypto                 |
| `src/lib/marketplace/category-catalog.ts` | Merge categorías Firestore + defaults          |
| `src/lib/marketplace/queries.ts`          | API de lectura del catálogo                    |
| `src/lib/marketplace/mutations.ts`        | Crear categorías y publicaciones               |
| `src/app/api/categories/route.ts`         | Alta de categorías (API)                       |
| `src/types/marketplace.ts`                | Contrato de tipos                              |
| `src/app/sitemap.ts`                      | URLs públicas desde Firestore                  |

## Resultado esperado

Datos del catálogo **tipados, enlazados y listos para commit**, sin slugs rotos ni referencias huérfanas entre listings, sellers y categorías.
