import { render, screen } from '@testing-library/react';
import { accessControl, ScopeBase } from '../../core';
import fakeRestProvider from 'ra-data-fakerest';
import {
  type CoreLayoutProps,
  memoryStore,
  Resource,
  TestMemoryRouter,
} from 'ra-core';
import { describe, expect, it } from 'vitest';
import { i18nProvider } from '../../lib/i18nProvider';
import { Admin } from './admin';
import { CreateButton } from './create-button';
import { DataTable } from './data-table';
import { DeleteButton } from './delete-button';
import { EditButton } from './edit-button';
import { PlainLayout } from './layout';
import { List } from './list';
import { ShowButton } from './show-button';

type Permissions = { managerIn: ReadonlyArray<string> };

const manages = ({ managerIn }: Permissions, scope: string | undefined) =>
  scope !== undefined && managerIn.includes(scope);

const SITES = [
  { id: 'north', name: 'North' },
  { id: 'south', name: 'South' },
];

function ScopedLayout(props: CoreLayoutProps) {
  return (
    <ScopeBase param="siteId" scopes={SITES}>
      <PlainLayout {...props} />
    </ScopeBase>
  );
}

function StaffList() {
  return (
    <List actions={<CreateButton />}>
      <DataTable bulkActionButtons={false} rowClick={false}>
        <DataTable.Col source="name" />
        <DataTable.Col label="">
          <ShowButton />
          <EditButton />
          <DeleteButton mutationMode="pessimistic" />
        </DataTable.Col>
      </DataTable>
    </List>
  );
}

const renderAs = (permissions: Permissions, site: string) =>
  render(
    <TestMemoryRouter initialEntries={[`/staff?siteId=${site}`]}>
      <Admin
        dataProvider={fakeRestProvider({ staff: [{ id: 1, name: 'Ada' }] })}
        authProvider={{
          login: () => Promise.resolve(),
          logout: () => Promise.resolve(),
          checkAuth: () => Promise.resolve(),
          checkError: () => Promise.resolve(),
          ...accessControl({
            getPermissions: () => Promise.resolve(permissions),
            rules: {
              staff: {
                list: () => true,
                show: () => true,
                create: manages,
                edit: manages,
                delete: manages,
              },
            },
          }),
        }}
        i18nProvider={i18nProvider}
        store={memoryStore()}
        layout={ScopedLayout}
      >
        <Resource name="staff" list={StaffList} hasCreate hasEdit hasShow />
      </Admin>
    </TestMemoryRouter>
  );

describe('buttons under access control', () => {
  it('show every action to a manager of the selected scope', async () => {
    renderAs({ managerIn: ['north'] }, 'north');
    expect(await screen.findByText('Ada')).toBeDefined();
    expect(await screen.findByRole('link', { name: 'Create' })).toBeDefined();
    expect(await screen.findByRole('link', { name: 'Edit' })).toBeDefined();
    expect(await screen.findByRole('button', { name: /Delete/ })).toBeDefined();
    expect(screen.getByRole('link', { name: 'Show' })).toBeDefined();
  });

  it('hide what canAccess denies, here in another scope', async () => {
    renderAs({ managerIn: ['north'] }, 'south');
    expect(await screen.findByRole('link', { name: 'Show' })).toBeDefined();
    expect(screen.queryByRole('link', { name: 'Create' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Edit' })).toBeNull();
    expect(screen.queryByRole('button', { name: /Delete/ })).toBeNull();
  });
});
