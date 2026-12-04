import { Platform } from 'react-native';

/** Aurora Studio palette. Neutral surfaces with one warm accent, in light and dark. */
export const Colors = {
  light: {
    text: '#111113',
    textSecondary: '#60646C',
    background: '#FFFFFF',
    backgroundElement: '#F2F2F5',
    backgroundSelected: '#E4E4E9',
    accent: '#9A4D2E',
    accentText: '#FFFFFF',
    danger: '#C62828',
  },
  dark: {
    text: '#F4F4F5',
    textSecondary: '#A1A1AA',
    background: '#0B0B0C',
    backgroundElement: '#1C1C1F',
    backgroundSelected: '#2A2A2E',
    accent: '#E39A78',
    accentText: '#1A0E08',
    danger: '#F87171',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: { sans: 'system-ui', serif: 'ui-serif', rounded: 'ui-rounded', mono: 'ui-monospace' },
  default: { sans: 'normal', serif: 'serif', rounded: 'normal', mono: 'monospace' },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const MaxContentWidth = 800;
