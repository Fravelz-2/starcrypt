import type { Metadata } from "next";
import Link from "next/link";

import { LegalPageShell } from "@/features/legal/components/LegalPageShell";
import { LEGAL_CONTACT_EMAIL, LEGAL_ENTITY_NAME } from "@/lib/legal/constants";

export const metadata: Metadata = {
  title: "Política de privacidad",
  description: "Cómo Starcrypt trata tus datos personales conforme al RGPD.",
  alternates: { canonical: "/privacidad" },
};

export default function PrivacidadPage() {
  return (
    <LegalPageShell title="Política de privacidad">
      <section>
        <h2>1. Responsable del tratamiento</h2>
        <p>
          {LEGAL_ENTITY_NAME} (contacto:{" "}
          <a
            href={`mailto:${LEGAL_CONTACT_EMAIL}`}
            className="text-sc-yellow-text hover:underline"
          >
            {LEGAL_CONTACT_EMAIL}
          </a>
          ) es responsable del tratamiento de los datos personales recogidos a través de
          esta plataforma.
        </p>
      </section>

      <section>
        <h2>2. Datos que recopilamos</h2>
        <ul>
          <li>
            <strong>Cuenta:</strong> correo, nombre, roles (comprador/vendedor),
            preferencias de moneda, foto de perfil.
          </li>
          <li>
            <strong>Actividad comercial:</strong> publicaciones, pedidos, pagos,
            reseñas, carrito.
          </li>
          <li>
            <strong>Wallet (opcional):</strong> dirección pública de blockchain
            conectada.
          </li>
          <li>
            <strong>Pagos:</strong> metadatos de transacción; los datos de tarjeta los
            procesan Mercado Pago directamente.
          </li>
          <li>
            <strong>Técnicos:</strong> cookies necesarias, y analítica solo con tu
            consentimiento (ver{" "}
            <Link href="/cookies" className="text-sc-yellow-text hover:underline">
              Política de cookies
            </Link>
            ).
          </li>
        </ul>
      </section>

      <section>
        <h2>3. Finalidades y bases legales</h2>
        <ul>
          <li>
            <strong>Ejecución del contrato:</strong> registro, compras, ventas, escrow y
            soporte.
          </li>
          <li>
            <strong>Interés legítimo:</strong> seguridad, prevención de fraude, mejora
            del servicio.
          </li>
          <li>
            <strong>Consentimiento:</strong> cookies analíticas y comunicaciones
            comerciales opcionales.
          </li>
          <li>
            <strong>Obligación legal:</strong> conservación de registros fiscales y
            respuesta a autoridades.
          </li>
        </ul>
      </section>

      <section>
        <h2>4. Destinatarios y transferencias</h2>
        <p>
          Compartimos datos con proveedores que nos prestan servicios: Firebase/Google
          (hosting y autenticación), Mercado Pago, Vercel (alojamiento). Algunos pueden
          estar fuera del EEE; en esos casos aplicamos cláusulas contractuales tipo u
          otras garantías reconocidas por el RGPD.
        </p>
        <p>No vendemos tus datos personales a terceros.</p>
      </section>

      <section>
        <h2>5. Plazos de conservación</h2>
        <p>
          Conservamos los datos mientras mantengas tu cuenta activa y el tiempo
          necesario para cumplir obligaciones legales (p. ej. registros contables hasta
          6 años). Los datos de pedidos y pagos se conservan para gestión de disputas y
          auditoría.
        </p>
      </section>

      <section>
        <h2>6. Tus derechos</h2>
        <p>
          Puedes ejercer acceso, rectificación, supresión, limitación, oposición y
          portabilidad escribiendo a {LEGAL_CONTACT_EMAIL}. También puedes presentar
          reclamación ante la Agencia Española de Protección de Datos (AEPD).
        </p>
        <p>
          Para solicitar la eliminación de tu cuenta y datos asociados, usa el{" "}
          <Link
            href="/privacidad#borrado"
            className="text-sc-yellow-text hover:underline"
          >
            formulario de solicitud de borrado
          </Link>{" "}
          al final de esta página.
        </p>
      </section>

      <section id="borrado">
        <h2>7. Solicitud de borrado de datos</h2>
        <p>
          Si deseas eliminar tu cuenta, envía una solicitud desde{" "}
          <Link
            href="/cuenta/privacidad"
            className="text-sc-yellow-text hover:underline"
          >
            tu cuenta → Privacidad
          </Link>{" "}
          o por correo a {LEGAL_CONTACT_EMAIL} indicando el email de registro.
          Procesaremos la solicitud en un plazo máximo de 30 días, salvo obligación
          legal de conservar ciertos registros (pedidos completados, facturación).
        </p>
      </section>
    </LegalPageShell>
  );
}
