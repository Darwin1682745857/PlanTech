"use client"

import { LanguageProvider } from "@/lib/language-context"
import { CurrencyProvider } from "@/contexts/currency-context"
import { WishlistProvider } from "@/contexts/wishlist-context"

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LanguageProvider>
      <CurrencyProvider>
        <WishlistProvider>
          {children}
        </WishlistProvider>
      </CurrencyProvider>
    </LanguageProvider>
  )
}