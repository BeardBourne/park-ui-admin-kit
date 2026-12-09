// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { render, screen, waitFor } from '@testing-library/react';
import fakeRestProvider from 'ra-data-fakerest';
import { CoreAdminContext, type DataProvider, TestMemoryRouter } from 'ra-core';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { i18nProvider } from '../../lib/i18nProvider';
import { ListGuesser } from './list-guesser';

const emptyDataProvider = fakeRestProvider({ posts: [] });

const postsDataProvider = fakeRestProvider({
  posts: [
    {
      id: 1,
      title: 'Hello world',
      author_id: 1,
      tags: [{ name: 'news' }],
      published: true,
      views: 1200,
    },
    {
      id: 2,
      title: 'Second post',
      author_id: 1,
      tags: [],
      published: false,
      views: 3,
    },
  ],
  authors: [{ id: 1, name: 'Ada Lovelace' }],
});

function TestAdmin({
  dataProvider,
  children,
}: {
  dataProvider: DataProvider;
  children: ReactNode;
}) {
  return (
    <TestMemoryRouter initialEntries={['/posts']}>
      <CoreAdminContext dataProvider={dataProvider} i18nProvider={i18nProvider}>
        {children}
      </CoreAdminContext>
    </TestMemoryRouter>
  );
}

describe('<ListGuesser />', () => {
  it('should render the default empty message when the list is empty', async () => {
    render(
      <TestAdmin dataProvider={emptyDataProvider}>
        <ListGuesser resource="posts" />
      </TestAdmin>
    );
    expect(await screen.findByText('No data to display')).toBeTruthy();
    expect(screen.getByText('Please check your data provider')).toBeTruthy();
  });

  it('should render a custom empty element when provided', async () => {
    render(
      <TestAdmin dataProvider={emptyDataProvider}>
        <ListGuesser resource="posts" empty={<div>Custom empty</div>} />
      </TestAdmin>
    );
    expect(await screen.findByText('Custom empty')).toBeTruthy();
  });

  it('should not render an empty element when empty is false', async () => {
    render(
      <TestAdmin dataProvider={emptyDataProvider}>
        <ListGuesser resource="posts" empty={false} />
      </TestAdmin>
    );
    expect(await screen.findByRole('heading', { name: 'Posts' })).toBeTruthy();
    expect(screen.queryByText('No data to display')).toBeNull();
  });

  it('should guess the columns from the records', async () => {
    render(
      <TestAdmin dataProvider={postsDataProvider}>
        <ListGuesser resource="posts" />
      </TestAdmin>
    );
    expect(await screen.findByText('Hello world')).toBeTruthy();
    expect(screen.getByText('Title')).toBeTruthy();
    expect(screen.getByText('Author')).toBeTruthy();
    expect(screen.getByText('news')).toBeTruthy();
    await waitFor(() => {
      expect(screen.getAllByText('Ada Lovelace')).toHaveLength(2);
    });
  });

  it('should render booleans with BooleanField and numbers with NumberField', async () => {
    render(
      <TestAdmin dataProvider={postsDataProvider}>
        <ListGuesser resource="posts" />
      </TestAdmin>
    );
    expect(await screen.findByRole('img', { name: 'Yes' })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'No' })).toBeTruthy();
    expect(screen.getByText('1,200')).toBeTruthy();
  });

  it('should log the code of the guessed list', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    render(
      <TestAdmin dataProvider={postsDataProvider}>
        <ListGuesser resource="posts" enableLog />
      </TestAdmin>
    );
    await waitFor(() => expect(log).toHaveBeenCalled());
    const code = String(log.mock.calls.at(0)?.at(0));
    log.mockRestore();
    expect(code).toContain(
      "import { ArrayField, BadgeField, BooleanField, DataTable, List, ReferenceField, SingleFieldList } from 'park-ui-admin-kit';"
    );
    expect(code).toContain(`<DataTable.Col source="published">
                <BooleanField source="published" />
            </DataTable.Col>`);
    expect(code).toContain('<DataTable.Col source="id" />');
    expect(code).toContain('<DataTable.NumberCol source="views" />');
  });
});
