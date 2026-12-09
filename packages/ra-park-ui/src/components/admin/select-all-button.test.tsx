import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import fakeRestProvider from 'ra-data-fakerest';
import { memoryStore, Resource, TestMemoryRouter } from 'ra-core';
import { describe, expect, it } from 'vitest';
import { i18nProvider } from '../../lib/i18nProvider';
import { Admin } from './admin';
import { DataTable } from './data-table';
import { List } from './list';

const books = Array.from({ length: 7 }, (_, index) => ({
  id: index + 1,
  title: `Book ${index + 1}`,
}));

function BookList() {
  return (
    <List perPage={5}>
      <DataTable>
        <DataTable.Col source="title" />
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

describe('<SelectAllButton />', () => {
  it('should select the records of every page from the bulk actions toolbar', async () => {
    render(<Wrapper />);
    const [firstRow] = await screen.findAllByRole('checkbox', {
      name: 'Select this row',
    });
    fireEvent.click(firstRow ?? document.body);
    expect(await screen.findByText('1 item selected')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Select all' }));
    expect(await screen.findByText('7 items selected')).toBeTruthy();
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Select all' })).toBeNull()
    );
  });
});
