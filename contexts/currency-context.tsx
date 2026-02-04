"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

type Currency = "USD" | "EUR" | "KHR" | "THB" | "CNY";

interface ExchangeRates {
  USD: number;
  EUR: number;
  KHR: number;
  THB: number;
  CNY: number;
}

interface CurrencyContextType {
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  formatPrice: (amount: number, showSymbol?: boolean) => string;
  convertPrice: (amountUSD: number) => number;
  exchangeRates: ExchangeRates;
  currencySymbol: string;
}

const defaultRates: ExchangeRates = {
  USD: 1,
  EUR: 0.92,
  KHR: 4100,
  THB: 35.5,
  CNY: 7.25,
};

const currencySymbols: Record<Currency, string> = {
  USD: "$",
  EUR: "€",
  KHR: "៛",
  THB: "฿",
  CNY: "¥",
};

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<Currency>("USD");
  const [exchangeRates, setExchangeRates] = useState<ExchangeRates>(defaultRates);

  // Load saved currency preference
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("preferred_currency") as Currency;
      if (saved && currencySymbols[saved]) {
        setCurrencyState(saved);
      }
    }
  }, []);

  // Fetch exchange rates (using default rates for now)
  useEffect(() => {
    // In production, you would fetch from an API like:
    // https://api.exchangerate-api.com/v4/latest/USD
    setExchangeRates(defaultRates);
  }, []);

  const setCurrency = (newCurrency: Currency) => {
    setCurrencyState(newCurrency);
    if (typeof window !== "undefined") {
      localStorage.setItem("preferred_currency", newCurrency);
    }
  };

  const convertPrice = (amountUSD: number): number => {
    return amountUSD * exchangeRates[currency];
  };

  const formatPrice = (amount: number, showSymbol = true): string => {
    const converted = convertPrice(amount);
    const symbol = showSymbol ? currencySymbols[currency] : "";
    
    if (currency === "KHR") {
      return `${symbol}${Math.round(converted).toLocaleString()}`;
    }
    
    return `${symbol}${converted.toFixed(2)}`;
  };

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        setCurrency,
        formatPrice,
        convertPrice,
        exchangeRates,
        currencySymbol: currencySymbols[currency],
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (context === undefined) {
    throw new Error("useCurrency must be used within a CurrencyProvider");
  }
  return context;
}

// Currency Selector Component
export function CurrencySelector({ className = "" }: { className?: string }) {
  const { currency, setCurrency } = useCurrency();

  const currencies: { code: Currency; name: string; symbol: string }[] = [
    { code: "USD", name: "US Dollar", symbol: "$" },
    { code: "EUR", name: "Euro", symbol: "€" },
    { code: "KHR", name: "Khmer Riel", symbol: "៛" },
    { code: "THB", name: "Thai Baht", symbol: "฿" },
    { code: "CNY", name: "Chinese Yuan", symbol: "¥" },
  ];

  return (
    <select
      value={currency}
      onChange={(e) => setCurrency(e.target.value as Currency)}
      className={`bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cambodia-500 ${className}`}
      aria-label="Select currency"
      title="Select currency"
    >
      {currencies.map((c) => (
        <option key={c.code} value={c.code}>
          {c.symbol} {c.code} - {c.name}
        </option>
      ))}
    </select>
  );
}
