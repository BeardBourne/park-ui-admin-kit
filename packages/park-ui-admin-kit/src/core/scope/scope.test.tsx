import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import {
  type AuthProvider,
  CoreAdminContext,
  type DataProvider,
  LinkBase,
  memoryStore,
  TestMemoryRouter,
  useCanAccess,
  useGetList,
  useListController,
  useNavigate,
  useStore,
} from 'ra-core';
import fakeRestProvider from 'ra-data-fakerest';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ScopeBase } from './scope-base';
import { useScope } from './scope-context';
import {
  keepSearchParam,
  withoutSearchParam,
  withSearchParam,
} from './search-param';
import { withScope } from './with-scope';

const TENANTS = [
  { id: 'north', name: 'North' },
  { id: 'south', name: 'South' },
];

const makeDataProvider = () =>
  fakeRestProvider({
    projects: [
      { id: 1, tenantId: 'north', title: 'Harbor' },
      { id: 2, tenantId: 'south', title: 'Bridge' },
      { id: 3, tenantId: 'south', title: 'Tunnel' },
    ],
  });

function Projects() {
  const scope = useScope();
  const { data } = useGetList<{ id: number; title: string }>('projects', {
    sort: { field: 'id', order: 'ASC' },
  });
  const { canAccess } = useCanAccess({ resource: 'projects', action: 'edit' });
  const navigate = useNavigate();
  return (
    <>
      <h1>{scope?.scope}</h1>
      <ul>
        {data?.map((project) => (
          <li key={project.id}>{project.title}</li>
        ))}
      </ul>
      <p>{canAccess === true ? 'may edit' : 'read only'}</p>
      {scope?.scopes.map(({ id, name }) => (
        <button key={id} type="button" onClick={() => scope.setScope(id)}>
          {name}
        </button>
      ))}
      <LinkBase to="/projects/1">open</LinkBase>
      <button
        type="button"
        onClick={() => navigate({ search: '?page=2' }, { replace: true })}
      >
        next page
      </button>
    </>
  );
}

/** A list whose default filter shows one project; react-admin drops the default when the URL has list params. */
function DefaultFilteredProjects() {
  const { data } = useListController<{ id: number; title: string }>({
    resource: 'projects',
    filterDefaultValues: { title: 'Tunnel' },
  });
  return (
    <ul>
      {data?.map((project) => (
        <li key={project.id}>{project.title}</li>
      ))}
    </ul>
  );
}

/** A stored choice, e.g. a list's filter. */
function StoredChoice() {
  const scope = useScope();
  const [choice, setChoice] = useStore('projects.choice', 'none');
  return (
    <>
      <p>chose {choice}</p>
      <button type="button" onClick={() => setChoice('Bridge')}>
        choose
      </button>
      {scope?.scopes.map(({ id, name }) => (
        <button key={id} type="button" onClick={() => scope.setScope(id)}>
          {name}
        </button>
      ))}
    </>
  );
}

const setup = ({
  entry = '/projects',
  scopes = TENANTS,
  dataProvider = makeDataProvider(),
  authProvider,
  children = <Projects />,
}: {
  entry?: string;
  scopes?: typeof TENANTS;
  dataProvider?: DataProvider;
  authProvider?: AuthProvider;
  children?: ReactNode;
} = {}) => {
  const location = { pathname: '', search: '' };
  const getList = vi.spyOn(dataProvider, 'getList');
  render(
    <TestMemoryRouter
      initialEntries={[entry]}
      locationCallback={(l) => {
        location.pathname = l.pathname;
        location.search = l.search;
      }}
    >
      <CoreAdminContext
        dataProvider={dataProvider}
        authProvider={authProvider}
        store={memoryStore()}
      >
        <ScopeBase
          param="tenantId"
          scopes={scopes}
          filter
          empty={<p>no tenant</p>}
        >
          {children}
        </ScopeBase>
      </CoreAdminContext>
    </TestMemoryRouter>
  );
  return { location, getList };
};

