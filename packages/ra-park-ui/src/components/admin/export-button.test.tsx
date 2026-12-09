// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { render, screen } from '@testing-library/react';
import fakeRestProvider from 'ra-data-fakerest';
import {
  type I18nProvider,
  memoryStore,
  Resource,
  TestMemoryRouter,
} from 'ra-core';
import type { ReactElement } from 'react';
import { describe, expect, it } from 'vitest';
import { createI18nProvider, i18nProvider } from '../../lib/i18nProvider';
import { defaultMessages } from '../../lib/messages';
import { Admin } from './admin';
import { DataTable } from './data-table';
import { ExportButton } from './export-button';
import { List } from './list';

const posts = [
  { id: 1, title: 'War and Peace', author: 'Leo Tolstoy' },
  { id: 2, title: 'Pride and Prejudice', author: 'Jane Austen' },
  { id: 3, title: 'The Picture of Dorian Gray', author: 'Oscar Wilde' },
];

function Wrapper({
  actions = <ExportButton />,
  provider = i18nProvider,
}: {
  actions?: ReactElement;
  provider?: I18nProvider;
}) {
  return (
    <TestMemoryRouter initialEntries={['/posts']}>
      <Admin
        dataProvider={fakeRestProvider({ posts })}
        i18nProvider={provider}
        store={memoryStore()}
      >
        <Resource
          name="posts"
          list={
            <List actions={actions}>
              <DataTable>
                <DataTable.Col source="id" />
                <DataTable.Col source="title" />
                <DataTable.Col source="author" />
              </DataTable>
            </List>
          }
        />
      </Admin>
    </TestMemoryRouter>
  );
}

describe('<ExportButton />', () => {
  it('should render with the default label', async () => {
    render(<Wrapper />);
    expect(await screen.findByRole('button', { name: 'Export' })).toBeTruthy();
  });

  it('should render with a custom label', async () => {
    render(<Wrapper actions={<ExportButton label="Download CSV" />} />);
    expect(
      await screen.findByRole('button', { name: 'Download CSV' })
    ).toBeTruthy();
  });

  it('should render with a resource-specific label', async () => {
    render(
      <Wrapper
        provider={createI18nProvider({
          ...defaultMessages,
          'resources.posts.action.export': 'Download posts',
        })}
      />
    );
    expect(
      await screen.findByRole('button', { name: 'Download posts' })
    ).toBeTruthy();
  });
});
