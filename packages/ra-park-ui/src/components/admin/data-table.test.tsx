import { render, screen } from '@testing-library/react';
import fakeRestProvider from 'ra-data-fakerest';
import { memoryStore, Resource, TestMemoryRouter } from 'ra-core';
import { describe, expect, it, vi } from 'vitest';
import { i18nProvider } from '../../lib/i18nProvider';
import { Admin } from './admin';
import { DataTable, type DataTableProps } from './data-table';
import { List } from './list';

function Wrapper({ variant }: Pick<DataTableProps, 'variant'>) {
  return (
    <TestMemoryRouter initialEntries={['/books']}>
      <Admin
        dataProvider={fakeRestProvider({ books: [{ id: 1, title: 'Emma' }] })}
        i18nProvider={i18nProvider}
        store={memoryStore()}
      >
        <Resource
          name="books"
          list={
            <List>
              <DataTable variant={variant}>
                <DataTable.Col source="title" />
              </DataTable>
            </List>
          }
        />
      </Admin>
    </TestMemoryRouter>
  );
}

describe('<DataTable variant>', () => {
  it("renders the table with the recipe's variant it is given", async () => {
    render(<Wrapper variant="surface" />);
    const cell = await screen.findByText('Emma');
    const table = cell.closest('table');
    expect(table?.className).toContain('table__root--variant_surface');
  });

  it("keeps the recipe's default variant when given none", async () => {
    render(<Wrapper />);
    const cell = await screen.findByText('Emma');
    const table = cell.closest('table');
    expect(table?.className).toContain('table__root--variant_plain');
  });
});

describe('<DataTable.Col> without a label or source', () => {
  it('has an empty header and looks up no empty key', async () => {
    const translate = vi.fn(i18nProvider.translate);
    render(
      <TestMemoryRouter initialEntries={['/books']}>
        <Admin
          dataProvider={fakeRestProvider({ books: [{ id: 1, title: 'Emma' }] })}
          i18nProvider={{ ...i18nProvider, translate }}
          store={memoryStore()}
        >
          <Resource
            name="books"
            list={
              <List>
                <DataTable>
                  <DataTable.Col source="title" />
                  <DataTable.Col>
                    <span>actions</span>
                  </DataTable.Col>
                </DataTable>
              </List>
            }
          />
        </Admin>
      </TestMemoryRouter>
    );
    await screen.findByText('Emma');
    const headers = screen.getAllByRole('columnheader');
    expect(headers.at(-1)?.textContent).toBe('');
    expect(translate.mock.calls.map(([key]) => key)).not.toContain('');
  });
});
