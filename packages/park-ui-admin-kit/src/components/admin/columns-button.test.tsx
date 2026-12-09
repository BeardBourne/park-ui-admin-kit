import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import fakeRestProvider from 'ra-data-fakerest';
import { memoryStore, Resource, TestMemoryRouter } from 'ra-core';
import { describe, expect, it } from 'vitest';
import { i18nProvider } from '../../lib/i18nProvider';
import { Admin } from './admin';
import { ColumnsButton } from './columns-button';
import { DataTable } from './data-table';
import { List } from './list';

const books = [
  { id: 1, title: 'War and Peace', author: 'Leo Tolstoy', year: 1869 },
];

function BookList() {
  return (
    <List actions={<ColumnsButton />}>
      <DataTable bulkActionButtons={false}>
        <DataTable.Col source="id" />
        <DataTable.Col source="title" />
        <DataTable.Col source="author" />
        <DataTable.Col source="year" />
        <DataTable.Col source="publisher" />
        <DataTable.Col source="language" />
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

const headers = () =>
  screen.getAllByRole('columnheader').map((header) => header.textContent);

const columnSwitches = () =>
  screen
    .getAllByRole('checkbox')
    .map((input) => input.closest('label')?.textContent);

describe('<ColumnsButton />', () => {
  it('should hide and show a column, and reset', async () => {
    render(<Wrapper />);
    await screen.findByText('War and Peace');
    fireEvent.click(screen.getByRole('button', { name: 'Columns' }));
    await waitFor(() =>
      expect(columnSwitches()).toEqual([
        'Id',
        'Title',
        'Author',
        'Year',
        'Publisher',
        'Language',
      ])
    );

    fireEvent.click(screen.getByRole('checkbox', { name: 'Author' }));
    await waitFor(() => expect(headers()).not.toContain('Author'));

    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    await waitFor(() => expect(headers()).toContain('Author'));
  });

  it('should filter the columns by label, ignoring case and accents', async () => {
    render(<Wrapper />);
    await screen.findByText('War and Peace');
    fireEvent.click(screen.getByRole('button', { name: 'Columns' }));
    fireEvent.change(await screen.findByPlaceholderText('Search columns'), {
      target: { value: 'LÂNG' },
    });
    await waitFor(() => expect(columnSwitches()).toEqual(['Language']));

    fireEvent.click(screen.getByRole('button', { name: 'Clear value' }));
    await waitFor(() => expect(columnSwitches()).toHaveLength(6));
  });
});
