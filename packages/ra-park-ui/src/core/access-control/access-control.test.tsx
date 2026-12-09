import { render, screen } from '@testing-library/react';
import {
  CanAccess,
  CoreAdminContext,
  memoryStore,
  ResourceContextProvider,
  TestMemoryRouter,
} from 'ra-core';
import fakeRestProvider from 'ra-data-fakerest';
import { describe, expect, it, vi } from 'vitest';
import { ScopeBase } from '../scope';
import { accessControl, type AccessRules } from './access-control';

type Permissions = {
  role: 'viewer' | 'editor';
  adminIn: ReadonlyArray<string>;
};

const RULES: AccessRules<Permissions> = {
  projects: {
    list: () => true,
    edit: ({ role }) => role === 'editor',
    delete: ({ adminIn }, scope) =>
      scope !== undefined && adminIn.includes(scope),
  },
  '*': { export: ({ role }) => role === 'editor' },
};

const controlFor = (permissions: Permissions) =>
  accessControl({
    getPermissions: () => Promise.resolve(permissions),
    rules: RULES,
  });

const ask = (
  permissions: Permissions,
  resource: string,
  action: string,
  scope?: string
) => {
  const params = { resource, action, scope };
  return controlFor(permissions).canAccess(params);
};

const EDITOR: Permissions = { role: 'editor', adminIn: ['north'] };
const VIEWER: Permissions = { role: 'viewer', adminIn: [] };

describe('accessControl', () => {
  it.each([
    [EDITOR, 'projects', 'list', true],
    [VIEWER, 'projects', 'list', true],
    [EDITOR, 'projects', 'edit', true],
    [VIEWER, 'projects', 'edit', false],
    [EDITOR, 'tasks', 'export', true],
    [VIEWER, 'tasks', 'export', false],
    // no rule: denied
    [EDITOR, 'projects', 'create', false],
    [EDITOR, 'tasks', 'list', false],
  ])('%o on %s.%s: %s', async (permissions, resource, action, expected) => {
    expect(await ask(permissions, resource, action)).toBe(expected);
  });

  it('gives a rule the scope', async () => {
    expect(await ask(EDITOR, 'projects', 'delete', 'north')).toBe(true);
    expect(await ask(EDITOR, 'projects', 'delete', 'south')).toBe(false);
    expect(await ask(EDITOR, 'projects', 'delete')).toBe(false);
  });

  it('answers getPermissions from the given function', async () => {
    expect(await controlFor(VIEWER).getPermissions({})).toEqual(VIEWER);
  });

  it("decides ra-core's <CanAccess> below <ScopeBase> with the selected scope", async () => {
    const getPermissions = vi.fn(() => Promise.resolve(EDITOR));
    render(
      <TestMemoryRouter initialEntries={['/projects?tenantId=north']}>
        <CoreAdminContext
          dataProvider={fakeRestProvider({ projects: [] })}
          store={memoryStore()}
          authProvider={{
            login: () => Promise.resolve(),
            logout: () => Promise.resolve(),
            checkAuth: () => Promise.resolve(),
            checkError: () => Promise.resolve(),
            ...accessControl({ getPermissions, rules: RULES }),
          }}
        >
          <ScopeBase
            param="tenantId"
            scopes={[
              { id: 'north', name: 'North' },
              { id: 'south', name: 'South' },
            ]}
          >
            <ResourceContextProvider value="projects">
              <CanAccess action="delete" accessDenied={<p>cannot delete</p>}>
                <p>can delete</p>
              </CanAccess>
              <CanAccess action="create" accessDenied={<p>cannot create</p>}>
                <p>can create</p>
              </CanAccess>
            </ResourceContextProvider>
          </ScopeBase>
        </CoreAdminContext>
      </TestMemoryRouter>
    );
    expect(await screen.findByText('can delete')).toBeDefined();
    expect(await screen.findByText('cannot create')).toBeDefined();
  });
});
