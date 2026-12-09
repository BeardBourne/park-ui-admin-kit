import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ScopeBase } from '../../core';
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
import { DataTable } from './data-table';
import { PlainLayout } from './layout';
import { List } from './list';
import { ScopeSwitcher } from './scope-switcher';

const WORKSPACES = [
  { id: 'north', name: 'North office' },
  { id: 'south', name: 'South office' },
];

function ScopedLayout(props: CoreLayoutProps) {
  return (
    <ScopeBase param="workspaceId" scopes={WORKSPACES} filter>
      <PlainLayout {...props} />
    </ScopeBase>
  );
}

function TaskList() {
  return (
    <List actions={<ScopeSwitcher />}>
      <DataTable bulkActionButtons={false}>
        <DataTable.Col source="title" />
      </DataTable>
    </List>
  );
}

describe('ScopeSwitcher', () => {
  it("lists the scopes of <ScopeBase>, and selecting one shows that scope's records", async () => {
    const location = { search: '' };
    render(
      <TestMemoryRouter
        initialEntries={['/tasks?workspaceId=north']}
        locationCallback={(l) => {
          location.search = l.search;
        }}
      >
        <Admin
          dataProvider={fakeRestProvider({
            tasks: [
              { id: 1, workspaceId: 'north', title: 'Fix the pump' },
              { id: 2, workspaceId: 'south', title: 'Read the meter' },
            ],
          })}
          i18nProvider={i18nProvider}
          store={memoryStore()}
          layout={ScopedLayout}
        >
          <Resource name="tasks" list={TaskList} />
        </Admin>
      </TestMemoryRouter>
    );
    expect(await screen.findByText('Fix the pump')).toBeDefined();
    expect(screen.queryByText('Read the meter')).toBeNull();

    fireEvent.click(screen.getByRole('combobox', { name: 'Scope' }));
    fireEvent.click(
      await screen.findByRole('option', { name: 'South office' })
    );

    expect(await screen.findByText('Read the meter')).toBeDefined();
    expect(screen.queryByText('Fix the pump')).toBeNull();
    await waitFor(() => expect(location.search).toContain('workspaceId=south'));
    expect(
      screen.getByRole('combobox', { name: 'Scope' }).textContent
    ).toContain('South office');
  });
});
