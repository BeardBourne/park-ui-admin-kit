// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import fakeRestProvider from 'ra-data-fakerest';
import { Resource, TestMemoryRouter } from 'ra-core';
import { describe, expect, it } from 'vitest';
import {
  Admin,
  Create,
  DataTable,
  Edit,
  List,
  Show,
  SimpleForm,
  TextField,
  TextInput,
} from './index';

const posts = [
  { id: 1, title: 'Hello world' },
  { id: 2, title: 'Second post' },
];

function PostList() {
  return (
    <List>
      <DataTable bulkActionButtons={false}>
        <DataTable.Col source="id" />
        <DataTable.Col source="title" />
      </DataTable>
    </List>
  );
}

function PostEdit() {
  return (
    <Edit mutationMode="pessimistic">
      <SimpleForm>
        <TextInput source="title" />
      </SimpleForm>
    </Edit>
  );
}

function PostShow() {
  return (
    <Show>
      <TextField source="title" />
    </Show>
  );
}

function PostCreate() {
  return (
    <Create>
      <SimpleForm>
        <TextInput source="title" />
      </SimpleForm>
    </Create>
  );
}

describe('Admin smoke test', () => {
  it('lists posts, navigates to edit and saves the record', async () => {
    const dataProvider = fakeRestProvider({
      posts: posts.map((post) => ({ ...post })),
    });

    render(
      <TestMemoryRouter initialEntries={['/posts']}>
        <Admin dataProvider={dataProvider}>
          <Resource
            name="posts"
            list={PostList}
            edit={PostEdit}
            show={PostShow}
            create={PostCreate}
          />
        </Admin>
      </TestMemoryRouter>
    );

    expect(await screen.findByText('Hello world')).toBeTruthy();
    expect(screen.getByText('Second post')).toBeTruthy();

    fireEvent.click(screen.getByText('Hello world'));
    expect(await screen.findByText('Post Hello world')).toBeTruthy();
    fireEvent.click(await screen.findByRole('link', { name: /edit/i }));

    const input = await screen.findByDisplayValue('Hello world');
    fireEvent.change(input, { target: { value: 'Updated title' } });
    fireEvent.click(screen.getByRole('button', { name: /save/i }));

    await waitFor(async () => {
      const { data } = await dataProvider.getOne<{ id: number; title: string }>(
        'posts',
        { id: 1 }
      );
      expect(data.title).toBe('Updated title');
    });
  });
});
