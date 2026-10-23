"use client";

import { EscrowProvider } from "@/contexts/escrow-context";
import { PaymentsProvider } from "@/contexts/payments-context";
import { AuthProvider } from "@/contexts/auth-context";
import { PreferencesProvider } from "@/contexts/preferences-context";
import { CartProvider } from "@/contexts/cart-context";
import { ListingsProvider } from "@/contexts/listings-context";
import { OrdersProvider } from "@/contexts/orders-context";
import { CookieConsentBanner } from "@/components/layout/CookieConsentBanner";
import { SmoothHashScroll } from "@/components/layout/SmoothHashScroll";
import { Web3Provider } from "@/components/providers/web3-provider";
import { CookieConsentProvider } from "@/contexts/cookie-consent-context";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <CookieConsentProvider>
      <Web3Provider>
        <AuthProvider>
          <PreferencesProvider>
            <PaymentsProvider>
              <EscrowProvider>
                <CartProvider>
                  <OrdersProvider>
                    <ListingsProvider>
                      <SmoothHashScroll />
                      {children}
                      <CookieConsentBanner />
                    </ListingsProvider>
                  </OrdersProvider>
                </CartProvider>
              </EscrowProvider>
            </PaymentsProvider>
          </PreferencesProvider>
        </AuthProvider>
      </Web3Provider>
    </CookieConsentProvider>
  );
}
