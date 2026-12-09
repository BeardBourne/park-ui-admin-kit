import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import {
  CoreAdminContext,
  type DataProvider,
  Form,
  LinkBase,
  memoryStore,
  reactRouterProvider,
  ResourceContextProvider,
  type RouterProvider,
  TestMemoryRouter,
  useEditContext,
  useInput,
  useShowContext,
} from 'ra-core';
import fakeRestProvider from 'ra-data-fakerest';
import { type ReactNode, useEffect } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { CreateDialogBase } from './create-dialog-base';
import { EditDialogBase } from './edit-dialog-base';
import { ShowDialogBase } from './show-dialog-base';
import { useRecordDialog } from './record-dialog-context';
import {
  useRecordDialogLinkState,
  useRecordDialogRoute,
} from './record-dialog-route';

type Post = { id: number; title: string };

const makeDataProvider = () =>
  fakeRestProvider({ posts: [{ id: 1, title: 'Hello' }] });

function TitleInput() {
  const { field } = useInput({ source: 'title' });
  return <input aria-label="title" {...field} />;
}

// A stand-in for a UI kit's dialog chrome: no animation, so it reports the exit at once.
function Chrome({ children }: { children: ReactNode }) {
  const dialog = useRecordDialog();
  const isOpen = dialog?.isOpen ?? false;
  const onExitComplete = dialog?.onExitComplete;
  useEffect(() => {
    if (!isOpen) {
      onExitComplete?.();
    }
  }, [isOpen, onExitComplete]);
  return (
    <dialog open data-mode={dialog?.mode}>
      <button type="button" onClick={dialog?.close}>
        close
      </button>
      {children}
    </dialog>
  );
}

function EditTitle() {
  return <p>{useEditContext<Post>().record?.title ?? 'loading'}</p>;
}

function ShowTitle() {
  return <p>show {useShowContext<Post>().record?.title ?? 'loading'}</p>;
}

function RouteProbe() {
  const route = useRecordDialogRoute();
  return (
    <output>
      {route.kind}
      {route.kind === 'edit' || route.kind === 'show' ? ` ${route.id}` : ''}
    </output>
  );
}

// What park-ui-admin-kit's buttons and row clicks do: link to a dialog with the state that records the way back.
function DialogLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <LinkBase to={to} state={useRecordDialogLinkState()}>
      {children}
    </LinkBase>
  );
}

const setup = ({
  path,
  entries = [path],
  children,
  dataProvider = makeDataProvider(),
}: {
  path: string;
  entries?: Array<string>;
  children: ReactNode;
  dataProvider?: DataProvider;
}) => {
  const location: { pathname: string; back?: () => Promise<void> | void } = {
    pathname: '',
  };
  render(
    <TestMemoryRouter
      initialEntries={entries}
      initialIndex={entries.length - 1}
      locationCallback={(l) => {
        location.pathname = l.pathname;
      }}
      navigateCallback={(navigate) => {
        location.back = () => navigate(-1);
      }}
    >
      <CoreAdminContext dataProvider={dataProvider} store={memoryStore()}>
        <ResourceContextProvider value="posts">
          {children}
        </ResourceContextProvider>
      </CoreAdminContext>
    </TestMemoryRouter>
  );
  return location;
};

const editForm = (
  <Chrome>
    <EditTitle />
    <Form>
      <TitleInput />
      <button type="submit">save</button>
    </Form>
  </Chrome>
);

describe('useRecordDialogRoute', () => {
  it.each([
    ['/posts', 'none'],
    ['/posts/create', 'create'],
    ['/posts/7', 'edit 7'],
    ['/posts/7/show', 'show 7'],
    ['/posts/7/2', 'edit 7'],
  ])('reads %s as %s', async (path, expected) => {
    setup({ path, children: <RouteProbe /> });
    const probe = await screen.findByRole('status');
    expect(probe.textContent).toBe(expected);
  });
});

