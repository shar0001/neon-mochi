import { useSettingsStore } from '@/store/useSettingsStore';

const CURRENCY_FORMATS: Record<string, { locale: string; currency: string }> = {
  JPY: { locale: 'ja-JP', currency: 'JPY' },
  USD: { locale: 'en-US', currency: 'USD' },
  EUR: { locale: 'de-DE', currency: 'EUR' },
  KRW: { locale: 'ko-KR', currency: 'KRW' },
};

export function formatCurrency(amount: number, currencyOverride?: string): string {
  const currency = currencyOverride ?? useSettingsStore.getState().currency;
  const fmt = CURRENCY_FORMATS[currency] ?? CURRENCY_FORMATS.JPY;
  return new Intl.NumberFormat(fmt.locale, {
    style: 'currency',
    currency: fmt.currency,
    maximumFractionDigits: currency === 'JPY' || currency === 'KRW' ? 0 : 2,
  }).format(amount);
}
