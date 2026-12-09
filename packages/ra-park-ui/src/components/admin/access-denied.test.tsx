// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { render, screen } from '@testing-library/react';
import fakeRestProvider from 'ra-data-fakerest';
import { type AuthProvider, Resource, TestMemoryRouter } from 'ra-core';
import { describe, expect, it } from 'vitest';
import { Admin } from './admin';
import { DataTable } from './data-table';
import { List } from './list';

const dataProvider = fakeRestProvider({
  products: [
    { id: 1, name: 'Office jeans', price: 45.99 },
    { id: 2, name: 'Basic T-shirt', price: 15.99 },
  ],
});

const authProvider: AuthProvider = {
  login: () => Promise.resolve(),
  logout: () => Promise.resolve(),
  checkAuth: () => Promise.resolve(),
  checkError: () => Promise.resolve(),
  getPermissions: () => Promise.resolve(),
  canAccess: ({ resource, action }) =>
    Promise.resolve(!(resource === 'products' && action === 'list')),
};

function ProductList() {
  return (
    <List>
      <DataTable>
        <DataTable.Col source="name" />
      </DataTable>
    </List>
  );
}

describe('<AccessDenied />', () => {
  it('should be displayed when the user cannot access the resource', async () => {
    render(
      <TestMemoryRouter initialEntries={['/products']}>
        <Admin dataProvider={dataProvider} authProvider={authProvider}>
          <Resource name="products" list={ProductList} />
        </Admin>
      </TestMemoryRouter>
    );
    expect(await screen.findByText('Access denied')).toBeTruthy();
  });
});
