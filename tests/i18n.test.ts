import { pickLocale } from '@/i18n';
import { en } from '@/i18n/en';
import { uk } from '@/i18n/uk';

test('Ukrainian only when it is the first preferred language', () => {
  expect(pickLocale(['uk', 'en'])).toBe('uk');
  expect(pickLocale(['en', 'uk'])).toBe('en');
  expect(pickLocale(['pl'])).toBe('en');
  expect(pickLocale([null])).toBe('en');
  expect(pickLocale([])).toBe('en');
});

/** Every text in English has a Ukrainian twin of the same kind (plain text or a function). */
function shape(value: unknown): unknown {
  if (typeof value === 'string') return 'text';
  if (typeof value === 'function') return `fn/${value.length}`;
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, v]) => [key, shape(v)]),
  );
}

test('the Ukrainian dictionary matches the English one', () => {
  expect(shape(uk)).toEqual(shape(en));
});

test('no Ukrainian text is left empty or in English by mistake', () => {
  const texts: string[] = [];
  const walk = (value: unknown) => {
    if (typeof value === 'string') texts.push(value);
    else if (typeof value === 'object' && value) Object.values(value).forEach(walk);
  };
  walk(uk);
  for (const text of texts) expect(text.trim()).not.toBe('');
  // Brand names and "Email" (as written in Ukrainian apps) may stay in Latin letters; every other
  // text must contain Cyrillic.
  const latinOnly = texts.filter((s) => !/[а-яіїєґ]/i.test(s) && !/^(Aurora|Email$)/.test(s));
  expect(latinOnly).toEqual([]);
});
