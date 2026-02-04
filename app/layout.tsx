import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Analytics } from "@vercel/analytics/next";
import { ConditionalNavbar } from "@/components/conditional-navbar";
import { Toaster } from "@/components/ui/toaster";
import TawkChat from "@/components/tawk-chat";
import { WishlistProvider } from "@/contexts/wishlist-context";
import { CurrencyProvider } from "@/contexts/currency-context";
import { ClientWrapper } from "@/components/client-wrapper";
import { CompareBar } from "@/components/compare-feature";
import { LiveChatWidget } from "@/components/live-chat-widget";
import "./globals.css";

export const metadata: Metadata = {
  title: "Explore Cambodia - Discover Amazing Experiences",
  description: "Book unforgettable tours and experiences in Cambodia",
  generator: "Explore Cambodia",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Khmer:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className={`font-sans ${GeistSans.variable} ${GeistMono.variable} antialiased`}
      >
        <WishlistProvider>
          <CurrencyProvider>
            <ConditionalNavbar />
            <ClientWrapper>{children}</ClientWrapper>
            {/* <CompareBar /> */}
            {/* <LiveChatWidget /> */}
            <Toaster />
          </CurrencyProvider>
        </WishlistProvider>
        <Analytics />
      </body>
    </html>
  );
}
