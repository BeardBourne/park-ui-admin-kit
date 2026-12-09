import {
  hashKey,
  QueryClient,
  QueryClientProvider,
  useQueryClient,
} from '@tanstack/react-query';
import {
  AuthContext,
  type AuthProvider,
  DataProviderContext,
  type RouterLinkProps,
  type RouterNavigateFunction,
  type RouterNavigateProps,
  type RouterProvider,
  RouterProviderContext,
  type Store,
  StoreContext,
  useLocation,
  useNavigate,
  useRouterProvider,
  useStoreContext,
} from 'ra-core';
import { createContext, type ReactNode, useContext, useState } from 'react';
import {
  type ScopeChoice,
  ScopeContext,
  type ScopeContextValue,
} from './scope-context';
import {
  keepSearchParam,
  searchParamOf,
  withoutSearchParam,
  withSearchParam,
} from './search-param';
import { withScope } from './with-scope';

export type ScopeBaseProps = {
  /** The URL search parameter holding the selected scope's id, e.g. `tenantId`; also its name in `meta`. */
  param: string;
  /** The scopes the user may select. A URL naming another one counts as none selected. */
  scopes: ReadonlyArray<ScopeChoice>;
  /** Also put the scope in list filters (see `withScope`). */
  filter?: boolean;
  /** Shown when there is no scope to select. */
  empty?: ReactNode;
  children: ReactNode;
};

/** The router provider that the scope's own wraps, read by the wrapped `Link`, `Navigate` and `useNavigate`. */
const OuterRouterContext = createContext<RouterProvider | undefined>(undefined);

const useScopedRouting = () => {
  const base = useContext(OuterRouterContext);
  const value = useContext(ScopeContext);
  if (base === undefined || value === undefined) {
    throw new Error('Scoped routing is used outside <ScopeBase>');
  }
  return {
    base,
    param: value.param,
    keep: (to: RouterLinkProps['to']) =>
      keepSearchParam(to, value.param, value.scope),
  };
};

// Module-level components, so that their identity never changes: a router provider whose `Link` changed on every
// render would remount every link below it.
function ScopedLink(props: RouterLinkProps) {
  const { base, keep } = useScopedRouting();
  return <base.Link {...props} to={keep(props.to)} />;
}

function ScopedNavigate(props: RouterNavigateProps) {
  const { base, keep } = useScopedRouting();
  return <base.Navigate {...props} to={keep(props.to)} />;
}

const useScopedNavigate = (): RouterNavigateFunction => {
  const { base, keep } = useScopedRouting();
  const navigate = base.useNavigate();
  return (to, options) =>
    navigate(typeof to === 'number' ? to : keep(to), options);
};

// The location without the scope's parameter: react-admin reads a list's params from the query string, and any
// parameter there (the scope's too) would make it ignore the list's stored params and `filterDefaultValues`.
const useScopedLocation = () => {
  const { base, param } = useScopedRouting();
  const location = base.useLocation();
  return { ...location, search: withoutSearchParam(location.search, param) };
};

/**
 * A client over the same caches whose query hashes carry the scope: each scope's data is cached apart (switching back
 * shows that scope's data, never another's), and clearing the app's client clears it too.
 */
const scopedQueryClient = (
  outer: QueryClient,
  param: string,
  scope: string
) => {
  const defaults = outer.getDefaultOptions();
  return new QueryClient({
    queryCache: outer.getQueryCache(),
    mutationCache: outer.getMutationCache(),
    defaultOptions: {
      ...defaults,
      queries: {
        ...defaults.queries,
        queryKeyHashFn: (queryKey) =>
          hashKey([{ [param]: scope }, ...queryKey]),
      },
    },
  });
};

/**
 * The store with each scope's items apart (a list's filters, sort and columns), under `prefix`: a filter chosen in one
 * scope would name records of another. The outer store sets itself up and tears itself down.
 */
const scopedStore = (store: Store, prefix: string): Store => ({
  setup: () => undefined,
  teardown: () => undefined,
  getItem: (key, defaultValue) => store.getItem(prefix + key, defaultValue),
  setItem: (key, value) => store.setItem(prefix + key, value),
  removeItem: (key) => store.removeItem(prefix + key),
  removeItems: (keyPrefix) => store.removeItems(prefix + keyPrefix),
  reset: () => store.removeItems(prefix),
  subscribe: (key, callback) => store.subscribe(prefix + key, callback),
  listItems: (keyPrefix = '') =>
    Object.fromEntries(
      Object.entries(store.listItems?.(prefix + keyPrefix) ?? {}).map(
        ([key, item]) => [key.slice(prefix.length), item]
      )
    ),
});

