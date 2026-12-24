// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { css } from 'park-ui-admin-kit/css';
import type { CoreLayoutProps } from 'ra-core';
import { Suspense } from 'react';
import { ErrorBoundary } from '../../lib/ErrorBoundary';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '../ui/sidebar';
import { AppSidebar } from './app-sidebar';
import { Error } from './error';
import { LocalesMenuButton } from './locales-menu-button';
import { Loading } from './loading';
import { Notification } from './notification';
import { RefreshButton } from './refresh-button';
import { ThemeModeToggle } from './theme-mode-toggle';
import { UserMenu } from './user-menu';

const main = css({ h: '100svh', maxW: 'full', minW: '0' });
const header = css({
  alignItems: 'center',
  display: 'flex',
  flexShrink: '0',
  gap: { base: '0', md: '2' },
  h: '12',
  px: { base: '2', md: '4' },
});
// It may shrink: a long name is cut short, and never pushes the buttons off a phone's screen.
const breadcrumbSlot = css({
  alignItems: 'center',
  display: 'flex',
  flex: '1',
  minW: '0',
});
const content = css({
  display: 'flex',
  flex: '1',
  flexDirection: 'column',
  overflow: 'auto',
  px: '4',
  pb: '4',
});

export function Layout(props: CoreLayoutProps) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className={main}>
        <header className={header}>
          <SidebarTrigger />
          <div className={breadcrumbSlot} id="breadcrumb" />
          <LocalesMenuButton />
          <ThemeModeToggle />
          <RefreshButton />
          <UserMenu />
        </header>
        <ErrorBoundary FallbackComponent={Error}>
          <Suspense fallback={<Loading />}>
            <div className={content}>{props.children}</div>
          </Suspense>
        </ErrorBoundary>
      </SidebarInset>
      <Notification />
    </SidebarProvider>
  );
}

const plainContent = css({ display: 'flex', flexDirection: 'column' });

/**
 * Just the page, for react-admin embedded in an app that already draws its own sidebar and header (`<Admin
 * basename="…" layout={PlainLayout}>`). Not in sak, which only runs react-admin as the whole app.
 */
export function PlainLayout(props: CoreLayoutProps) {
  return (
    <>
      <ErrorBoundary FallbackComponent={Error}>
        <Suspense fallback={<Loading />}>
          <div className={plainContent}>{props.children}</div>
        </Suspense>
      </ErrorBoundary>
      <Notification />
    </>
  );
}
