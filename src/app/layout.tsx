import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";

import { AppProviders } from "@/components/providers/app-providers";
import { ConditionalAnalytics } from "@/components/providers/conditional-analytics";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { AuthLoginDialog } from "@/features/auth/AuthLoginDialog";
import { getSiteUrl } from "@/lib/site";

import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const siteName = "Starcrypt";
const title = "Starcrypt — Marketplace C2C con Mercado Pago";
const description =
  "Marketplace C2C con pagos fiat LATAM vía Mercado Pago. Crypto, wallet y escrow están aplazados; no hay escrow en producción en 2026.";
const ogImageAlt =
  "Starcrypt — Marketplace C2C con Mercado Pago. Crypto y escrow aplazados.";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: title,
    template: `%s | ${siteName}`,
  },
  description,
  keywords: [
    "marketplace",
    "Mercado Pago",
    "fiat",
    "LATAM",
    "comprar",
    "vender",
    "C2C",
    "Starcrypt",
  ],
  authors: [{ name: siteName }],
  creator: siteName,
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: "/",
    siteName,
    title,
    description,
    images: [
      {
        url: "/opengraph-image.png",
        width: 1200,
        height: 630,
        alt: ogImageAlt,
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/twitter-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "/",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${inter.variable} dark`} suppressHydrationWarning>
      <body className="min-h-screen font-sans">
        <ThemeProvider>
          <AppProviders>
            {children}
            <AuthLoginDialog />
            <ConditionalAnalytics />
          </AppProviders>
        </ThemeProvider>
      </body>
    </html>
  );
}
