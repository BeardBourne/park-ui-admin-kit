import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import fakeRestProvider from 'ra-data-fakerest';
import {
  CoreAdminContext,
  memoryStore,
  Resource,
  testDataProvider,
  TestMemoryRouter,
  useLocation,
} from 'ra-core';
import { describe, expect, it, vi } from 'vitest';
import { i18nProvider } from '../../lib/i18nProvider';
import { Admin } from './admin';
import { RecordField } from './record-field';
import { ReferenceManyCount } from './reference-many-count';
import { Show } from './show';
import {
  TabbedShowLayout,
  type TabbedShowLayoutProps,
} from './tabbed-show-layout';

function Pathname() {
  return <output aria-label="pathname">{useLocation().pathname}</output>;
}

function PostShow(props: Omit<TabbedShowLayoutProps, 'children'>) {
  return (
    <Show>
      <Pathname />
      <TabbedShowLayout {...props}>
        <TabbedShowLayout.Tab label="Summary">
          <RecordField source="title" />
          <p>summary body</p>
        </TabbedShowLayout.Tab>
        <TabbedShowLayout.Tab
          label="resources.posts.tabs.comments"
          path="comments"
          count={<ReferenceManyCount reference="comments" target="post_id" />}
          tabsEnd={<button type="button">Add comment</button>}
        >
          <p>comments body</p>
        </TabbedShowLayout.Tab>
        <TabbedShowLayout.Tab label="History">
          <p>history body</p>
        </TabbedShowLayout.Tab>
      </TabbedShowLayout>
    </Show>
  );
}

const renderAt = (
  path: string,
  props: Omit<TabbedShowLayoutProps, 'children'> = {}
) =>
  render(
    <TestMemoryRouter initialEntries={[path]}>
      <Admin
        dataProvider={fakeRestProvider({
          posts: [{ id: 1, title: 'Hello' }],
          comments: [
            { id: 1, post_id: 1 },
            { id: 2, post_id: 1 },
          ],
        })}
        i18nProvider={i18nProvider}
        store={memoryStore()}
      >
        <Resource name="posts" show={() => <PostShow {...props} />} />
        <Resource name="comments" />
      </Admin>
    </TestMemoryRouter>
  );

const pathname = () => screen.getByRole('status', { name: 'pathname' });

describe('<TabbedShowLayout />', () => {
  it('brings the selected tab into view when the row is wider than the screen', async () => {
    const scrolled = vi.spyOn(Element.prototype, 'scrollTo');
    const place = (name: 'offsetLeft' | 'offsetWidth', value: number) =>
      vi.spyOn(HTMLElement.prototype, name, 'get').mockReturnValue(value);
    const places = [place('offsetLeft', 500), place('offsetWidth', 100)];
    const width = vi
      .spyOn(Element.prototype, 'clientWidth', 'get')
      .mockReturnValue(300);
    renderAt('/posts/1/show/comments');
    await screen.findByText('comments body');
    expect(scrolled).toHaveBeenCalledWith({ left: 400 });
    [scrolled, width, ...places].forEach((spy) => spy.mockRestore());
  });

  it('opens on the first tab, labels tabs with their count, and puts the selected tab in the URL', async () => {
    renderAt('/posts/1/show');
    expect(await screen.findByText('summary body')).toBeDefined();
    expect(
      screen.getByRole('tab', { name: 'Summary' }).getAttribute('aria-selected')
    ).toBe('true');
    const comments = await screen.findByRole('tab', {
      name: 'resources.posts.tabs.comments (2)',
    });
    expect(screen.queryByText('comments body')).toBeNull();

    fireEvent.click(comments);
    expect(await screen.findByText('comments body')).toBeDefined();
    expect(pathname().textContent).toBe('/posts/1/show/comments');
    // The Summary tab is unmounted, so its fields don't stay in the page.
    // Ark unmounts it once its exit animation has run.
    await waitFor(() => expect(screen.queryByText('summary body')).toBeNull());

    // A tab without a path takes its index.
    fireEvent.click(screen.getByRole('tab', { name: 'History' }));
    expect(await screen.findByText('history body')).toBeDefined();
    expect(pathname().textContent).toBe('/posts/1/show/2');

    fireEvent.click(screen.getByRole('tab', { name: 'Summary' }));
    await waitFor(() => expect(pathname().textContent).toBe('/posts/1/show'));
  });

  it('opens on the tab in the URL', async () => {
    renderAt('/posts/1/show/comments');
    expect(await screen.findByText('comments body')).toBeDefined();
    expect(
      screen
        .getByRole('tab', { name: /resources.posts.tabs.comments/ })
        .getAttribute('aria-selected')
    ).toBe('true');
  });

  it('opens on the first tab for an unknown tab in the URL', async () => {
    renderAt('/posts/1/show/nope');
    expect(await screen.findByText('summary body')).toBeDefined();
  });

  it('keeps the URL as it is without syncWithLocation', async () => {
    renderAt('/posts/1/show', { syncWithLocation: false });
    fireEvent.click(await screen.findByRole('tab', { name: 'History' }));
    expect(await screen.findByText('history body')).toBeDefined();
    expect(pathname().textContent).toBe('/posts/1/show');
  });

  it("shows the layout's tabsEnd always, a tab's only while it is selected", async () => {
    renderAt('/posts/1/show', {
      tabsEnd: <button type="button">Export</button>,
    });
    expect(await screen.findByRole('button', { name: 'Export' })).toBeDefined();
    expect(screen.queryByRole('button', { name: 'Add comment' })).toBeNull();

    fireEvent.click(
      screen.getByRole('tab', { name: /resources.posts.tabs.comments/ })
    );
    expect(
      await screen.findByRole('button', { name: 'Add comment' })
    ).toBeDefined();
    expect(screen.getByRole('button', { name: 'Export' })).toBeDefined();
  });

  it('follows value and reports the selected path when the app keeps the tab', async () => {
    const selected: Array<string> = [];
    renderAt('/posts/1/show', {
      value: 'comments',
      onValueChange: (path) => selected.push(path),
    });
    expect(await screen.findByText('comments body')).toBeDefined();
    fireEvent.click(screen.getByRole('tab', { name: 'Summary' }));
    await waitFor(() => expect(selected).toEqual(['']));
    expect(pathname().textContent).toBe('/posts/1/show');
    expect(screen.getByText('comments body')).toBeDefined();
  });
});

