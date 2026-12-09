import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import fakeRestProvider from 'ra-data-fakerest';
import { memoryStore, Resource, TestMemoryRouter } from 'ra-core';
import { describe, expect, it } from 'vitest';
import { i18nProvider } from '../../lib/i18nProvider';
import { Admin } from './admin';
import { DataTable } from './data-table';
import { EditButton } from './edit-button';
import { EditDialog } from './edit-dialog';
import { List } from './list';
import { SimpleForm } from './simple-form';
import { TextInput } from './text-input';

function PostList() {
  return (
    <List>
      <DataTable bulkActionButtons={false}>
        <DataTable.Col source="title" />
        <DataTable.Col label="">
          <EditButton />
        </DataTable.Col>
      </DataTable>
      <EditDialog>
        <SimpleForm>
          <TextInput source="title" />
        </SimpleForm>
      </EditDialog>
    </List>
  );
}

describe('EditDialog', () => {
  it("opens over the list on the record's sub-path, and Cancel returns to the list", async () => {
    const location = { pathname: '' };
    render(
      <TestMemoryRouter
        initialEntries={['/posts/1']}
        locationCallback={(l) => {
          location.pathname = l.pathname;
        }}
      >
        <Admin
          dataProvider={fakeRestProvider({
            posts: [{ id: 1, title: 'Hello' }],
          })}
          i18nProvider={i18nProvider}
          store={memoryStore()}
        >
          <Resource name="posts" list={PostList} hasEdit />
        </Admin>
      </TestMemoryRouter>
    );
    const dialog = await screen.findByRole('dialog');
    await screen.findByDisplayValue('Hello');
    expect(dialog.textContent).toContain('Post Hello');

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(location.pathname).toBe('/posts'));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('steps back to the list after opening from it, so Back leaves the list', async () => {
    const history: { pathname: string; back?: () => Promise<void> | void } = {
      pathname: '',
    };
    render(
      <TestMemoryRouter
        initialEntries={['/elsewhere', '/posts']}
        initialIndex={1}
        locationCallback={(l) => {
          history.pathname = l.pathname;
        }}
        navigateCallback={(navigate) => {
          history.back = () => navigate(-1);
        }}
      >
        <Admin
          dataProvider={fakeRestProvider({
            posts: [{ id: 1, title: 'Hello' }],
          })}
          i18nProvider={i18nProvider}
          store={memoryStore()}
        >
          <Resource name="posts" list={PostList} hasEdit />
        </Admin>
      </TestMemoryRouter>
    );
    fireEvent.click(await screen.findByRole('link', { name: 'Edit' }));
    await screen.findByDisplayValue('Hello');
    expect(history.pathname).toBe('/posts/1');

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(history.pathname).toBe('/posts'));
    await history.back?.();
    await waitFor(() => expect(history.pathname).toBe('/elsewhere'));
  });
});
