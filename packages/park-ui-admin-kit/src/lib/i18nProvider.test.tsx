import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import fakeRestProvider from 'ra-data-fakerest';
import { memoryStore, Resource, TestMemoryRouter } from 'ra-core';
import { describe, expect, it } from 'vitest';
import { Admin, DataTable, List } from '../index';
import { esMessages } from '../languages/es';
import { jaMessages } from '../languages/ja';
import { createI18nProvider } from './i18nProvider';
import { defaultMessages } from './messages';

const english = { locale: 'en', name: 'English', messages: defaultMessages };
const japanese = { locale: 'ja', name: '日本語', messages: jaMessages };
const spanish = { locale: 'es', name: 'Español', messages: esMessages };

describe('createI18nProvider', () => {
  it('is English with no texts given, and with texts alone', async () => {
    const own = { ...defaultMessages, 'ra.action.save': 'Keep' };
    for (const [provider, save] of [
      [createI18nProvider(), 'Save'],
      [createI18nProvider(own), 'Keep'],
    ] as const) {
      expect(provider.translate('ra.action.save')).toBe(save);
      expect(provider.getLocale()).toBe('en');
      expect(provider.getLocales?.()).toEqual([
        { locale: 'en', name: 'English' },
      ]);
      await provider.changeLocale('ja');
      expect(provider.getLocale()).toBe('en');
    }
  });

  it('begins with the first language and switches to another', async () => {
    const provider = createI18nProvider([japanese, english]);
    expect(provider.getLocale()).toBe('ja');
    expect(provider.getLocales?.()).toEqual([
      { locale: 'ja', name: '日本語' },
      { locale: 'en', name: 'English' },
    ]);
    expect(provider.translate('ra.action.save')).toBe('保存');

    await provider.changeLocale('en');
    expect(provider.getLocale()).toBe('en');
    expect(provider.translate('ra.action.save')).toBe('Save');
  });

  it('stays with its language when asked for one it does not have', async () => {
    const provider = createI18nProvider([japanese, english]);
    await provider.changeLocale('xx');
    expect(provider.getLocale()).toBe('ja');
  });

  it('refuses an empty list of languages', () => {
    expect(() => createI18nProvider([])).toThrow('at least one language');
  });

  it('counts in the way of the language', async () => {
    const provider = createI18nProvider([spanish, japanese]);
    const selected = (count: number) =>
      provider.translate('ra.action.bulk_actions', { smart_count: count });
    expect([selected(1), selected(3)]).toEqual([
      '1 elemento seleccionado',
      '3 elementos seleccionados',
    ]);
    await provider.changeLocale('ja');
    expect([selected(1), selected(3)]).toEqual(['1件選択中', '3件選択中']);
  });
});

it('switches the whole admin with the language menu, single words changed included', async () => {
  render(
    <TestMemoryRouter initialEntries={['/posts']}>
      <Admin
        dataProvider={fakeRestProvider({ posts: [{ id: 1, title: 'Hello' }] })}
        i18nProvider={createI18nProvider([
          english,
          {
            ...spanish,
            messages: {
              ...esMessages,
              'ra.action.create': 'Escribir',
              'resources.posts.name': 'Entrada |||| Entradas',
            },
          },
        ])}
        store={memoryStore()}
      >
        <Resource
          name="posts"
          hasCreate
          list={
            <List>
              <DataTable>
                <DataTable.Col source="title" />
              </DataTable>
            </List>
          }
        />
      </Admin>
    </TestMemoryRouter>
  );
  await screen.findByRole('heading', { name: 'Posts' });
  expect(screen.getByRole('link', { name: 'Create' })).toBeDefined();

  fireEvent.click(screen.getByRole('button', { name: /^Language: English/ }));
  fireEvent.click(
    await screen.findByRole('menuitemradio', { name: 'Español' })
  );

  await screen.findByRole('heading', { name: 'Entradas' });
  await waitFor(() =>
    expect(screen.getByRole('link', { name: 'Escribir' })).toBeDefined()
  );
  expect(
    screen.getByRole('button', { name: /^Idioma: Español/ })
  ).toBeDefined();
});
