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

/**
 * A dependency-free English i18nProvider (the sak default uses ra-i18n-polyglot).
 * Missing keys fall back to the `_` option, then to the key itself.
 */
export const createI18nProvider = (
  messages: Record<string, string> = defaultMessages
): I18nProvider => ({
  translate: (key: string, options?: TranslateOptions) => {
    const message = messages[key] ?? options?._ ?? key;
    const count = options?.smart_count;
    const result: unknown = substituteTokens(
      typeof count === 'number' ? pluralize(message, count) : message,
      options
    );
    return typeof result === 'string' ? result : message;
  },
  changeLocale: () => Promise.resolve(),
  getLocale: () => 'en',
  getLocales: () => [{ locale: 'en', name: 'English' }],
});

export const i18nProvider = createI18nProvider();
