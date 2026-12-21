/**
 * Translations.
 *
 * Every file in src/locales/ is a language: its file name is the language code
 * (en.json -> "en", fr.json -> "fr"). Adding a language means adding a file;
 * no list of languages lives in the code. en.json is the reference: any key
 * missing from another language is shown in English.
 *
 * The language is chosen once, when this module loads (before the app and the
 * report configs are evaluated): the language saved in Settings, else the
 * browser's first language that has a file, else English. Changing it in
 * Settings saves it and reloads the page.
 */
import { createI18n } from "vue-i18n";
import localStorageService from "@/shared/api/localStorageService";

type Messages = Record<string, unknown>;

export const FALLBACK_LANGUAGE = "en";

const files = import.meta.glob<Messages>("../../locales/*.json", {
  eager: true,
  import: "default",
});

const messages: Record<string, Messages> = {};
for (const [path, content] of Object.entries(files)) {
  const code = path.replace(/^.*\/([^/]+)\.json$/, "$1");
  messages[code] = content;
}
if (!messages[FALLBACK_LANGUAGE]) {
  throw new Error(`src/locales/${FALLBACK_LANGUAGE}.json is missing`);
}

/** The language codes there is a file for, English first. */
export const availableLanguages: string[] = Object.keys(messages).sort(
  (a, b) =>
    a === FALLBACK_LANGUAGE
      ? -1
      : b === FALLBACK_LANGUAGE
        ? 1
        : a.localeCompare(b),
);

/** A language's own name: "_language.name" in its file, else from Intl. */
export function languageName(code: string): string {
  const own = (messages[code]?._language as { name?: string } | undefined)
    ?.name;
  if (own) return own;
  try {
    const name = new Intl.DisplayNames([code], { type: "language" }).of(code);
    return name ? name.charAt(0).toUpperCase() + name.slice(1) : code;
  } catch {
    return code;
  }
}

/** Maps a requested code ("fr-CA", "FR", "fr") to an available one, or null. */
function match(code: unknown): string | null {
  if (typeof code !== "string" || !code) return null;
  const lower = code.toLowerCase();
  if (messages[lower]) return lower;
  const base = lower.split(/[-_]/)[0];
  return messages[base] ? base : null;
}

function initialLanguage(): string {
  const saved = localStorageService.get("settings")?.language;
  const fromSettings = match(saved);
  if (fromSettings) return fromSettings;
  const browser = navigator.languages?.length
    ? navigator.languages
    : [navigator.language];
  for (const code of browser) {
    const found = match(code);
    if (found) return found;
  }
  return FALLBACK_LANGUAGE;
}

export const currentLanguage = initialLanguage();
document.documentElement.lang = currentLanguage;

/**
 * BCP 47 tag used for number and date formatting. The file may give one
 * ("_language.formatLocale": "fr-CA"); otherwise the language code itself.
 */
export const formatLocale: string =
  (
    messages[currentLanguage]?._language as
      { formatLocale?: string } | undefined
  )?.formatLocale ?? currentLanguage;

export const i18n = createI18n({
  legacy: false,
  locale: currentLanguage,
  fallbackLocale: FALLBACK_LANGUAGE,
  messages,
  // A missing translation falls back to English silently in production;
  // during development the console says which key is missing.
  missingWarn: import.meta.env.DEV,
  fallbackWarn: import.meta.env.DEV,
});

/** For code outside components (chart specs, configs, stores). */
export const t = i18n.global.t;
/** True when the key exists in the current language or in English. */
export const te = (key: string): boolean =>
  i18n.global.te(key, currentLanguage) ||
  i18n.global.te(key, FALLBACK_LANGUAGE);

/**
 * PrimeVue's own texts (filter menus, calendar, paginator labels): the
 * "primevue" block of the language file, key by key over English. Passed as
 * is, not through t(), since PrimeVue fills its own {placeholders}.
 */
export function primeVueLocale(): Record<string, unknown> {
  const en = (messages[FALLBACK_LANGUAGE].primevue ?? {}) as Messages;
  const cur = (messages[currentLanguage].primevue ?? {}) as Messages;
  return {
    ...en,
    ...cur,
    aria: { ...(en.aria as Messages), ...(cur.aria as Messages) },
  };
}
