import type { Metadata } from "next";

import { LegalPageShell } from "@/features/legal/components/LegalPageShell";
import { LEGAL_CONTACT_EMAIL } from "@/lib/legal/constants";

export const metadata: Metadata = {
  title: "Contenidos prohibidos",
  description: "Productos y conductas no permitidas en el marketplace Starcrypt.",
  alternates: { canonical: "/prohibidos" },
};

export default function ProhibidosPage() {
  return (
    <LegalPageShell title="Contenidos prohibidos">
      <section>
        <h2>1. Productos y servicios prohibidos</h2>
        <p>No está permitido publicar ni vender:</p>
        <ul>
          <li>
            Drogas, estupefacientes, medicamentos con receta o sustancias controladas.
          </li>
          <li>Armas, munición, explosivos o material bélico.</li>
          <li>
            Productos falsificados, réplicas no declaradas o que infrinjan marcas.
          </li>
          <li>
            Cuentas hackeadas, credenciales robadas, malware o herramientas de fraude.
          </li>
          <li>Contenido sexual explícito involucrando menores o no consentido.</li>
          <li>Datos personales de terceros obtenidos ilegalmente.</li>
          <li>Animales vivos protegidos o especies en peligro.</li>
          <li>Productos robados o de procedencia ilícita.</li>
          <li>
            Servicios de lavado de dinero, esquemas piramidales o apuestas no reguladas.
          </li>
          <li>
            Cualquier bien o servicio cuya venta esté prohibida en la jurisdicción del
            vendedor o comprador.
          </li>
        </ul>
      </section>

      <section>
        <h2>2. Conductas prohibidas</h2>
        <ul>
          <li>Publicar información falsa o engañosa sobre productos.</li>
          <li>Manipular valoraciones o crear cuentas múltiples para fraude.</li>
          <li>
            Evadir comisiones de la plataforma o pagos fuera del sistema acordado.
          </li>
          <li>Acoso, amenazas o discriminación hacia otros usuarios.</li>
          <li>Usar la plataforma para actividades de blanqueo de capitales.</li>
        </ul>
      </section>

      <section>
        <h2>3. Moderación y consecuencias</h2>
        <p>
          Las publicaciones pueden requerir revisión antes de activarse. Nos reservamos
          el derecho de retirar contenido, suspender cuentas y retener fondos mientras
          investigamos infracciones graves, sin perjuicio de acciones legales.
        </p>
      </section>

      <section>
        <h2>4. Denunciar contenido</h2>
        <p>
          Si encuentras una publicación que infringe estas normas, usa el botón
          &quot;Denunciar&quot; en la ficha del producto o escribe a{" "}
          <a
            href={`mailto:${LEGAL_CONTACT_EMAIL}`}
            className="text-sc-yellow-text hover:underline"
          >
            {LEGAL_CONTACT_EMAIL}
          </a>{" "}
          con el enlace del producto y una descripción del motivo.
        </p>
      </section>
    </LegalPageShell>
  );
}
