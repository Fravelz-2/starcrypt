# Mercado Pago sandbox — happy path (Oleada 2 / S2-1)

Reproducible fiat flow: **order → redirect → webhook → paid**. Crypto stays off (`NEXT_PUBLIC_CRYPTO_ENABLED=false`).

> **Evidencia paid:** completar [`docs/ops/paid-evidence-checklist.md`](./ops/paid-evidence-checklist.md) tras una corrida real. No afirmar orden paid sin esa evidencia.

## Prerequisites

1. Firebase Admin + client configured (`.env.local`).
2. Sandbox credentials:
   - `MERCADOPAGO_ACCESS_TOKEN` (TEST-…)
   - `MERCADOPAGO_WEBHOOK_SECRET`
3. `NEXT_PUBLIC_SITE_URL` pointing at the tunnel/ngrok or deployed preview that MP can reach for webhooks.
4. Optional ops: `OPS_ALERT_WEBHOOK_URL` for Slack/Discord-style alerts on `paid_without_order_update`.
5. Two users: **buyer** ≠ **seller** (seller owns an `active` listing with `paymentMethods` including `fiat`).

## Steps

1. Sign in as **seller** → publish/activate a listing with fiat.
2. Sign in as **buyer** → open product → **Finalizar compra**.
3. Accept legal gate (keyboard: tab to checkboxes → Confirmar).
4. Click **Pagar con Mercado Pago** → API creates order `created` then `awaiting_payment` and returns `initPoint`.
5. Complete payment in MP sandbox (approved test card).
6. MP POSTs `/api/webhooks/mercadopago` with signed payload.
7. Server runs `processApprovedMercadoPagoPayment` → order `paid`, `payments/mp-{id}`, `webhook_events` log.
8. Seller opens **Panel → Ventas** (or Cuenta vendedor) and sees the **Pagado** order.
9. Fill [`docs/ops/paid-evidence-checklist.md`](./ops/paid-evidence-checklist.md) with orderId / paymentId / screenshots.

## Verify without UI

```bash
pnpm test -- src/lib/mercadopago/process-approved-payment.test.ts
pnpm test -- src/lib/orders/transitions.test.ts
```

Replay the same webhook twice: second call must return `duplicate` / `{ received: true }` without changing order state.

If payment doc exists and order is still awaiting, a replay **heals** (`healed_paid`) and emits a warning alert.

## Failure checklist

| Symptom                     | Check                                                                                                                 |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| 503 on create-preference    | MP token / Firebase Admin                                                                                             |
| 400 Firma inválida          | `MERCADOPAGO_WEBHOOK_SECRET` + `x-signature`                                                                          |
| Order stuck awaiting        | Webhook URL public? `webhook_events` outcome? → [`docs/ops/runbook-pago-atascado.md`](./ops/runbook-pago-atascado.md) |
| `paid_without_order_update` | Payment locked, finalize failed — replay/heal; see ops alert                                                          |
| amount_mismatch             | Server locked price vs MP `transaction_amount`                                                                        |

## Related

- Runbook stuck payment: [`docs/ops/runbook-pago-atascado.md`](./ops/runbook-pago-atascado.md)
- Paid evidence checklist: [`docs/ops/paid-evidence-checklist.md`](./ops/paid-evidence-checklist.md)
- ADR crypto off: [`docs/adr/0001-crypto-no-2026.md`](./adr/0001-crypto-no-2026.md)
