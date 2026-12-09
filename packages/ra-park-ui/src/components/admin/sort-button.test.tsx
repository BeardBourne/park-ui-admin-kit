// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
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
import { List } from './list';
import { SortButton } from './sort-button';

const books = [
  { id: 1, title: 'War and Peace', year: 1869 },
  { id: 2, title: 'Pride and Prejudice', year: 1813 },
  { id: 3, title: 'The Picture of Dorian Gray', year: 1890 },
];

function Wrapper({
  actions,
  provider = i18nProvider,
}: {
  actions: ReactElement;
  provider?: I18nProvider;
}) {
  return (
    <TestMemoryRouter initialEntries={['/books']}>
      <Admin
        dataProvider={fakeRestProvider({ books })}
        i18nProvider={provider}
        store={memoryStore()}
      >
        <Resource
          name="books"
          list={
            <List
              perPage={5}
              actions={actions}
              sort={{ field: 'id', order: 'ASC' }}
            >
              <DataTable>
                <DataTable.Col source="id" />
                <DataTable.Col source="title" />
                <DataTable.Col source="year" />
              </DataTable>
            </List>
          }
        />
      </Admin>
    </TestMemoryRouter>
  );
}

const sortButton = <SortButton fields={['id', 'title', 'year']} />;

describe('<SortButton />', () => {
  it('should render with the default label', async () => {
    render(<Wrapper actions={sortButton} />);
    expect(await screen.findByText('Sort by id ascending')).toBeTruthy();
  });

  it('should render with a custom label', async () => {
    render(
      <Wrapper
        actions={
          <SortButton
            fields={['id', 'title', 'year']}
            label="myapp.action.sort_by"
          />
        }
        provider={createI18nProvider({
          ...defaultMessages,
          'myapp.action.sort_by': 'Ordered by %{field_lower_first} (%{order})',
        })}
      />
    );
    expect(await screen.findByText('Ordered by id (ascending)')).toBeTruthy();
  });

  it('should render with a resource-specific label', async () => {
    render(
      <Wrapper
        actions={sortButton}
        provider={createI18nProvider({
          ...defaultMessages,
          'resources.books.action.sort_by':
            'Sorted by %{field_lower_first} (%{order})',
        })}
      />
    );
    expect(await screen.findByText('Sorted by id (ascending)')).toBeTruthy();
  });

  it('should sort by the picked field, then invert the order', async () => {
    render(<Wrapper actions={sortButton} />);
    fireEvent.click(await screen.findByText('Sort by id ascending'));
    fireEvent.click(
      await screen.findByRole('menuitem', { name: 'Year ascending' })
    );
    expect(await screen.findByText('Sort by year ascending')).toBeTruthy();
    await waitFor(() =>
      expect(screen.getAllByRole('row')[1]?.textContent).toContain(
        'Pride and Prejudice'
      )
    );

    fireEvent.click(screen.getByText('Sort by year ascending'));
    fireEvent.click(
      await screen.findByRole('menuitem', { name: 'Year descending' })
    );
    expect(await screen.findByText('Sort by year descending')).toBeTruthy();
    await waitFor(() =>
      expect(screen.getAllByRole('row')[1]?.textContent).toContain(
        'The Picture of Dorian Gray'
      )
    );
  });
});