describe('ScopeBase', () => {
  it('selects the first scope when the URL names none, and lists its records with the scope in meta and filter', async () => {
    const { location, getList } = setup();

    expect(await screen.findByRole('heading')).toHaveProperty(
      'textContent',
      'north'
    );
    expect(await screen.findByText('Harbor')).toBeDefined();
    expect(screen.queryByText('Bridge')).toBeNull();
    expect(location.search).toBe('?tenantId=north');
    expect(getList).toHaveBeenCalledWith(
      'projects',
      expect.objectContaining({
        filter: { tenantId: 'north' },
        meta: { tenantId: 'north' },
      })
    );
  });

  it('reads the scope from the URL, and refetches when it is switched; switching back shows that scope again', async () => {
    const { location } = setup({ entry: '/projects?tenantId=south' });
    expect(await screen.findByText('Tunnel')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: 'North' }));
    expect(await screen.findByText('Harbor')).toBeDefined();
    expect(screen.queryByText('Tunnel')).toBeNull();
    expect(location.search).toBe('?tenantId=north');

    fireEvent.click(screen.getByRole('button', { name: 'South' }));
    expect(await screen.findByText('Tunnel')).toBeDefined();
    expect(screen.queryByText('Harbor')).toBeNull();
  });

  it('takes a scope the user may not select for none', async () => {
    const { location } = setup({ entry: '/projects?tenantId=west' });
    expect(await screen.findByText('Harbor')).toBeDefined();
    expect(location.search).toBe('?tenantId=north');
  });

  it('shows `empty` when there is no scope to select', async () => {
    setup({ scopes: [] });
    expect(await screen.findByText('no tenant')).toBeDefined();
  });

  it("keeps the scope in react-admin's links and in navigations that replace the query string", async () => {
    const { location } = setup({ entry: '/projects?tenantId=south' });
    await screen.findByText('Tunnel');

    fireEvent.click(screen.getByRole('button', { name: 'next page' }));
    await waitFor(() => expect(location.search).toBe('?page=2&tenantId=south'));

    fireEvent.click(screen.getByRole('link', { name: 'open' }));
    await waitFor(() => expect(location.pathname).toBe('/projects/1'));
    expect(location.search).toBe('?tenantId=south');
  });

  it("leaves the scope out of react-admin's location, so a list's default filter still applies", async () => {
    setup({
      entry: '/projects?tenantId=south',
      children: <DefaultFilteredProjects />,
    });
    await screen.findByText('Tunnel');
    expect(screen.queryByText('Bridge')).toBeNull();
  });

  it("keeps each scope's stored items apart", async () => {
    setup({ entry: '/projects?tenantId=south', children: <StoredChoice /> });
    fireEvent.click(await screen.findByRole('button', { name: 'choose' }));
    await screen.findByText('chose Bridge');

    fireEvent.click(screen.getByRole('button', { name: 'North' }));
    await screen.findByText('chose none');
    fireEvent.click(screen.getByRole('button', { name: 'South' }));
    await screen.findByText('chose Bridge');
  });

  it("asks the auth provider's canAccess with the scope", async () => {
    const canAccess = vi.fn((params: object) =>
      Promise.resolve('scope' in params && params.scope === 'south')
    );
    setup({
      entry: '/projects?tenantId=south',
      authProvider: {
        login: () => Promise.resolve(),
        logout: () => Promise.resolve(),
        checkAuth: () => Promise.resolve(),
        checkError: () => Promise.resolve(),
        canAccess,
      },
    });
    expect(await screen.findByText('may edit')).toBeDefined();
    expect(canAccess).toHaveBeenCalledWith(
      expect.objectContaining({
        resource: 'projects',
        action: 'edit',
        scope: 'south',
      })
    );

    fireEvent.click(screen.getByRole('button', { name: 'North' }));
    expect(await screen.findByText('read only')).toBeDefined();
  });
});

describe('withScope', () => {
  it('adds the scope to meta, and with `filter` to list filters only', async () => {
    const dataProvider = makeDataProvider();
    const getOne = vi.spyOn(dataProvider, 'getOne');
    const getList = vi.spyOn(dataProvider, 'getList');
    const scoped = withScope(dataProvider, {
      param: 'tenantId',
      scope: 'south',
    });
    const pagination = { page: 1, perPage: 10 };
    const sort = { field: 'id', order: 'ASC' as const };

    await scoped.getOne('projects', { id: 2, meta: { reason: 'audit' } });
    await scoped.getList('projects', { filter: { q: 'a' }, pagination, sort });

    expect(getOne).toHaveBeenCalledWith('projects', {
      id: 2,
      meta: { reason: 'audit', tenantId: 'south' },
    });
    expect(getList).toHaveBeenCalledWith('projects', {
      filter: { q: 'a' },
      pagination,
      sort,
      meta: { tenantId: 'south' },
    });
  });
});

describe('search parameters', () => {
  it.each([
    ['/projects', '/projects?tenantId=n'],
    ['/projects?page=2#top', '/projects?page=2&tenantId=n#top'],
    ['/projects?tenantId=s', '/projects?tenantId=s'],
  ])('keeps the scope in %s', (to, expected) => {
    expect(keepSearchParam(to, 'tenantId', 'n')).toBe(expected);
  });

  it('keeps the scope in a location object, and the rest of the query string as written', () => {
    expect(
      keepSearchParam(
        { pathname: '/projects', search: '?filter=%7B%7D' },
        'tenantId',
        'n'
      )
    ).toEqual({ pathname: '/projects', search: '?filter=%7B%7D&tenantId=n' });
    expect(withSearchParam('?tenantId=s&page=2', 'tenantId', 'n')).toBe(
      '?page=2&tenantId=n'
    );
    expect(withoutSearchParam('?tenantId=s&page=2', 'tenantId')).toBe(
      '?page=2'
    );
    expect(withoutSearchParam('?tenantId=s', 'tenantId')).toBe('');
  });
});
