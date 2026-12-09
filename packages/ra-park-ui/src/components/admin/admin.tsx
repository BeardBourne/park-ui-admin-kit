// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import {
  CoreAdminContext,
  type CoreAdminContextProps,
  type CoreAdminProps,
  CoreAdminUI,
  type CoreAdminUIProps,
  localStorageStore,
} from 'ra-core';
import { i18nProvider as defaultI18nProvider } from '../../lib/i18nProvider';
import { AccessDenied } from './access-denied';
import { AuthCallback } from './authentication';
import { Layout } from './layout';
import { LoginPage } from './login-page';
import { NotFound } from './not-found';
import { Ready } from './ready';
import { ThemeProvider } from './theme-provider';

const defaultStore = localStorageStore();

function AdminContext(props: CoreAdminContextProps) {
  return <CoreAdminContext {...props} />;
}

function AdminUI(props: CoreAdminUIProps) {
  return (
    <ThemeProvider>
      <CoreAdminUI
        layout={Layout}
        loginPage={LoginPage}
        ready={Ready}
        authCallbackPage={AuthCallback}
        {...props}
      />
    </ThemeProvider>
  );
}

export function Admin(props: CoreAdminProps) {
  const {
    accessDenied = AccessDenied,
    authCallbackPage = AuthCallback,
    authenticationError,
    authProvider,
    basename,
    catchAll = NotFound,
    children,
    dashboard,
    dataProvider,
    disableTelemetry,
    error,
    i18nProvider = defaultI18nProvider,
    layout = Layout,
    loading,
    loginPage = LoginPage,
    queryClient,
    ready = Ready,
    requireAuth,
    routerProvider,
    store = defaultStore,
    title = 'Admin',
  } = props;
  return (
    <AdminContext
      authProvider={authProvider}
      basename={basename}
      dataProvider={dataProvider}
      i18nProvider={i18nProvider}
      queryClient={queryClient}
      routerProvider={routerProvider}
      store={store}
    >
      <AdminUI
        accessDenied={accessDenied}
        authCallbackPage={authCallbackPage}
        authenticationError={authenticationError}
        catchAll={catchAll}
        dashboard={dashboard}
        disableTelemetry={disableTelemetry}
        error={error}
        layout={layout}
        loading={loading}
        loginPage={loginPage}
        ready={ready}
        requireAuth={requireAuth}
        title={title}
      >
        {children}
      </AdminUI>
    </AdminContext>
  );
}
