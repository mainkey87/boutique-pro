export const EURO_RATE = 0.935;
export const PROMO_PERCENT = 10;
export const PROMO_MULTIPLIER = (100 - PROMO_PERCENT) / 100;

function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function getBasePriceUSD(price: number | string): number {
  const amount = Number(price);
  return Number.isFinite(amount) ? amount : 0;
}

export function getDiscountedPriceUSD(price: number | string): number {
  return roundCurrency(getBasePriceUSD(price) * PROMO_MULTIPLIER);
}

export function convertUsdToEur(amountUsd: number): number {
  return roundCurrency(amountUsd * EURO_RATE);
}

export function getOriginalPriceEUR(price: number | string): number {
  return convertUsdToEur(getBasePriceUSD(price));
}

export function getDiscountedPriceEUR(price: number | string): number {
  return convertUsdToEur(getDiscountedPriceUSD(price));
}

export function getDiscountAmountEUR(price: number | string): number {
  return roundCurrency(getOriginalPriceEUR(price) - getDiscountedPriceEUR(price));
}

export function getDiscountedUnitAmountCents(price: number | string): number {
  return Math.round(getDiscountedPriceEUR(price) * 100);
}

export function getPricingSummary(price: number | string) {
  return {
    originalUsd: getBasePriceUSD(price),
    discountedUsd: getDiscountedPriceUSD(price),
    originalEur: getOriginalPriceEUR(price),
    discountedEur: getDiscountedPriceEUR(price),
    discountAmountEur: getDiscountAmountEUR(price),
    discountPercent: PROMO_PERCENT,
  };
}