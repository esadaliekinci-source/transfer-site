import type { Locale } from "./config";
import { tr, type Dictionary } from "./dictionaries/tr";
import { en } from "./dictionaries/en";
import { de } from "./dictionaries/de";
import { ru } from "./dictionaries/ru";

export type { Dictionary };

const dictionaries: Record<Locale, Dictionary> = { tr, en, de, ru };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

/** fmt("En fazla {max} yolcu", { max: 13 }) -> "En fazla 13 yolcu" */
export function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? `{${key}}`));
}

/** Looks up an API error code in the dictionary, falling back to the generic message. */
export function errorMessage(dict: Dictionary, code: string, vars: Record<string, string | number> = {}): string {
  const table = dict.errors as Record<string, string>;
  return fmt(table[code] ?? dict.errors.generic, vars);
}
