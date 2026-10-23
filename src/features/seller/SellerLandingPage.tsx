import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { sellerFaqs } from "@/features/seller/seller-landing-content";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function SellerLandingPage() {
  return (
    <div>
      <section className="border-b border-sc-border bg-sc-bg-elevated">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-medium text-sc-yellow-text">
              Centro de vendedores
            </p>
            <h1 className="mt-4 text-4xl font-bold tracking-tight text-sc-text sm:text-5xl lg:text-6xl">
              Publica y cobra con Mercado Pago
            </h1>
            <p className="mt-6 text-lg text-sc-text-muted">
              Listings con pago fiat LATAM vía Mercado Pago y un panel aparte de la
              experiencia de compra. Crypto y escrow están aplazados (no producción en
              2026).
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Button asChild size="lg">
                <Link href="/vender">
                  Empezar a vender
                  <ArrowRightIcon className="size-4" />
                </Link>
              </Button>
              <Button asChild variant="secondary" size="lg">
                <Link href="/panel">Ir al panel</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-sc-border bg-sc-bg-elevated">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <h2 className="text-3xl font-bold text-sc-text">
                Cómo funciona vender en Starcrypt
              </h2>
              <ul className="mt-6 space-y-4 text-sc-text-muted">
                <li>
                  <strong className="text-sc-text">Publica</strong> — Fotos, precio y
                  detalle del producto.
                </li>
                <li>
                  <strong className="text-sc-text">Mercado Pago</strong> — El comprador
                  paga en fiat LATAM; no hay escrow crypto en producción.
                </li>
                <li>
                  <strong className="text-sc-text">Panel</strong> — Ventas,
                  publicaciones y cobros en /panel.
                </li>
              </ul>
              <Button asChild className="mt-8" size="lg">
                <Link href="/vender">Publicar mi primer producto</Link>
              </Button>
            </div>
            <Card>
              <CardHeader>
                <CardTitle>Flujo del vendedor</CardTitle>
                <CardDescription>De cero a tu primera venta</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-sc-text-muted">
                <p>
                  <span className="font-semibold text-sc-yellow-text">1.</span> Crea tu
                  cuenta e ingresa al panel de vendedor
                </p>
                <p>
                  <span className="font-semibold text-sc-yellow-text">2.</span> Publica
                  tu producto con fotos y precio
                </p>
                <p>
                  <span className="font-semibold text-sc-yellow-text">3.</span> Recibe
                  pedidos — el comprador paga con Mercado Pago
                </p>
                <p>
                  <span className="font-semibold text-sc-yellow-text">4.</span> Envía el
                  producto y gestiona el cobro desde el panel
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-center text-3xl font-bold text-sc-text">
          Preguntas frecuentes
        </h2>
        <div className="mt-10 space-y-4">
          {sellerFaqs.map((faq) => (
            <Card key={faq.question}>
              <CardHeader>
                <CardTitle className="text-base">{faq.question}</CardTitle>
                <CardDescription className="text-sm leading-relaxed">
                  {faq.answer}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      <section className="border-t border-sc-border bg-sc-bg-elevated">
        <div className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-sc-text">Listo para publicar</h2>
          <p className="mt-4 text-sc-text-muted">
            Abre el panel y crea tu primer listing.
          </p>
          <Button asChild size="lg" className="mt-8">
            <Link href="/vender">Empezar a vender</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
