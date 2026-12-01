import en from './en.json';

// English only at launch. Add ro.json / de.json with the same shape later
// and pick the dictionary from the route's locale.
export const dictionaries = { en } as const;
export type Locale = keyof typeof dictionaries;
export const defaultLocale: Locale = 'en';

export function useStrings(locale: Locale = defaultLocale) {
  return dictionaries[locale];
}
