import type { Metadata } from "next";

import { LegalPageShell } from "@/features/legal/components/LegalPageShell";
import { LEGAL_CONTACT_EMAIL } from "@/lib/legal/constants";

export const metadata: Metadata = {
  title: "Política de cookies",
  description: "Información sobre cookies y tecnologías similares en Starcrypt.",
  alternates: { canonical: "/cookies" },
};

export default function CookiesPage() {
  return (
    <LegalPageShell title="Política de cookies">
      <section>
        <h2>1. Qué son las cookies</h2>
        <p>
          Las cookies son pequeños archivos que se almacenan en tu dispositivo al
          visitar un sitio web. También usamos almacenamiento local del navegador para
          preferencias y sesión.
        </p>
      </section>

      <section>
        <h2>2. Cookies que utilizamos</h2>
        <h3>Necesarias (sin consentimiento)</h3>
        <ul>
          <li>
            <strong>__session</strong> — mantiene tu sesión autenticada en el servidor.
          </li>
          <li>
            <strong>starcrypt:display-preferences</strong> — moneda y cripto preferidos.
          </li>
          <li>
            <strong>starcrypt:cart</strong> — contenido del carrito de compra.
          </li>
          <li>
            <strong>starcrypt:cookie-consent</strong> — registro de tu elección sobre
            cookies analíticas.
          </li>
        </ul>

        <h3>Analíticas (requieren consentimiento)</h3>
        <ul>
          <li>
            <strong>Vercel Analytics</strong> — métricas agregadas de uso (páginas
            visitadas, rendimiento).
          </li>
          <li>
            <strong>Firebase Analytics</strong> — eventos de producto (registro,
            checkout, pagos) para mejorar la plataforma.
          </li>
        </ul>
        <p>
          Estas cookies analíticas solo se activan si aceptas en el banner de cookies.
          Puedes retirar el consentimiento borrando las cookies del sitio o rechazando
          desde el banner.
        </p>
      </section>

      <section>
        <h2>3. Cómo gestionar cookies</h2>
        <p>
          Puedes configurar tu navegador para bloquear o eliminar cookies. Ten en cuenta
          que bloquear cookies necesarias puede impedir iniciar sesión o usar el
          carrito.
        </p>
        <p>
          Para consultas:{" "}
          <a
            href={`mailto:${LEGAL_CONTACT_EMAIL}`}
            className="text-sc-yellow-text hover:underline"
          >
            {LEGAL_CONTACT_EMAIL}
          </a>
        </p>
      </section>
    </LegalPageShell>
  );
}
