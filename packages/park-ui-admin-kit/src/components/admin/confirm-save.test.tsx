import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import fakeRestProvider from 'ra-data-fakerest';
import { memoryStore, Resource, TestMemoryRouter } from 'ra-core';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { i18nProvider } from '../../lib/i18nProvider';
import { Admin } from './admin';
import { Create } from './create';
import { Edit } from './edit';
import { SimpleForm } from './simple-form';
import { TextInput } from './text-input';

const Values = z.object({ title: z.string() });

function PostEdit() {
  return (
    <Edit mutationMode="pessimistic" redirect={false}>
      <SimpleForm
        confirmSave={{
          title: 'Publish the new title?',
          content: (values) => `It becomes 「${Values.parse(values).title}」.`,
          confirm: 'Publish',
        }}
      >
        <TextInput source="title" />
      </SimpleForm>
    </Edit>
  );
}

function DefaultEdit() {
  return (
    <Edit mutationMode="pessimistic" redirect={false}>
      <SimpleForm confirmSave={{ title: 'Save the post?' }}>
        <TextInput source="title" />
        <TextInput source="body" />
      </SimpleForm>
    </Edit>
  );
}

function DefaultCreate() {
  return (
    <Create redirect={false}>
      <SimpleForm confirmSave={{ title: 'Save the post?' }}>
        <TextInput source="title" />
        <TextInput source="body" />
      </SimpleForm>
    </Create>
  );
}

const renderAt = (path: string) =>
  render(
    <TestMemoryRouter initialEntries={[path]}>
      <Admin
        dataProvider={fakeRestProvider({
          posts: [{ id: 1, title: 'Hello', body: 'Unchanged body' }],
        })}
        i18nProvider={i18nProvider}
        store={memoryStore()}
      >
        <Resource name="posts" edit={DefaultEdit} create={DefaultCreate} />
      </Admin>
    </TestMemoryRouter>
  );

const setup = () => {
  const dataProvider = fakeRestProvider({ posts: [{ id: 1, title: 'Hello' }] });
  const update = vi.spyOn(dataProvider, 'update');
  render(
    <TestMemoryRouter initialEntries={['/posts/1']}>
      <Admin
        dataProvider={dataProvider}
        i18nProvider={i18nProvider}
        store={memoryStore()}
      >
        <Resource name="posts" edit={PostEdit} />
      </Admin>
    </TestMemoryRouter>
  );
  return { update };
};

const changeTitle = async (title: string) => {
  fireEvent.change(await screen.findByDisplayValue('Hello'), {
    target: { value: title },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Save' }));
  return screen.findByRole('dialog', { name: 'Publish the new title?' });
};

describe('SimpleForm confirmSave', () => {
  it('shows the values and saves only once confirmed', async () => {
    const { update } = setup();
    const dialog = await changeTitle('Hello again');

    expect(dialog.textContent).toContain('It becomes 「Hello again」.');
    expect(update).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Publish' }));
    await waitFor(() =>
      expect(update).toHaveBeenCalledWith(
        'posts',
        expect.objectContaining({ data: { id: 1, title: 'Hello again' } })
      )
    );
    await waitFor(() =>
      expect(
        screen.queryByRole('dialog', { name: 'Publish the new title?' })
      ).toBeNull()
    );
  });

  it('keeps the form as it is when cancelled', async () => {
    const { update } = setup();
    const dialog = await changeTitle('Hello again');

    fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    await waitFor(() =>
      expect(
        screen.queryByRole('dialog', { name: 'Publish the new title?' })
      ).toBeNull()
    );
    expect(screen.getByDisplayValue('Hello again')).toBeDefined();
    expect(update).not.toHaveBeenCalled();
  });

  describe('by default, lists what the save changes', () => {
    it('on edit, only the fields that differ from the record', async () => {
      renderAt('/posts/1');
      fireEvent.change(await screen.findByDisplayValue('Hello'), {
        target: { value: 'Hello again' },
      });
      fireEvent.click(screen.getByRole('button', { name: 'Save' }));
      const dialog = await screen.findByRole('dialog', {
        name: 'Save the post?',
      });

      expect(within(dialog).getByText('Title')).toBeDefined();
      expect(within(dialog).getByText('Hello')).toBeDefined();
      expect(within(dialog).getByText('Hello again')).toBeDefined();
      expect(within(dialog).queryByText('Body')).toBeNull();
      expect(within(dialog).queryByText('Unchanged body')).toBeNull();
    });

    it('on create, every value', async () => {
      renderAt('/posts/create');
      fireEvent.change(await screen.findByLabelText('Title'), {
        target: { value: 'New post' },
      });
      fireEvent.change(screen.getByLabelText('Body'), {
        target: { value: 'New body' },
      });
      fireEvent.click(screen.getByRole('button', { name: 'Save' }));
      const dialog = await screen.findByRole('dialog', {
        name: 'Save the post?',
      });

      expect(within(dialog).getByText('New post')).toBeDefined();
      expect(within(dialog).getByText('New body')).toBeDefined();
    });
  });
});
