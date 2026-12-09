import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useRecordAction } from '../../core';
import {
  memoryStore,
  Resource,
  TestMemoryRouter,
  useRecordContext,
} from 'ra-core';
import fakeRestProvider from 'ra-data-fakerest';
import { describe, expect, it, vi } from 'vitest';
import { i18nProvider } from '../../lib/i18nProvider';
import { Admin } from './admin';
import { DataTable } from './data-table';
import { List } from './list';
import { RecordActionDialogs } from './record-action-button';
import { RecordMenu } from './record-menu';

function RowMenu({ onRename }: { onRename: (name: string) => void }) {
  const record = useRecordContext<{ id: number; name: string }>();
  const remove = useRecordAction<{ id: number; name: string }>({
    action: ({ record: target, dataProvider }) =>
      dataProvider.delete('members', { id: target.id, previousData: target }),
  });
  return record === undefined ? null : (
    <>
      <RecordMenu
        variant="plain"
        label={`Actions for ${record.name}`}
        items={[
          {
            value: 'rename',
            label: 'Rename',
            onSelect: () => onRename(record.name),
          },
          {
            value: 'remove',
            label: 'Remove',
            onSelect: () => remove.start(record),
          },
        ]}
      />
      <RecordActionDialogs
        action={remove}
        confirmTitle="Remove this member?"
        confirmContent={({ name }) => `${name} leaves the team.`}
      />
    </>
  );
}

const setup = () => {
  const onRename = vi.fn<(name: string) => void>();
  const onLocation = vi.fn<(pathname: string) => void>();
  render(
    <TestMemoryRouter
      initialEntries={['/members']}
      locationCallback={({ pathname }) => onLocation(pathname)}
    >
      <Admin
        dataProvider={fakeRestProvider({
          members: [
            { id: 1, name: 'Alice' },
            { id: 2, name: 'Bob' },
          ],
        })}
        i18nProvider={i18nProvider}
        store={memoryStore()}
      >
        <Resource
          name="members"
          list={
            <List>
              <DataTable rowClick="edit">
                <DataTable.Col source="name" />
                <DataTable.Col>
                  <RowMenu onRename={onRename} />
                </DataTable.Col>
              </DataTable>
            </List>
          }
          edit={<div>Edit page</div>}
        />
      </Admin>
    </TestMemoryRouter>
  );
  return { onRename, onLocation };
};

const openMenuOf = async (name: string) =>
  fireEvent.click(
    await screen.findByRole('button', { name: `Actions for ${name}` })
  );

describe('<RecordMenu />', () => {
  it("runs the row's item and never opens the row", async () => {
    const { onRename, onLocation } = setup();
    await openMenuOf('Bob');
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Rename' }));

    await waitFor(() => expect(onRename).toHaveBeenCalledWith('Bob'));
    expect(onLocation.mock.calls.map(([pathname]) => pathname)).not.toContain(
      '/members/2'
    );
  });

  it('opens a dialog kept outside the menu, which outlives it', async () => {
    const { onLocation } = setup();
    await openMenuOf('Alice');
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Remove' }));
    expect(await screen.findByText('Alice leaves the team.')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));
    await waitFor(() => expect(screen.queryByText('Alice')).toBeNull());
    expect(screen.getByText('Bob')).toBeTruthy();
    expect(onLocation.mock.calls.map(([pathname]) => pathname)).not.toContain(
      '/members/1'
    );
  });

  it('renders nothing without items', async () => {
    render(
      <TestMemoryRouter>
        <Admin
          dataProvider={fakeRestProvider({ members: [] })}
          i18nProvider={i18nProvider}
          store={memoryStore()}
        >
          <Resource name="members" list={<RecordMenu items={[]} />} />
        </Admin>
      </TestMemoryRouter>
    );
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Open menu' })).toBeNull()
    );
  });
});