describe('useRecordDialogRoute under a basename', () => {
  // ra-router-tanstack's useMatch, which strips the basename from the pathname before it matches.
  const strippingRouter: RouterProvider = {
    ...reactRouterProvider,
    useMatch: (pattern) =>
      reactRouterProvider.useMatch({
        ...pattern,
        path: `/admin${pattern.path}`,
      }),
  };

  it.each([
    ['react-router', reactRouterProvider],
    ['a router that strips the basename', strippingRouter],
  ])('reads the sub-paths with %s', async (_, routerProvider) => {
    render(
      <TestMemoryRouter initialEntries={['/admin/posts/7/show']}>
        <CoreAdminContext
          dataProvider={makeDataProvider()}
          store={memoryStore()}
          basename="/admin"
          routerProvider={routerProvider}
        >
          <ResourceContextProvider value="posts">
            <RouteProbe />
          </ResourceContextProvider>
        </CoreAdminContext>
      </TestMemoryRouter>
    );
    const probe = await screen.findByRole('status');
    expect(probe.textContent).toBe('show 7');
  });
});

describe('route mode', () => {
  it('opens the edit dialog on the record sub-path and closes back to the list', async () => {
    const location = setup({
      path: '/posts/1',
      children: <EditDialogBase>{editForm}</EditDialogBase>,
    });
    await screen.findByText('Hello');
    expect(screen.getByRole('dialog').dataset.mode).toBe('route');
    fireEvent.click(screen.getByText('close'));
    await waitFor(() => expect(location.pathname).toBe('/posts'));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('steps back to the list when a link from the list opened it, so Back leaves the list', async () => {
    const location = setup({
      path: '/posts',
      entries: ['/elsewhere', '/posts'],
      children: (
        <>
          <DialogLink to="/posts/1">open</DialogLink>
          <EditDialogBase>{editForm}</EditDialogBase>
        </>
      ),
    });
    fireEvent.click(screen.getByText('open'));
    await screen.findByText('Hello');
    fireEvent.click(screen.getByText('close'));
    await waitFor(() => expect(location.pathname).toBe('/posts'));
    await location.back?.();
    await waitFor(() => expect(location.pathname).toBe('/elsewhere'));
  });

  it('steps back past the show dialog after switching to edit inside it', async () => {
    const location = setup({
      path: '/posts',
      entries: ['/elsewhere', '/posts'],
      children: (
        <>
          <DialogLink to="/posts/1/show">open</DialogLink>
          <ShowDialogBase>
            <Chrome>
              <ShowTitle />
              <DialogLink to="/posts/1">edit</DialogLink>
            </Chrome>
          </ShowDialogBase>
          <EditDialogBase>{editForm}</EditDialogBase>
        </>
      ),
    });
    fireEvent.click(screen.getByText('open'));
    fireEvent.click(await screen.findByText('edit'));
    await screen.findByText('Hello');
    fireEvent.click(screen.getByText('close'));
    await waitFor(() => expect(location.pathname).toBe('/posts'));
    await location.back?.();
    await waitFor(() => expect(location.pathname).toBe('/elsewhere'));
  });

  it('replaces a deep-linked dialog with the list', async () => {
    const location = setup({
      path: '/posts/1',
      entries: ['/elsewhere', '/posts/1'],
      children: <EditDialogBase>{editForm}</EditDialogBase>,
    });
    await screen.findByText('Hello');
    fireEvent.click(screen.getByText('close'));
    await waitFor(() => expect(location.pathname).toBe('/posts'));
    await location.back?.();
    await waitFor(() => expect(location.pathname).toBe('/elsewhere'));
  });

  it('asks before stepping back with unsaved changes', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    const location = setup({
      path: '/posts',
      entries: ['/elsewhere', '/posts'],
      children: (
        <>
          <DialogLink to="/posts/1">open</DialogLink>
          <EditDialogBase>
            <Chrome>
              <Form warnWhenUnsavedChanges>
                <TitleInput />
              </Form>
            </Chrome>
          </EditDialogBase>
        </>
      ),
    });
    fireEvent.click(screen.getByText('open'));
    fireEvent.change(await screen.findByDisplayValue('Hello'), {
      target: { value: 'Changed' },
    });
    fireEvent.click(screen.getByText('close'));
    await waitFor(() => expect(confirm).toHaveBeenCalledOnce());
    expect(location.pathname).toBe('/posts/1');

    confirm.mockReturnValue(true);
    fireEvent.click(screen.getByText('close'));
    await waitFor(() => expect(location.pathname).toBe('/posts'));
    expect(confirm).toHaveBeenCalledTimes(2);
    confirm.mockRestore();
  });

  it('stays closed on the list and on other sub-paths', async () => {
    setup({
      path: '/posts/1/show',
      children: (
        <>
          <EditDialogBase>{editForm}</EditDialogBase>
          <CreateDialogBase>
            <Chrome>create</Chrome>
          </CreateDialogBase>
          <ShowDialogBase>
            <Chrome>
              <ShowTitle />
            </Chrome>
          </ShowDialogBase>
        </>
      ),
    });
    await screen.findByText('show Hello');
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
  });

  it('returns to the list after a successful save', async () => {
    const dataProvider = makeDataProvider();
    const update = vi.spyOn(dataProvider, 'update');
    const location = setup({
      path: '/posts/1',
      dataProvider,
      children: (
        <EditDialogBase mutationMode="pessimistic">{editForm}</EditDialogBase>
      ),
    });
    fireEvent.change(await screen.findByDisplayValue('Hello'), {
      target: { value: 'Changed' },
    });
    fireEvent.click(screen.getByText('save'));
    await waitFor(() => expect(location.pathname).toBe('/posts'));
    expect(update).toHaveBeenCalledWith(
      'posts',
      expect.objectContaining({ id: '1', data: { id: 1, title: 'Changed' } })
    );
  });
});

describe('controlled mode', () => {
  it('follows the open prop and calls onClose', async () => {
    const onClose = vi.fn();
    setup({
      path: '/posts',
      children: (
        <>
          <ShowDialogBase open={false} onClose={onClose} id={1}>
            <Chrome>closed</Chrome>
          </ShowDialogBase>
          <ShowDialogBase open onClose={onClose} id={1}>
            <Chrome>
              <ShowTitle />
            </Chrome>
          </ShowDialogBase>
        </>
      ),
    });
    await screen.findByText('show Hello');
    expect(screen.queryByText('closed')).toBeNull();
    expect(screen.getByRole('dialog').dataset.mode).toBe('controlled');
    fireEvent.click(screen.getByText('close'));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('closes after creating, without leaving the page', async () => {
    const onClose = vi.fn();
    const dataProvider = makeDataProvider();
    const create = vi.spyOn(dataProvider, 'create');
    const location = setup({
      path: '/posts',
      dataProvider,
      children: (
        <CreateDialogBase open onClose={onClose}>
          <Chrome>
            <Form>
              <TitleInput />
              <button type="submit">save</button>
            </Form>
          </Chrome>
        </CreateDialogBase>
      ),
    });
    fireEvent.change(screen.getByLabelText('title'), {
      target: { value: 'New' },
    });
    fireEvent.click(screen.getByText('save'));
    await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
    expect(create).toHaveBeenCalledWith(
      'posts',
      expect.objectContaining({ data: { title: 'New' } })
    );
    expect(location.pathname).toBe('/posts');
  });

  it('asks before dropping unsaved changes when the form sets warnWhenUnsavedChanges', async () => {
    const onClose = vi.fn();
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    setup({
      path: '/posts',
      children: (
        <EditDialogBase open onClose={onClose} id={1}>
          <Chrome>
            <Form warnWhenUnsavedChanges>
              <TitleInput />
            </Form>
          </Chrome>
        </EditDialogBase>
      ),
    });
    const input = await screen.findByDisplayValue('Hello');

    fireEvent.click(screen.getByText('close'));
    expect(confirm).not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalledOnce();

    fireEvent.change(input, { target: { value: 'Changed' } });
    fireEvent.click(screen.getByText('close'));
    await waitFor(() => expect(confirm).toHaveBeenCalledOnce());
    expect(onClose).toHaveBeenCalledOnce();

    confirm.mockReturnValue(true);
    fireEvent.click(screen.getByText('close'));
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(2));
    expect(confirm).toHaveBeenCalledTimes(2);
    confirm.mockRestore();
  });
});
