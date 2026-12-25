import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { css } from 'park-ui-admin-kit/css';
import fakeRestProvider from 'ra-data-fakerest';
import {
  type I18nProvider,
  LinkBase,
  memoryStore,
  Resource,
  TestMemoryRouter,
  useNotify,
} from 'ra-core';
import {
  beforeEach,
  describe,
  expect,
  it,
  onTestFinished,
  vi,
} from 'vitest';
import {
  Admin,
  DataTable,
  EditButton,
  EditDialog,
  List,
  Show,
  SimpleForm,
  TabbedShowLayout,
  TextInput,
  toaster,
} from '../../index';

/** A language that has nothing in common with English: what does not come out of it was never translated. */
const createForeignProvider = (): I18nProvider => {
  let locale = 'xx';
  return {
    translate: (key: string) => `«${locale}:${key}»`,
    getLocale: () => locale,
    getLocales: () => [
      { locale: 'xx', name: 'Xish' },
      { locale: 'yy', name: 'Yish' },
    ],
    changeLocale: (next: string) => {
      locale = next;
      return Promise.resolve();
    },
  };
};

const posts = Array.from({ length: 30 }, (_, id) => ({ id, title: `Post ${id}` }));

const authProvider = {
  login: () => Promise.resolve(),
  logout: () => Promise.resolve(),
  checkAuth: () => Promise.resolve(),
  checkError: () => Promise.resolve(),
};

function SayButton() {
  const notify = useNotify();
  return (
    <button type="button" onClick={() => notify('a notice')}>
      say
    </button>
  );
}

const renderList = async () => {
  render(
    <TestMemoryRouter initialEntries={['/posts']}>
      <Admin
        authProvider={authProvider}
        dashboard={() => null}
        dataProvider={fakeRestProvider({ posts })}
        i18nProvider={createForeignProvider()}
        title="Posts admin"
      >
        <Resource
          name="posts"
          list={
            <List perPage={10}>
              <DataTable>
                <DataTable.Col source="title" />
              </DataTable>
              <SayButton />
            </List>
          }
        />
      </Admin>
    </TestMemoryRouter>
  );
  await screen.findByText('Post 0');
};

const banner = () => within(screen.getByRole('banner'));

describe('<Layout />', () => {
  beforeEach(() => {
    localStorage.clear(); // it remembers the language
    toaster.remove();
  });

  it.each(['button', 'link', 'checkbox', 'combobox', 'navigation'])(
    'names every %s in the language of the page',
    async (role) => {
      await renderList();
      const translated = screen.getAllByRole(role, { name: /«xx:/ });
      const others = screen
        .getAllByRole(role)
        .filter((element) => !translated.includes(element));
      // The app's own title is the app's to name.
      expect(others.map(({ textContent }) => textContent)).toEqual(
        role === 'link' ? ['Posts admin'] : role === 'button' ? ['say'] : []
      );
    }
  );

  it('names the choices of its menus, and says which one is on', async () => {
    await renderList();
    const theme = banner().getByRole('button', { name: /layout\.theme»/ });
    fireEvent.click(theme);
    const choices = await screen.findAllByRole('menuitemradio');
    expect(choices.map(({ textContent }) => textContent)).toEqual([
      '«xx:ra_park_ui.layout.theme_light»',
      '«xx:ra_park_ui.layout.theme_dark»',
      '«xx:ra_park_ui.layout.theme_system»',
    ]);
  });

  it('names the notices, and the button that closes one', async () => {
    await renderList();
    fireEvent.click(screen.getByRole('button', { name: 'say' }));
    expect(await screen.findByText('«xx:a notice»')).toBeDefined();
    expect(
      screen.getByRole('region', {
        name: '«xx:ra_park_ui.layout.notifications»',
        hidden: true,
      })
    ).toBeDefined();
    expect(
      screen.getByRole('button', { name: '«xx:ra.action.close»', hidden: true })
    ).toBeDefined();
  });

  it('gives the focus back to the language button, which the new language makes anew', async () => {
    await renderList();
    fireEvent.click(banner().getByRole('button', { name: /layout\.language/ }));
    const other = await screen.findByRole('menuitemradio', { name: 'Yish' });
    expect(other.getAttribute('lang')).toBe('yy');
    fireEvent.click(other);
    const button = await screen.findByRole('button', {
      name: '«yy:ra_park_ui.layout.language»',
    });
    await waitFor(() => expect(document.activeElement).toBe(button));
  });

  it('has all its buttons on a phone, and a menu that closes when a page is chosen', async () => {
    const width = vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(390);
    onTestFinished(() => width.mockRestore());
    await renderList();
    const hidden = (['sm', 'md', 'lg'] as const).map((width) =>
      css({ hideBelow: width })
    );
    const buttons = banner().getAllByRole('button');
    expect(buttons.map((button) => button.getAttribute('aria-label'))).toEqual([
      '«xx:ra.action.open_menu»',
      '«xx:ra_park_ui.layout.language»',
      '«xx:ra_park_ui.layout.theme»',
      '«xx:ra.action.refresh»',
      '«xx:ra.auth.user_menu»',
    ]);
    expect(
      buttons.filter((button) =>
        hidden.some((className) => button.classList.contains(className))
      )
    ).toEqual([]);

    fireEvent.click(buttons[0]!);
    const menu = await screen.findByRole('dialog', {
      name: '«xx:ra_park_ui.layout.menu»',
    });
    expect(
      within(menu).getByRole('button', { name: '«xx:ra.action.close_menu»' })
    ).toBeTruthy();
    const here = within(menu).getByRole('link', { current: 'page' });
    expect(here.getAttribute('href')).toContain('/posts');
    fireEvent.click(here);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });
});

