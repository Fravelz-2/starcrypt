import type { Metadata } from "next";
import Link from "next/link";

import { LegalPageShell } from "@/features/legal/components/LegalPageShell";
import {
  LEGAL_CONTACT_EMAIL,
  LEGAL_ENTITY_NAME,
  LEGAL_JURISDICTION,
} from "@/lib/legal/constants";
import { MARKETPLACE_SCOPE_NOTE } from "@/content/marketplace-scope";
import { PLATFORM_FEE_PERCENT } from "@/types/payment";

export const metadata: Metadata = {
  title: "Términos de uso",
  description:
    "Términos de uso del marketplace Starcrypt para compradores y vendedores.",
  alternates: { canonical: "/terminos" },
};

export default function TerminosPage() {
  return (
    <LegalPageShell title="Términos de uso">
      <section>
        <h2>1. Objeto y naturaleza del servicio</h2>
        <p>
          {LEGAL_ENTITY_NAME} es un marketplace de persona a persona (C2C) que facilita
          la publicación, descubrimiento y compraventa de bienes entre usuarios, con
          opciones de pago en moneda fiat LATAM (Mercado Pago) y criptoactivos
          (USDT/USDC mediante escrow). {LEGAL_ENTITY_NAME} actúa como intermediario
          tecnológico, no como vendedor de los productos listados salvo indicación
          expresa.
        </p>
        <p>{MARKETPLACE_SCOPE_NOTE}</p>
      </section>

      <section>
        <h2>2. Requisitos de uso</h2>
        <ul>
          <li>Debes ser mayor de 18 años y tener capacidad legal para contratar.</li>
          <li>
            Debes proporcionar información veraz y mantener la seguridad de tu cuenta.
          </li>
          <li>
            Al registrarte aceptas estos términos y la{" "}
            <Link href="/privacidad" className="text-sc-yellow-text hover:underline">
              Política de privacidad
            </Link>
            .
          </li>
        </ul>
      </section>

      <section>
        <h2>3. Compradores</h2>
        <p>
          Eres responsable de revisar la descripción, precio, método de pago y perfil
          del vendedor antes de confirmar una compra. Los pagos fiat se procesan a
          través de proveedores externos; los pagos crypto se realizan mediante depósito
          en la dirección de escrow indicada en checkout.
        </p>
        <p>
          Consulta la{" "}
          <Link href="/reembolsos" className="text-sc-yellow-text hover:underline">
            Política de reembolsos y disputas
          </Link>{" "}
          para conocer plazos y procedimientos.
        </p>
      </section>

      <section>
        <h2>4. Vendedores</h2>
        <p>
          Al publicar en la plataforma declaras que tienes derecho a vender el producto,
          que la información es veraz y que cumples la normativa fiscal y de consumo
          aplicable en tu jurisdicción. {LEGAL_ENTITY_NAME} retiene una comisión del{" "}
          {PLATFORM_FEE_PERCENT} % sobre el importe de la transacción. Los fondos se
          liberan al vendedor según el flujo de pago (fiat o escrow) y la política de
          retiros.
        </p>
        <p>
          Las publicaciones pueden quedar en estado &quot;en revisión&quot; antes de
          activarse. Nos reservamos el derecho de rechazar o retirar contenido que
          infrinja la{" "}
          <Link href="/prohibidos" className="text-sc-yellow-text hover:underline">
            Política de contenidos prohibidos
          </Link>
          .
        </p>
      </section>

      <section>
        <h2>5. Pagos, comisiones y escrow</h2>
        <p>
          Los cobros fiat en LATAM los procesa Mercado Pago bajo sus propios términos.
          Los depósitos crypto se verifican on-chain; la liberación al vendedor requiere
          confirmación del comprador o resolución de disputa por soporte. No
          garantizamos cotizaciones de cambio ni la ausencia de volatilidad en
          criptoactivos.
        </p>
      </section>

      <section>
        <h2>6. Conducta prohibida</h2>
        <p>
          Queda prohibido el fraude, suplantación, evasión de comisiones, lavado de
          activos, publicación de bienes ilegales o contenido que infrinja derechos de
          terceros. Podemos suspender cuentas y retener fondos mientras investigamos
          incidencias graves.
        </p>
      </section>

      <section>
        <h2>7. Limitación de responsabilidad</h2>
        <p>
          En la medida permitida por la ley, {LEGAL_ENTITY_NAME} no responde por la
          calidad, legalidad o entrega de productos ofrecidos por terceros, ni por
          fallos de redes blockchain o proveedores de pago. Nuestra responsabilidad se
          limita a la prestación diligente del servicio de intermediación.
        </p>
      </section>

      <section>
        <h2>8. Ley aplicable y contacto</h2>
        <p>
          Estos términos se rigen por la legislación de {LEGAL_JURISDICTION}. Para
          consultas:{" "}
          <a
            href={`mailto:${LEGAL_CONTACT_EMAIL}`}
            className="text-sc-yellow-text hover:underline"
          >
            {LEGAL_CONTACT_EMAIL}
          </a>
          .
        </p>
      </section>
    </LegalPageShell>
  );
}
