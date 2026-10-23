import type { Metadata } from "next";

import { LegalPageShell } from "@/features/legal/components/LegalPageShell";
import { LEGAL_CONTACT_EMAIL } from "@/lib/legal/constants";

export const metadata: Metadata = {
  title: "Reembolsos y disputas",
  description:
    "Política de devoluciones, reembolsos y resolución de disputas en Starcrypt.",
  alternates: { canonical: "/reembolsos" },
};

export default function ReembolsosPage() {
  return (
    <LegalPageShell title="Reembolsos y disputas">
      <section>
        <h2>1. Naturaleza C2C</h2>
        <p>
          Starcrypt conecta compradores y vendedores particulares o profesionales. La
          relación contractual de compraventa es entre ambas partes; la plataforma
          facilita el pago y la resolución de incidencias.
        </p>
      </section>

      <section>
        <h2>2. Antes de comprar</h2>
        <p>
          Revisa la descripción, fotos, valoraciones del vendedor y método de envío
          acordado. Contacta al vendedor por soporte si necesitas aclaraciones antes de
          pagar.
        </p>
      </section>

      <section>
        <h2>3. Pagos fiat LATAM (Mercado Pago)</h2>
        <ul>
          <li>
            Tras un pago exitoso, el vendedor debe enviar el producto o cumplir lo
            acordado.
          </li>
          <li>
            Si no recibes el producto o no coincide con la descripción, contacta a{" "}
            {LEGAL_CONTACT_EMAIL} en un plazo de 14 días desde la compra, indicando el
            ID de orden.
          </li>
          <li>
            Evaluaremos el caso y, si procede, gestionaremos reembolso o retención de
            fondos pendientes de payout al vendedor.
          </li>
          <li>
            Los chargebacks bancarios se rigen por las políticas del emisor de la
            tarjeta y del proveedor de pago.
          </li>
        </ul>
      </section>

      <section>
        <h2>4. Pagos crypto (escrow)</h2>
        <ul>
          <li>
            Los fondos quedan bloqueados hasta que confirmes recepción o se resuelva una
            disputa.
          </li>
          <li>
            El vendedor marca el pedido como enviado; tú confirmas la recepción para
            liberar el pago.
          </li>
          <li>
            Si hay conflicto, escribe a soporte con el ID de orden y hash de
            transacción. Revisamos el estado on-chain y el historial antes de decidir.
          </li>
          <li>
            Las transacciones blockchain son irreversibles una vez liberadas; actúa con
            diligencia antes de confirmar.
          </li>
        </ul>
      </section>

      <section>
        <h2>5. Derecho de desistimiento (UE)</h2>
        <p>
          Si el vendedor actúa como profesional y la compra es a distancia, puede
          aplicarse el derecho de desistimiento de 14 días para bienes, salvo
          excepciones legales (contenido digital entregado, bienes personalizados,
          etc.). En ventas entre particulares ocasionales este derecho puede no aplicar;
          consulta la normativa de tu país.
        </p>
      </section>

      <section>
        <h2>6. Plazos de respuesta</h2>
        <p>
          Respondemos solicitudes de disputa en un plazo orientativo de 5 días hábiles.
          Casos complejos (verificación on-chain, chargebacks) pueden requerir más
          tiempo.
        </p>
      </section>
    </LegalPageShell>
  );
}
