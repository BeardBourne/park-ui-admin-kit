import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import fakeRestProvider from 'ra-data-fakerest';
import { memoryStore, Resource, TestMemoryRouter } from 'ra-core';
import { describe, expect, it } from 'vitest';
import { i18nProvider } from '../../lib/i18nProvider';
import { Admin } from './admin';
import { DataTable } from './data-table';
import { List } from './list';
import { SearchInput } from './search-input';
import { TextInput } from './text-input';

const books = [
  { id: 1, title: 'War and Peace', author: 'Leo Tolstoy' },
  { id: 2, title: 'Pride and Prejudice', author: 'Jane Austen' },
  { id: 3, title: 'Anna Karenina', author: 'Leo Tolstoy' },
];

const filters = [
  <SearchInput key="q" source="q" alwaysOn />,
  <TextInput key="author" source="author" />,
];

function BookList() {
  return (
    <List filters={filters}>
      <DataTable bulkActionButtons={false}>
        <DataTable.Col source="title" />
        <DataTable.Col source="author" />
      </DataTable>
    </List>
  );
}

function Wrapper() {
  return (
    <TestMemoryRouter initialEntries={['/books']}>
      <Admin
        dataProvider={fakeRestProvider({ books })}
        i18nProvider={i18nProvider}
        store={memoryStore()}
      >
        <Resource name="books" list={BookList} />
      </Admin>
    </TestMemoryRouter>
  );
}

const debounced = { timeout: 3000 };

const expectTitles = (titles: Array<string>) =>
  waitFor(
    () =>
      expect(
        screen
          .getAllByRole('row')
          .slice(1)
          .map((row) => row.firstElementChild?.textContent)
      ).toEqual(titles),
    debounced
  );

const openFilterMenu = () =>
  fireEvent.click(screen.getByRole('button', { name: 'Add filter' }));

describe('<FilterForm /> and <FilterButton />', () => {
  it('should filter the list with an always-on search input, and clear it', async () => {
    render(<Wrapper />);
    await expectTitles([
      'War and Peace',
      'Pride and Prejudice',
      'Anna Karenina',
    ]);

    fireEvent.change(screen.getByPlaceholderText('Search'), {
      target: { value: 'Pride' },
    });
    await expectTitles(['Pride and Prejudice']);

    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    await expectTitles([
      'War and Peace',
      'Pride and Prejudice',
      'Anna Karenina',
    ]);
  });

  it('should show a filter input from the menu, and hide it again', async () => {
    render(<Wrapper />);
    await expectTitles([
      'War and Peace',
      'Pride and Prejudice',
      'Anna Karenina',
    ]);

    openFilterMenu();
    fireEvent.click(
      await screen.findByRole('menuitemcheckbox', { name: 'Author' })
    );
    const author = await screen.findByRole('textbox', { name: 'Author' });
    fireEvent.change(author, { target: { value: 'Leo Tolstoy' } });
    await expectTitles(['War and Peace', 'Anna Karenina']);

    fireEvent.click(screen.getByRole('button', { name: 'Remove this filter' }));
    await waitFor(() =>
      expect(screen.queryByRole('textbox', { name: 'Author' })).toBeNull()
    );
    await expectTitles([
      'War and Peace',
      'Pride and Prejudice',
      'Anna Karenina',
    ]);
  });

  it('should save the current query, apply it again, and remove it', async () => {
    render(<Wrapper />);
    fireEvent.change(await screen.findByPlaceholderText('Search'), {
      target: { value: 'Pride' },
    });
    await expectTitles(['Pride and Prejudice']);

    openFilterMenu();
    fireEvent.click(
      await screen.findByRole('menuitem', { name: 'Save current query...' })
    );
    fireEvent.change(
      await screen.findByRole('textbox', { name: 'Query name' }),
      { target: { value: 'Austen' } }
    );
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

    openFilterMenu();
    fireEvent.click(
      await screen.findByRole('menuitem', { name: 'Remove all filters' })
    );
    await expectTitles([
      'War and Peace',
      'Pride and Prejudice',
      'Anna Karenina',
    ]);

    openFilterMenu();
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Austen' }));
    await expectTitles(['Pride and Prejudice']);

    openFilterMenu();
    fireEvent.click(
      await screen.findByRole('menuitem', { name: 'Remove query "Austen"' })
    );
    fireEvent.click(await screen.findByRole('button', { name: 'Confirm' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

    openFilterMenu();
    expect(
      await screen.findByRole('menuitem', { name: 'Save current query...' })
    ).toBeTruthy();
  });
});
