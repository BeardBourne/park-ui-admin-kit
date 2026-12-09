import { render, screen, within } from '@testing-library/react';
import fakeRestProvider from 'ra-data-fakerest';
import {
  CreateBase,
  EditBase,
  ListBase,
  memoryStore,
  Resource,
  type ResourceProps,
  ShowBase,
  TestMemoryRouter,
} from 'ra-core';
import { describe, expect, it } from 'vitest';
import { i18nProvider } from '../../lib/i18nProvider';
import { Admin } from './admin';
import {
  ResourceBreadcrumb,
  type ResourceBreadcrumbProps,
} from './resource-breadcrumb';
import { Show } from './show';

const renderAt = (
  path: string,
  resource: Partial<ResourceProps>,
  posts = [{ id: 1, title: 'Hello' }]
) =>
  render(
    <TestMemoryRouter initialEntries={[path]}>
      <Admin
        dataProvider={fakeRestProvider({ posts })}
        i18nProvider={i18nProvider}
        store={memoryStore()}
      >
        <Resource name="posts" recordRepresentation="title" {...resource} />
      </Admin>
    </TestMemoryRouter>
  );

/** Each item's text, and where it links (`null` for the current page). */
const trail = async () => {
  const nav = await screen.findByRole('navigation', { name: 'breadcrumb' });
  const items = await within(nav).findAllByRole('listitem');
  return items
    .filter((item) => item.getAttribute('aria-hidden') !== 'true')
    .map((item) => [
      item.textContent,
      within(item).queryByRole('link')?.getAttribute('href') ?? null,
    ]);
};

function InShow(props: ResourceBreadcrumbProps) {
  return (
    <ShowBase>
      <ResourceBreadcrumb {...props} />
    </ShowBase>
  );
}

function Placeholder() {
  return null;
}

describe('<ResourceBreadcrumb />', () => {
  it('leads from the list to the record on a show page', async () => {
    renderAt('/posts/1/show', { list: Placeholder, show: () => <InShow /> });
    await screen.findByText('Hello');
    expect(await trail()).toEqual([
      ['Posts', '/posts'],
      ['Hello', null],
    ]);
    expect(
      screen.getByText('Hello').closest('[aria-current="page"]')
    ).not.toBeNull();
  });

  it("leads from the list to the record on an edit page, as sak's Edit does", async () => {
    renderAt('/posts/1', {
      list: Placeholder,
      show: Placeholder,
      edit: () => (
        <EditBase>
          <ResourceBreadcrumb page="edit" />
        </EditBase>
      ),
    });
    await screen.findByText('Hello');
    expect(await trail()).toEqual([
      ['Posts', '/posts'],
      ['Hello', null],
    ]);
  });

  it('links the record to its edit page when the resource has no show page', async () => {
    renderAt('/posts/1', {
      edit: () => (
        <EditBase>
          <ResourceBreadcrumb page="show" append={[{ label: 'Comments' }]} />
        </EditBase>
      ),
    });
    await screen.findByText('Hello');
    // Without a list page, the resource's name is plain text.
    expect(await trail()).toEqual([
      ['Posts', null],
      ['Hello', '/posts/1'],
      ['Comments', null],
    ]);
  });

  it('leaves the record unlinked on its edit page when it has no show page', async () => {
    renderAt('/posts/1', {
      list: Placeholder,
      edit: () => (
        <EditBase>
          <ResourceBreadcrumb
            page="edit"
            append={[{ label: 'ra.action.edit' }]}
          />
        </EditBase>
      ),
    });
    await screen.findByText('Hello');
    expect(await trail()).toEqual([
      ['Posts', '/posts'],
      ['Hello', null],
      ['Edit', null],
    ]);
  });

  it('names the create page', async () => {
    renderAt('/posts/create', {
      list: Placeholder,
      create: () => (
        <CreateBase>
          <ResourceBreadcrumb page="create" />
        </CreateBase>
      ),
    });
    expect(await trail()).toEqual([
      ['Posts', '/posts'],
      ['Create', null],
    ]);
  });

  it('is the resource alone on a list page', async () => {
    renderAt('/posts', {
      list: () => (
        <ListBase>
          <ResourceBreadcrumb />
        </ListBase>
      ),
    });
    expect(await trail()).toEqual([['Posts', null]]);
  });

  it('adds custom items around its own, translating string labels', async () => {
    renderAt('/posts/1/show', {
      list: Placeholder,
      show: () => (
        <InShow
          prepend={[{ label: 'Blog', to: '/blog' }]}
          append={[{ label: 'ra.action.edit' }]}
        />
      ),
    });
    await screen.findByText('Hello');
    expect(await trail()).toEqual([
      ['Blog', '/blog'],
      ['Posts', '/posts'],
      ['Hello', '/posts/1/show'],
      ['Edit', null],
    ]);
  });

  it('shows the record as it is, without translating it again', async () => {
    renderAt('/posts/1/show', { list: Placeholder, show: () => <InShow /> }, [
      { id: 1, title: 'ra.action.edit' },
    ]);
    await screen.findByText('ra.action.edit');
    expect(await trail()).toEqual([
      ['Posts', '/posts'],
      ['ra.action.edit', null],
    ]);
  });

  it("renders into the layout's header with portal", async () => {
    renderAt('/posts/1/show', {
      list: Placeholder,
      show: () => (
        <Show disableBreadcrumb>
          <ResourceBreadcrumb portal append={[{ label: 'ra.action.edit' }]} />
        </Show>
      ),
    });
    await screen.findByRole('heading', { name: 'Post Hello' });
    const header = document.getElementById('breadcrumb');
    expect(header).not.toBeNull();
    expect(within(header ?? document.body).getByText('Edit').textContent).toBe(
      'Edit'
    );
  });
});
