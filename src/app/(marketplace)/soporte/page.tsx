import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Soporte",
  description:
    "Contacta con el equipo de Starcrypt para ayuda con compras, ventas y pagos.",
  alternates: { canonical: "/soporte" },
};

export default function SoportePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-sc-text">Soporte</h1>
      <p className="mt-4 text-sc-text-muted">
        ¿Problemas con un pago, un escrow o una publicación? Escríbenos a{" "}
        <a
          href="mailto:soporte@starcrypt.app"
          className="font-medium text-sc-yellow-text hover:underline"
        >
          soporte@starcrypt.app
        </a>{" "}
        indicando tu correo de cuenta y el ID de orden si aplica.
      </p>
      <p className="mt-4 text-sc-text-muted">
        Para disputas de escrow revisamos el estado en cadena y el historial de la orden
        antes de liberar fondos.
      </p>
      <p className="mt-8">
        <Link
          href="/"
          className="text-sm font-medium text-sc-yellow-text hover:underline"
        >
          ← Volver al inicio
        </Link>
      </p>
    </div>
  );
}
