import { getLocales } from 'expo-localization';

import { en, type Dictionary } from '@/i18n/en';
import { uk } from '@/i18n/uk';

export type Locale = 'en' | 'uk';

/**
 * The app speaks the phone's language: Ukrainian if it is the first preferred language, else
 * English. Changing the app's language in the phone settings restarts the app, so this is read once.
 */
export function pickLocale(languageCodes: (string | null | undefined)[]): Locale {
  return languageCodes[0] === 'uk' ? 'uk' : 'en';
}

export const locale: Locale = pickLocale(getLocales().map((l) => l.languageCode));

export const t: Dictionary = locale === 'uk' ? uk : en;

/** For Intl: British English (24-hour clock, day first) or Ukrainian. */
export const intlLocale = locale === 'uk' ? 'uk-UA' : 'en-GB';

export function dictionary(of: Locale): Dictionary {
  return of === 'uk' ? uk : en;
}
