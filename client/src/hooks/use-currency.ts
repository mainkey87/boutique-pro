import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Currency = "EUR";

interface CurrencyState {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  format: (amount: number | string) => string;
}

export const useCurrencyStore = create<CurrencyState>()(
  persist(
    (set) => ({
      currency: "EUR",
      setCurrency: (currency) => set({ currency }),
      format: (amount: number | string) => {
        const value = Number(amount);
        return new Intl.NumberFormat("fr-FR", {
          style: "currency",
          currency: "EUR",
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }).format(Number.isFinite(value) ? value : 0);
      },
    }),
    { name: "luxe-currency" }
  )
);
