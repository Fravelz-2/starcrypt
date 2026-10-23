# Runbook — pago atascado (Mercado Pago)

**Síntoma:** el comprador pagó en MP (sandbox o prod) pero la orden sigue `awaiting_payment` / `pending_payment` en Firestore, o el vendedor no ve **Pagado** en Panel → Ventas.

## 1. Confirmar el pago en MP

1. Mercado Pago Developers → actividad / pagos de prueba.
2. Anota `payment_id` y `external_reference` (= `orderId`).
3. Estado MP debe ser `approved`.

## 2. Revisar auditoría en Firestore

| Colección                  | Qué buscar                            |
| -------------------------- | ------------------------------------- |
| `orders/{orderId}`         | `status`, `amountFiat`, `quantity`    |
| `payments/mp-{payment_id}` | ¿Existe? `status: succeeded`          |
| `webhook_events`           | Filtrar por `mpPaymentId` → `outcome` |

Interpretación rápida:

| `outcome`                   | Significado                      | Acción                              |
| --------------------------- | -------------------------------- | ----------------------------------- |
| `paid`                      | OK                               | Si UI no refleja, refrescar / caché |
| `duplicate`                 | Replay idempotente               | OK                                  |
| `healed_paid`               | Hubo desync y se recuperó        | Revisar alerta warning              |
| `paid_without_order_update` | **Pago lockeado, orden no paid** | Paso 4                              |
| `amount_mismatch`           | Monto MP ≠ orden                 | No forzar paid; investigar precio   |
| `ignored_order_missing`     | `external_reference` inválido    | Corregir origen preference          |
| (sin eventos)               | Webhook no llegó o firma falló   | Paso 3                              |

## 3. Webhook / firma / URL

1. Logs Vercel de `POST /api/webhooks/mercadopago` (401 firma, 5xx, timeouts).
2. `MERCADOPAGO_WEBHOOK_SECRET` alineado con el secret de la app MP.
3. URL pública alcanzable: `https://<dominio>/api/webhooks/mercadopago` (no localhost sin tunnel).
4. `NEXT_PUBLIC_SITE_URL` coherente con el dominio que recibe callbacks.

## 4. Mitigar “paid sin update”

1. Si existe `payments/mp-{id}` y orden sigue awaiting → **replay** el webhook (re-notificar desde MP o re-POST firmado). El handler hace **heal** (`healed_paid`).
2. Si no hay payment doc y MP está approved → replay webhook (crea payment + finalize).
3. **No** parchear `status: paid` a mano salvo incidente documentado; si se hace, registrar en `admin_audit` y ticket.
4. Alerta: código `paid_without_order_update` (ver `src/lib/ops/alert.ts`, opcional `OPS_ALERT_WEBHOOK_URL`).

## 5. amount_mismatch

No marcar paid. Comparar `orders.amountFiat * quantity` vs `transaction_amount` MP. Revisar create-preference y cambios de precio post-checkout.

## 6. Post-incidente (5 líneas)

Fecha, orderId, mpPaymentId, outcome, mitigación. Opcional: `docs/incidents/`.

## Referencias

- Happy path: [`docs/mp-sandbox-happy-path.md`](../mp-sandbox-happy-path.md)
- Evidencia paid: [`docs/ops/paid-evidence-checklist.md`](./paid-evidence-checklist.md)
- Código: `src/lib/mercadopago/process-approved-payment.ts`
