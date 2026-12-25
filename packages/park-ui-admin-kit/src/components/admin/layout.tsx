// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { css } from 'park-ui-admin-kit/css';
import { type CoreLayoutProps, useLocation } from 'ra-core';
import {
  type ReactNode,
  Suspense,
  useCallback,
  useLayoutEffect,
  useRef,
} from 'react';
import { PageStaysContext } from '../../core/dialog-form/page-stays';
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

/**
 * The page. It scrolls in here and not with the window, so what browsers and ra-core do for the window is done for it
 * here: a new page begins at its top, and Back leads to where one was. A link can say otherwise with ra-core's
 * `_scrollToTop` in its state.
 */
function Page({ children }: { children: ReactNode }) {
  const { key, pathname, state } = useLocation();
  const scroller = useRef<HTMLDivElement>(null);
  // Where each entry of the browser's history was left.
  const places = useRef(new Map<string, number>());
  const shownPath = useRef(pathname);
  const stays = useRef(false);
  const pageStays = useCallback(() => {
    stays.current = true;
  }, []);

  const remember = useCallback(() => {
    if (key !== undefined && scroller.current !== null) {
      places.current.set(key, scroller.current.scrollTop);
    }
  }, [key]);

  useLayoutEffect(() => {
    const toTop =
      !stays.current &&
      (state?._scrollToTop ?? shownPath.current !== pathname) === true;
    shownPath.current = pathname;
    stays.current = false;
    const left = key === undefined ? undefined : places.current.get(key);
    const place = left ?? (toTop ? 0 : undefined);
    if (place !== undefined && scroller.current !== null) {
      scroller.current.scrollTop = place;
    }
    remember();
  }, [key, pathname, remember, state]);

  return (
    <PageStaysContext.Provider value={pageStays}>
      <div className={content} ref={scroller} onScroll={remember}>
        {children}
      </div>
    </PageStaysContext.Provider>
  );
}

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
            <Page>{props.children}</Page>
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
