# Checklist — evidencia de orden paid (humano)

**Estado Oleada 2 / S2-1:** pendiente de corrida sandbox real.  
Este archivo es la lista para **adjuntar prueba** tras un pago aprobado end-to-end.  
**No marcar S2-1 cerrado ni afirmar “orden paid” sin completar la sección Evidencia adjunta.**

## Antes de correr

Seguir [`docs/mp-sandbox-happy-path.md`](../mp-sandbox-happy-path.md):

- [ ] Credenciales sandbox MP (`MERCADOPAGO_ACCESS_TOKEN` TEST-…, `MERCADOPAGO_WEBHOOK_SECRET`)
- [ ] Firebase Admin + `NEXT_PUBLIC_SITE_URL` públicos para webhook
- [ ] Buyer ≠ seller; listing `active` con `paymentMethods` fiat

## Tras el pago aprobado

Adjuntar (issue, PR o carpeta `docs/ops/evidence/` — **sin secretos**):

| #   | Evidencia                                                                    | Notas       |
| --- | ---------------------------------------------------------------------------- | ----------- |
| 1   | `orderId` + screenshot o export Firestore `orders/{id}` con `status: "paid"` | Obligatoria |
| 2   | Doc `payments/mp-{payment_id}` (`status: succeeded`, mismo `orderId`)        | Obligatoria |
| 3   | Fila `webhook_events` con `outcome: "paid"` (o `healed_paid` si hubo heal)   | Obligatoria |
| 4   | Captura Panel vendedor → Ventas mostrando **Pagado**                         | Obligatoria |
| 5   | Replay del mismo webhook → `outcome: "duplicate"` / sin doble cobro de stock | Recomendada |
| 6   | Fecha/hora UTC y entorno (preview URL / local+tunnel)                        | Obligatoria |

## Evidencia adjunta

_Rellenar solo después de la corrida real:_

| Campo                | Valor       |
| -------------------- | ----------- |
| Fecha (UTC)          | _pendiente_ |
| Entorno / URL        | _pendiente_ |
| orderId              | _pendiente_ |
| mpPaymentId          | _pendiente_ |
| Path captura / issue | _pendiente_ |
| Replay duplicate OK  | _pendiente_ |

## Verificación automática (no sustituye paid real)

```bash
pnpm test -- src/lib/mercadopago/process-approved-payment.test.ts
pnpm test -- src/lib/orders/transitions.test.ts
```

## Firma honesta

Hasta que la tabla **Evidencia adjunta** esté completa con datos reales:

> **S2-1 no está cerrado.** El código soporta paid + idempotencia; falta la corrida humana con sandbox MP.
