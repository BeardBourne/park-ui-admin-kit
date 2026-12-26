import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import packageJson from '../../package.json';
import * as kit from '../index';
import { defaultMessages } from '../lib/messages';
import { esMessages } from './es';
import { jaMessages } from './ja';
import { koMessages } from './ko';
import { zhMessages } from './zh';

const languages: ReadonlyArray<{
  locale: string;
  messages: Record<string, string>;
  /** Whether a noun has one form for one and another for many. */
  hasPlurals: boolean;
}> = [
  { locale: 'es', messages: esMessages, hasPlurals: true },
  { locale: 'ja', messages: jaMessages, hasPlurals: false },
  { locale: 'ko', messages: koMessages, hasPlurals: false },
  { locale: 'zh', messages: zhMessages, hasPlurals: false },
];

const placeholders = (message: string) =>
  [...new Set(message.match(/%\{\w+\}/g))].sort();
const forms = (message: string) => message.split('||||');
const mapMessages = <T>(
  messages: Record<string, string>,
  read: (message: string) => T
) =>
  Object.fromEntries(
    Object.entries(messages).map(([key, message]) => [key, read(message)])
  );

describe.each(languages)('the texts in $locale', ({ messages, hasPlurals }) => {
  it('have exactly the keys of the English ones', () => {
    expect(Object.keys(messages).sort()).toEqual(
      Object.keys(defaultMessages).sort()
    );
  });

  it('have the same placeholders', () => {
    expect(mapMessages(messages, placeholders)).toEqual(
      mapMessages(defaultMessages, placeholders)
    );
  });

  it('have a form for one and for many where the language needs them', () => {
    expect(mapMessages(messages, (text) => forms(text).length)).toEqual(
      mapMessages(defaultMessages, (text) =>
        hasPlurals ? forms(text).length : 1
      )
    );
  });

  it('leave no text out', () => {
    const isEmpty = (message: string) =>
      forms(message).some((form) => form.trim() === '');
    expect(mapMessages(messages, isEmpty)).toEqual(
      mapMessages(defaultMessages, isEmpty)
    );
  });
});

describe('the entries of the languages', () => {
  it('has one for each language, and each is tested here', () => {
    const files = readdirSync(import.meta.dirname)
      .filter((file) => !file.includes('.test.'))
      .sort();
    expect(files).toEqual(languages.map(({ locale }) => `${locale}.ts`));
    expect(
      Object.entries(packageJson.exports).filter(([entry]) =>
        entry.startsWith('./languages/')
      )
    ).toEqual(
      languages.map(({ locale }) => [
        `./languages/${locale}`,
        `./src/languages/${locale}.ts`,
      ])
    );
  });

  it('keeps them out of the main entry, so an app carries only what it imports', () => {
    const exported: ReadonlyArray<unknown> = Object.values(kit);
    for (const { messages } of languages) {
      expect(exported).not.toContain(messages);
    }
  });
});