// Adapted from react-admin's ra-ui-materialui 5.15.7 `TabbedShowLayout.spec.tsx` (MIT).
const renderLayout = (
  props: Omit<TabbedShowLayoutProps, 'children'>,
  secondPath?: string
) => {
  const locations: Array<string> = [];
  render(
    <TestMemoryRouter
      initialEntries={['/']}
      locationCallback={(location) => locations.push(location.pathname)}
    >
      <CoreAdminContext dataProvider={testDataProvider()}>
        <TabbedShowLayout record={{ id: 123 }} {...props}>
          {null}
          <TabbedShowLayout.Tab label="Tab1">
            <p>Field On Tab1</p>
          </TabbedShowLayout.Tab>
          <TabbedShowLayout.Tab label="Tab2" path={secondPath}>
            <p>Field On Tab2</p>
          </TabbedShowLayout.Tab>
        </TabbedShowLayout>
      </CoreAdminContext>
    </TestMemoryRouter>
  );
  return { location: () => locations.at(-1) };
};

describe('<TabbedShowLayout /> (react-admin spec)', () => {
  it('should display the first valid Tab component and its content', () => {
    renderLayout({});
    expect(screen.getByRole('tab', { name: 'Tab1' })).toBeDefined();
    expect(screen.getByText('Field On Tab1')).toBeDefined();
  });

  it('should render nothing without a record', () => {
    render(
      <TestMemoryRouter>
        <CoreAdminContext dataProvider={testDataProvider()}>
          <TabbedShowLayout>
            <TabbedShowLayout.Tab label="Tab1">
              <p>Field On Tab1</p>
            </TabbedShowLayout.Tab>
          </TabbedShowLayout>
        </CoreAdminContext>
      </TestMemoryRouter>
    );
    expect(screen.queryByRole('tab')).toBeNull();
  });

  it.each([
    [undefined, '/1'],
    ['second', '/second'],
  ])(
    'should sync tabs with location by default (path %s)',
    async (secondPath, expected) => {
      const { location } = renderLayout({}, secondPath);
      fireEvent.click(screen.getByRole('tab', { name: 'Tab2' }));
      expect(await screen.findByText('Field On Tab2')).toBeDefined();
      expect(location()).toBe(expected);
      await waitFor(() =>
        expect(screen.queryByText('Field On Tab1')).toBeNull()
      );
      fireEvent.click(screen.getByRole('tab', { name: 'Tab1' }));
      expect(await screen.findByText('Field On Tab1')).toBeDefined();
      expect(location()).toBe('/');
    }
  );

  it('should not sync tabs with location if syncWithLocation is false', async () => {
    const { location } = renderLayout({ syncWithLocation: false });
    fireEvent.click(screen.getByRole('tab', { name: 'Tab2' }));
    expect(await screen.findByText('Field On Tab2')).toBeDefined();
    expect(location()).toBe('/');
  });
});