describe('the page inside the layout', () => {
  // `posts` have pages of their own, `notes` a dialog on top of their list.
  const renderPages = async (path: string) => {
    const go: { by: (steps: number) => void } = { by: () => undefined };
    render(
      <TestMemoryRouter
        initialEntries={[path]}
        navigateCallback={(navigate) => {
          go.by = (steps) => void navigate(steps);
        }}
      >
        <Admin
          dataProvider={fakeRestProvider({ posts, notes: posts })}
          store={memoryStore()}
        >
          <Resource
            name="posts"
            list={
              <List perPage={10}>
                <DataTable rowClick="show">
                  <DataTable.Col source="title" />
                </DataTable>
                <LinkBase to="/posts/3/show">Read post 3</LinkBase>
              </List>
            }
            show={
              <Show>
                <TabbedShowLayout>
                  <TabbedShowLayout.Tab label="Text">the text</TabbedShowLayout.Tab>
                  <TabbedShowLayout.Tab label="Links" path="links">
                    the links
                  </TabbedShowLayout.Tab>
                </TabbedShowLayout>
              </Show>
            }
          />
          <Resource
            name="notes"
            list={
              <List perPage={10}>
                <DataTable rowClick="edit">
                  <DataTable.Col source="title" />
                  <DataTable.Col label="Actions">
                    <EditButton label="Change" />
                  </DataTable.Col>
                </DataTable>
                <EditDialog>
                  <SimpleForm>
                    <TextInput source="title" />
                  </SimpleForm>
                </EditDialog>
              </List>
            }
          />
        </Admin>
      </TestMemoryRouter>
    );
    await screen.findAllByText('Post 1');
    return go;
  };

  const page = () => document.querySelector('main > div:last-child')!;
  const scrollTo = (place: number) => {
    page().scrollTop = place;
    fireEvent.scroll(page());
  };

  it.each([
    ['a row', () => screen.getByText('Post 3')],
    ['a link', () => screen.getByText('Read post 3')],
  ])(
    'begins at its top when %s leads to it, and Back leads to where one was',
    async (_, link) => {
      const go = await renderPages('/posts');
      scrollTo(500);
      fireEvent.click(link());
      await screen.findByText('the text');
      expect(page().scrollTop).toBe(0);
      scrollTo(120);
      go.by(-1);
      await screen.findByText('Post 1');
      expect(page().scrollTop).toBe(500);
      go.by(1);
      await screen.findByText('the text');
      expect(page().scrollTop).toBe(120);
    }
  );

  it('begins at the top of the next page of a list', async () => {
    await renderPages('/posts');
    scrollTo(500);
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    await screen.findByText('Post 11');
    expect(page().scrollTop).toBe(0);
  });

  it('stays where it is when its rows are sorted', async () => {
    await renderPages('/posts');
    scrollTo(500);
    fireEvent.click(screen.getByRole('button', { name: /Title/ }));
    await waitFor(() => expect(screen.queryByText('Post 2')).toBeNull());
    expect(page().scrollTop).toBe(500);
  });

  it('stays where it is when another tab is chosen', async () => {
    await renderPages('/posts/1/show');
    scrollTo(120);
    fireEvent.click(screen.getByRole('tab', { name: 'Links' }));
    await screen.findByText('the links');
    expect(page().scrollTop).toBe(120);
  });

  it.each([
    ['a row', () => screen.getByText('Post 1')],
    ['a button', () => screen.getAllByRole('link', { name: 'Change' })[1]!],
  ])(
    'stays where it is under a dialog that %s opens, and after it is closed',
    async (_, link) => {
      await renderPages('/notes');
      scrollTo(500);
      fireEvent.click(link());
      const dialog = await screen.findByRole('dialog');
      expect(page().scrollTop).toBe(500);
      fireEvent.click(within(dialog).getByRole('button', { name: 'Close' }));
      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
      expect(page().scrollTop).toBe(500);
      // From there, another page begins at its top again.
      fireEvent.click(screen.getByRole('link', { name: 'Posts' }));
      await screen.findByText('Read post 3');
      expect(page().scrollTop).toBe(0);
    }
  );
});