/** The auth provider's `canAccess` asked with the scope, as `params.scope`. */
const withScopedAccess = (
  authProvider: AuthProvider | undefined,
  scope: string
): AuthProvider | undefined =>
  authProvider?.canAccess === undefined
    ? authProvider
    : {
        ...authProvider,
        canAccess: (params) => {
          const scoped = { ...params, scope };
          return authProvider.canAccess?.(scoped) ?? Promise.resolve(true);
        },
      };

/** Everything below sees one scope; remounted (by its `key`) when the scope changes. */
function ScopedContexts({
  value,
  filter,
  children,
}: {
  value: ScopeContextValue;
  filter: boolean;
  children: ReactNode;
}) {
  const outer = useQueryClient();
  const outerStore = useStoreContext();
  const [queryClient] = useState(() =>
    scopedQueryClient(outer, value.param, value.scope)
  );
  const [store] = useState(
    // Kept, as the query client is: `useStore` subscribes again whenever the store changes.
    () => scopedStore(outerStore, `${value.param}=${value.scope}/`)
  );
  const dataProvider = useContext(DataProviderContext);
  const authProvider = useContext(AuthContext);
  const routerProvider = useRouterProvider();
  const scopedRouter: RouterProvider = {
    ...routerProvider,
    Link: ScopedLink,
    Navigate: ScopedNavigate,
    useNavigate: useScopedNavigate,
    useLocation: useScopedLocation,
  };
  return (
    <QueryClientProvider client={queryClient}>
      <DataProviderContext.Provider
        value={
          dataProvider &&
          withScope(dataProvider, {
            param: value.param,
            scope: value.scope,
            filter,
          })
        }
      >
        <AuthContext.Provider
          value={withScopedAccess(authProvider, value.scope)}
        >
          <StoreContext.Provider value={store}>
            <OuterRouterContext.Provider value={routerProvider}>
              <ScopeContext.Provider value={value}>
                <RouterProviderContext.Provider value={scopedRouter}>
                  {children}
                </RouterProviderContext.Provider>
              </ScopeContext.Provider>
            </OuterRouterContext.Provider>
          </StoreContext.Provider>
        </AuthContext.Provider>
      </DataProviderContext.Provider>
    </QueryClientProvider>
  );
}

/**
 * A current scope (tenant) for the pages below it. The selected scope's id is the `param` search parameter of the URL;
 * without a valid one, the first scope is selected (or `empty` shown when there is none). Below it:
 *
 * - every data provider call carries the scope (`withScope`: in `meta`, and with `filter` in list filters);
 * - the auth provider's `canAccess` gets it as `params.scope`, so ra-core's `useCanAccess` and `<CanAccess>` check it;
 * - react-admin's own links and redirects keep the parameter in the URL, and its location leaves it out (so a list's
 *   `filterDefaultValues` and stored params still apply);
 * - queries are cached per scope, and the pages remount when it changes, so switching loads the new scope's data;
 * - the store (a list's filters, sort, columns) keeps each scope's items apart.
 *
 * `useScope()` gives the scope, the choices and `setScope`, for a switcher.
 */
export function ScopeBase({
  param,
  scopes,
  filter = false,
  empty = null,
  children,
}: ScopeBaseProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { Navigate } = useRouterProvider();
  const requested = searchParamOf(location.search, param);
  const scope = scopes.find(({ id }) => id === requested)?.id;
  const first = scopes[0]?.id;
  const setScope = (id: string) =>
    navigate({
      pathname: location.pathname,
      search: withSearchParam(location.search, param, id),
    });

  return scope !== undefined ? (
    <ScopedContexts
      key={scope}
      value={{ param, scope, scopes, setScope }}
      filter={filter}
    >
      {children}
    </ScopedContexts>
  ) : first === undefined ? (
    empty
  ) : (
    <Navigate
      to={{
        pathname: location.pathname,
        search: withSearchParam(location.search, param, first),
      }}
      replace
    />
  );
}
