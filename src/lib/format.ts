/** Price from minor units: 4500 → "€45.00" / "45,00 €" (the symbol, not "EUR", in every language). */
export function formatPrice(cents: number, currency: string, locale: string): string {
  const text = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
  }).format(cents / 100);
  // Some phones ignore narrowSymbol for some languages (iOS writes "45,00 EUR" in Ukrainian).
  return text.replace(currency, currencySymbol(currency));
}

function currencySymbol(currency: string): string {
  const sample = new Intl.NumberFormat('en', {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
  }).format(0);
  return sample.replace(/[\d.,\s]/g, '') || currency;
}

/** Duration in minutes, in words from the dictionary: 90 → "1 h 30 min" / "1 год 30 хв". */
export function formatDuration(minutes: number, words: (h: number, m: number) => string): string {
  return words(Math.floor(minutes / 60), minutes % 60);
}
