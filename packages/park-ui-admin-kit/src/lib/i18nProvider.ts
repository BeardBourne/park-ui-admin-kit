// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { type I18nProvider, substituteTokens } from 'ra-core';
import { defaultMessages } from './messages';

const PLURAL_SEPARATOR = '||||';

const pluralize = (message: string, count: number) => {
  const forms = message.split(PLURAL_SEPARATOR).map((form) => form.trim());
  return (count === 1 ? forms[0] : (forms[1] ?? forms[0])) ?? message;
};

type TranslateOptions = Record<string, unknown> & {
  // eslint-disable-next-line @typescript-eslint/naming-convention -- smart_count is the option name defined by ra-core
  smart_count?: number;
  _?: string;
};

/** A language of `createI18nProvider`, as the header's language menu offers it. */
export type Language = {
  /** Its code, e.g. `ja`. */
  locale: string;
  /** Its name in the language itself, e.g. `日本語`. */
  name: string;
  /** Its texts: flat dotted keys, with `||||` between the forms for one and for many. */
  messages: Record<string, string>;
};

const isLanguages = (
  value: Record<string, string> | ReadonlyArray<Language>
): value is ReadonlyArray<Language> => Array.isArray(value);

/**
 * A dependency-free i18nProvider (the sak default uses ra-i18n-polyglot): English by default, the given texts, or
 * several languages to switch between, of which the first is the one to begin with.
 * Missing keys fall back to the `_` option, then to the key itself.
 */
export const createI18nProvider = (
  messagesOrLanguages:
    Record<string, string> | ReadonlyArray<Language> = defaultMessages
): I18nProvider => {
  const languages = isLanguages(messagesOrLanguages)
    ? messagesOrLanguages
    : [{ locale: 'en', name: 'English', messages: messagesOrLanguages }];
  const [first] = languages;
  if (first === undefined) {
    throw new Error('createI18nProvider needs at least one language');
  }
  let current = first;
  return {
    translate: (key: string, options?: TranslateOptions) => {
      const message = current.messages[key] ?? options?._ ?? key;
      const count = options?.smart_count;
      const result: unknown = substituteTokens(
        typeof count === 'number' ? pluralize(message, count) : message,
        options
      );
      return typeof result === 'string' ? result : message;
    },
    changeLocale: (locale: string) => {
      // The browser may remember a language that the app no longer has: the one in use stays then.
      current =
        languages.find((language) => language.locale === locale) ?? current;
      return Promise.resolve();
    },
    getLocale: () => current.locale,
    getLocales: () => languages.map(({ locale, name }) => ({ locale, name })),
  };
};

export const i18nProvider = createI18nProvider();
