import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import fakeRestProvider from 'ra-data-fakerest';
import {
  type I18nProvider,
  memoryStore,
  Resource,
  TestMemoryRouter,
} from 'ra-core';
import { describe, expect, it, vi } from 'vitest';
import { createI18nProvider, i18nProvider } from '../../lib/i18nProvider';
import { defaultMessages } from '../../lib/messages';
import { Admin } from './admin';
import { DataTable } from './data-table';
import { DeleteButton, type DeleteButtonProps } from './delete-button';
import { List } from './list';

const renderList = (
  props: DeleteButtonProps,
  provider: I18nProvider = i18nProvider
) => {
  const dataProvider = fakeRestProvider({ posts: [{ id: 1, title: 'Hello' }] });
  vi.spyOn(dataProvider, 'delete');

  function PostList() {
    return (
      <List>
        <DataTable bulkActionButtons={false} rowClick={false}>
          <DataTable.Col source="title" />
          <DataTable.Col label="">
            <DeleteButton redirect={false} {...props} />
          </DataTable.Col>
        </DataTable>
      </List>
    );
  }
  render(
    <TestMemoryRouter initialEntries={['/posts']}>
      <Admin
        dataProvider={dataProvider}
        i18nProvider={provider}
        store={memoryStore()}
      >
        <Resource name="posts" list={PostList} />
      </Admin>
    </TestMemoryRouter>
  );
  return dataProvider;
};

describe('DeleteButton', () => {
  it('with a mutationMode other than undoable, deletes only once confirmed', async () => {
    const dataProvider = renderList({
      mutationMode: 'pessimistic',
      confirmTitle: 'Delete it?',
      confirmContent: 'Gone for good.',
    });
    fireEvent.click(await screen.findByRole('button', { name: 'Delete' }));

    const dialog = await screen.findByRole('dialog');
    expect(dialog.textContent).toContain('Delete it?');
    expect(dialog.textContent).toContain('Gone for good.');
    expect(dataProvider.delete).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));
    await waitFor(() => expect(screen.queryByText('Hello')).toBeNull());
    expect(dataProvider.delete).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it("cancelling the confirmation deletes nothing; the default texts are react-admin's", async () => {
    const dataProvider = renderList({ mutationMode: 'pessimistic' });
    fireEvent.click(await screen.findByRole('button', { name: 'Delete' }));

    const dialog = await screen.findByRole('dialog');
    expect(dialog.textContent).toContain('Delete Post #1');
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(dataProvider.delete).not.toHaveBeenCalled();
    expect(screen.getByText('Hello')).toBeTruthy();
  });

  it('undoable by default: no confirmation', async () => {
    renderList({});
    fireEvent.click(await screen.findByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(screen.queryByText('Hello')).toBeNull());
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('should render with the default label', async () => {
    renderList({});
    expect(await screen.findByRole('button', { name: 'Delete' })).toBeTruthy();
  });

  it('should render with a custom label', async () => {
    renderList({ label: 'Remove' });
    expect(await screen.findByRole('button', { name: 'Remove' })).toBeTruthy();
  });

  it('should render with a resource-specific label', async () => {
    renderList(
      {},
      createI18nProvider({
        ...defaultMessages,
        'resources.posts.action.delete': 'Remove this post',
      })
    );
    expect(
      await screen.findByRole('button', { name: 'Remove this post' })
    ).toBeTruthy();
  });
});
