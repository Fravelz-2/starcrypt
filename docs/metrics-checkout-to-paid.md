# Métrica: % checkouts → paid

**Ticket:** S3-3 (Plan 12 Oleada 3).

## Definición

| Concepto     | Qué cuenta                                                                                                                                        |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Checkout** | Orden cuyo estado normalizado ya no es `created`: `awaiting_payment` (o legacy `pending_payment`), `paid`, `shipped`, `delivered`, o `cancelled`. |
| **Paid**     | Orden en `paid`, `shipped` o `delivered` (llegó a dinero confirmado; el fulfillment posterior sigue contando).                                    |
| **%**        | `paid / checkouts * 100` (1 decimal). `null` si `checkouts === 0`.                                                                                |

Implementación: `src/lib/admin/checkout-conversion.ts` → expuesto en admin metrics (`checkoutConversion`) y dashboard `/admin`.

## Cómo leerla

1. Admin con Firebase configurado → `/admin` → tarjeta **Checkout → paid**.
2. API: `GET /api/admin/metrics` → campo `checkoutConversion`.
3. Fórmula unit-tested en `src/lib/admin/checkout-conversion.test.ts`.

## Caveats

- `cancelled` cuenta como checkout (no paid). Si se canceló desde `created` sin preference MP, puede sobrestimar ligeramente los checkouts.
- Órdenes solo `created` (fallo antes de preference) **no** cuentan.
- No es funnel de analytics de producto (Vercel/GA); es ratio operativo sobre colección `orders`.

## Relacionado

- Happy path sandbox: [`mp-sandbox-happy-path.md`](./mp-sandbox-happy-path.md)
- Evidencia paid: [`ops/paid-evidence-checklist.md`](./ops/paid-evidence-checklist.md)
