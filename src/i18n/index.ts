import en from './en.json';
import ta from './ta.json';
import hi from './hi.json';
import type { Language } from '../types';

type TranslationDict = typeof en;

const dictionaries: Record<Language, TranslationDict> = {
  en,
  ta: ta as TranslationDict,
  hi: hi as TranslationDict,
};

export const LANGUAGE_OPTIONS: { code: Language; nativeLabel: string }[] = [
  { code: 'en', nativeLabel: 'English' },
  { code: 'ta', nativeLabel: 'தமிழ்' },
  { code: 'hi', nativeLabel: 'हिन्दी' },
];

function lookup(obj: unknown, path: string): string | undefined {
  const parts = path.split('.');
  let current: unknown = obj;
  for (const part of parts) {
    if (current && typeof current === 'object' && part in current) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return typeof current === 'string' ? current : undefined;
}

/**
 * Translates a dot-delimited key in the active language with automatic fallback to English.
 * Supports simple `{param}` interpolation.
 */
export function translate(
  language: Language,
  key: string,
  params?: Record<string, string | number>
): string {
  const raw =
    lookup(dictionaries[language], key) ?? lookup(dictionaries.en, key) ?? key;
  if (!params) return raw;
  return Object.entries(params).reduce(
    (acc, [paramKey, paramValue]) =>
      acc.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), String(paramValue)),
    raw
  );
}
