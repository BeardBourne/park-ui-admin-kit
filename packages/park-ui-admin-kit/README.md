# park-ui-admin-kit

[![CI](https://github.com/BeardBourne/park-ui-admin-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/BeardBourne/park-ui-admin-kit/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/park-ui-admin-kit.svg)](https://www.npmjs.com/package/park-ui-admin-kit)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

A react-admin admin kit built on [ra-core](https://github.com/marmelab/react-admin), [Ark UI](https://ark-ui.com),
[Panda CSS](https://panda-css.com) and [Park UI](https://park-ui.com) 1.x recipes: CRUD pages, a data table, forms,
dialogs, record history and actions, scoping, access control, Cognito sign-in, CSV/XLSX export and i18n. It is a port
of Marmelab's [Shadcn Admin Kit](https://github.com/marmelab/shadcn-admin-kit) (MIT): component names, props and file
names follow the original. See `PORTING.md` for what is done and what is left.

**Not affiliated with Park UI or Marmelab.**

![park-ui-admin-kit: the posts list](https://raw.githubusercontent.com/BeardBourne/park-ui-admin-kit/main/packages/park-ui-admin-kit/docs/screenshot.jpg)

## Install

```sh
pnpm add park-ui-admin-kit
```

`react`, `react-dom`, `ra-core`, `@tanstack/react-query` and `react-hook-form` are peers, plus `@pandacss/dev`,
`@pandacss/preset-base` and `@pandacss/preset-panda` for the Panda setup. The kit ships the stock Park UI 1.x theme,
so it looks right with no other setup; see [Consumer Panda setup](#consumer-panda-setup) for the config and for using
your own recipes.

## Quick start

```tsx
import { Admin, DataTable, List } from 'park-ui-admin-kit';
import { Resource } from 'ra-core';

<Admin dataProvider={dataProvider}>
  <Resource name="posts" list={PostList} />
</Admin>;
```

`Admin` accepts every `CoreAdminProps`, including `routerProvider`. The package never imports react-router.

## Features

- List, Show, Create and Edit pages, with aside layouts, guessers and breadcrumbs
- `DataTable` with sorting, filters, column selection, bulk actions, export and pagination
- Forms and inputs (arrays, autocomplete, dates, files, references, rich values) with validation
- Record dialogs (`CreateDialog`, `EditDialog`, `ShowDialog`) with unsaved-changes guards
- Record history with revisions, compare and restore
- Record actions, scope (tenant) switcher, access control, confirm-on-save, undo-on-leave
- Safe CSV export and XLSX export
- Cognito sign-in (temporary password, TOTP with QR setup)
- Dark mode, i18n, responsive, keyboard-accessible (Ark UI)
- The stock Park UI 1.x theme included; bring your own recipes or design system
- A headless core usable without the kit's UI

Related: [`ra-data-trpc`](https://github.com/BeardBourne/ra-data-trpc), a tRPC dataProvider for react-admin.

## Demo

The repo's demo is a fake-data admin exercising every component. From the repo root:

```sh
pnpm install
pnpm demo
```

It serves at http://localhost:3050; the screenshot above is that demo.

## Aside

`List`, `Create`, `Edit` and `Show` take an `aside`, as in react-admin: it renders beside the main content on wide
screens (from the `md` breakpoint; like react-admin, the aside sets its own width) and below it, full width, on narrow
ones. It renders inside the view's controller, so it reads the same record (`useRecordContext()`) or list
(`useListContext()`).

```tsx
const PostAside = () => <RecordField source="views" field={NumberField} />;

<Edit aside={<PostAside />}>
  <SimpleForm>…</SimpleForm>
</Edit>;
```

`demo/main.tsx` puts one on the posts' edit and show pages.

## Dialog forms

`CreateDialog`, `EditDialog` and `ShowDialog` show a record in a Park UI dialog, titled like ra-core's pages, with the
logic from the kit’s core. Render them in a list and they open on the
resource's `create`, `:id` and `:id/show` URLs, so `CreateButton`, `EditButton`, `ShowButton` and row clicks open them
(give the `<Resource>` `hasCreate` / `hasEdit` / `hasShow` when it has no such pages). Pass `open` and `onClose` to
open one from a button instead; `SimpleForm`'s Cancel closes the dialog.

Closing (the close button, Esc, the backdrop, Cancel or a successful save) returns to the list. When the dialog was
opened from the list by `CreateButton`, `EditButton`, `ShowButton` or a `DataTable` row click, it steps back in the
history, so closing and the browser's Back do the same thing and no second list entry is left behind; the list keeps
its filters and page. Otherwise (a deep link, a plain link from elsewhere) the list replaces the dialog's history
entry. `EditButton` in a show dialog opened from the list keeps that trail: closing the edit dialog steps back two
entries, to the list, while Back returns to the show dialog. Unsaved changes in a form with `warnWhenUnsavedChanges`
are confirmed on every one of these paths. Custom links get the same behaviour by spreading
`useRecordDialogLinkState()` into their location state.

```tsx
import { useDialogToggle } from 'park-ui-admin-kit';

const PostList = () => (
  <List>
    <DataTable rowClick="show">…</DataTable>
    <CreateDialog>
      <SimpleForm>…</SimpleForm>
    </CreateDialog>
    <EditDialog>
      <SimpleForm warnWhenUnsavedChanges>…</SimpleForm>
    </EditDialog>
    <ShowDialog>
      <RecordField source="title" />
    </ShowDialog>
  </List>
);

<Resource name="posts" list={PostList} hasCreate hasEdit hasShow />;

// Controlled
const { open, dialogProps } = useDialogToggle();
<Button onClick={open}>Quick add</Button>
<CreateDialog {...dialogProps}>…</CreateDialog>
```

`demo/dialog-forms.tsx` (the Tasks resource) shows both modes.

## Deleting

`DeleteButton` is undoable by default. With another `mutationMode` (`pessimistic`, `optimistic`) it asks first in a
`Confirm`, as react-admin's does; `confirmTitle` and `confirmContent` replace `ra.message.delete_title` and
`ra.message.delete_content`.

```tsx
<DeleteButton
  mutationMode="pessimistic"
  confirmContent="This cannot be undone."
/>
```

## Record history

Views for the record history of [record history](#record-history) (data convention and
`withRecordHistory` there):

- `RecordHistory`: the record's revisions as a timeline (date, author, message). Opening one shows what it changed,
  or how it differs from the current record, and offers `RestoreRevisionButton`. Use it beside the form of an
  `<Edit>` or `<Show>`.
- `RecordHistoryButton`: the same timeline in a drawer.
- `RecordChanges`: the changed fields between two versions, old → new, labelled like the resource's fields.
- `RestoreRevisionButton`: restores a revision after a `Confirm` that lists exactly what the restore changes
  (`planRestore`), and the fields it keeps as they are. Disabled when the restore would change nothing.

`RecordHistory`, `RecordHistoryButton` and `RestoreRevisionButton` take `useRestoreRevision`'s `missingFields`
(`'keep'` by default: fields added since the revision keep their values; `'clear'` empties them) and `omitFields`
(fields never restored, e.g. `['updatedAt']`).

```tsx
<Edit redirect={false}>
  <div
    className={css({
      display: 'grid',
      gap: '6',
      gridTemplateColumns: '2fr 1fr',
    })}
  >
    <SimpleForm>…</SimpleForm>
    <RecordHistory omitFields={['updatedAt']} />
  </div>
</Edit>
```

An `action` other than `create`, `update` and `delete`, such as an `import` that the server writes, is shown under the
name of its message, `ra_park_ui.history.action.import`.

`RecordHistory` is made of parts that also work alone, for versions that come from an API of your own, or whose changes
are better said in words than field by field:

- `RevisionTimeline`: the entries. `renderDetails` is what an open one shows, `renderSummary` what stands under a closed
  one; `canOpen` leaves an entry shut, for example one whose data was erased.
- `RevisionComparison`: the choice between "Previous" and "Current"; its children are the differences from what is
  chosen.
- `ValueChange`: one change with its old and new value, for a `<dl>` of your own.

```tsx
<RevisionTimeline
  aria-label="Price history"
  revisions={versions} // { id, date, action, message, … }, newest first
  renderSummary={(version, previous) => sentencesOf(previous, version)}
  renderDetails={(version, previous) => (
    <>
      <RevisionComparison>
        {(target) => (
          <Changes
            from={target === 'previous' ? previous : today}
            to={version}
          />
        )}
      </RevisionComparison>
      <RestoreButton version={version} />
    </>
  )}
/>
```

Messages are under `ra_park_ui.history.*` in `defaultMessages`. See `demo/history.tsx`.

## Basic parts

For a page of your own that none of the kit's components fits, `park-ui-admin-kit/ui` has the Park UI parts the kit is
made of: `Alert`, `Button`, `Card`, `Dialog`, `Drawer`, `Field`, `Menu`, `Select`, `Sidebar`, `Table`, `Tabs`,
`Tooltip` and the rest of `src/components/ui`. They take the same recipes, so such a page looks like the others.

```tsx
import { Button, Card } from 'park-ui-admin-kit/ui';

<Card.Root>
  <Card.Header>
    <Card.Title>Opening hours</Card.Title>
    <Card.Description>Shown on the public page.</Card.Description>
  </Card.Header>
  <Card.Body>…</Card.Body>
  <Card.Footer>
    <Button loading={isSaving} onClick={save}>
      Save
    </Button>
  </Card.Footer>
</Card.Root>;
```

`Button`'s `loading` covers the label with a spinner and ignores presses until the work is done. The button keeps its
width, its name and the keyboard's focus, which the browser's `disabled` would drop.

With `staticCss: 'used'` ("Consumer Panda setup"), Panda writes the CSS of the variants it reads in your sources
(`<Alert.Root status="success">`). List one that is known only at runtime (`status={status}`) in your own `staticCss`.

## Theming

Components render with Park UI 1.x recipes under their standard names (`button`, `dialog`, `menu`, `select`,
`table`, `toast`, …), so the kit looks like the rest of your app. Only the sidebar, which Park UI has no recipe for,
has its own `raSidebar` recipe.

The kit ships the stock Park UI 1.x theme (vendored from [chakra-ui/park-ui](https://github.com/chakra-ui/park-ui),
MIT; see `THIRD_PARTY_NOTICES.md`) and `withRaParkUi` includes it by default, so the stock look works with no other
setup. If you have your own Park UI 1.x recipes or a design system built on them, pass `theme: 'none'` and point the
kit's styled-system imports at your generated output, so class names and default variants come from your recipes.

Components may use only Park UI's own variants (`solid`, `outline`, `plain`, `colorPalette`, …), never a design
system's additions, so they work with either.

`DataTable` takes the `table` recipe's `variant` and `size`, to match the app's other tables.

The lists of `Select`, `Combobox` and `Menu` open above the dialog they stand in, also in a dialog opened from a dialog:
the stock theme puts them at the `popover` z-index, where Park UI's recipes have `dropdown`, which is below `modal`.
A `Tooltip` is above all of them, at `tooltip`, where Park UI's recipe has no z-index.
Recipes of your own replace that, so do the same in them; the kit's own inputs (`AutocompleteInput`,
`AutocompleteArrayInput`, `SelectInput`, `ScopeSwitcher`) are above dialogs with any recipes.

`AutocompleteInput`'s `noResultsText` replaces the listbox's 「no results」.

## Languages

The kit speaks English by default. Its texts are also there in Japanese, Simplified Chinese, Korean and Spanish, each
as an entry of its own, so an app carries only the languages it imports:

| Entry                            | Texts        | Language           |
| -------------------------------- | ------------ | ------------------ |
| `park-ui-admin-kit/languages/ja` | `jaMessages` | Japanese           |
| `park-ui-admin-kit/languages/zh` | `zhMessages` | Simplified Chinese |
| `park-ui-admin-kit/languages/ko` | `koMessages` | Korean             |
| `park-ui-admin-kit/languages/es` | `esMessages` | Spanish            |

Give `createI18nProvider` the languages of your app. It begins with the first; with more than one, the header shows a
menu to switch, and the browser remembers the choice. For an app in a single language, give it only that one.

```tsx
import { Admin, createI18nProvider, defaultMessages } from 'park-ui-admin-kit';
import { jaMessages } from 'park-ui-admin-kit/languages/ja';

const i18nProvider = createI18nProvider([
  { locale: 'en', name: 'English', messages: defaultMessages },
  { locale: 'ja', name: '日本語', messages: jaMessages },
]);

<Admin i18nProvider={i18nProvider} dataProvider={dataProvider}>
  …
</Admin>;
```

From a page of your own, `useLocaleState` of `ra-core` reads and switches the language.

**To change single words,** or to add the names of your resources and fields, put your own texts after the kit's:

```ts
{
  locale: 'es',
  name: 'Español',
  messages: {
    ...esMessages,
    'ra.action.create': 'Añadir',
    'resources.posts.name': 'Entrada |||| Entradas',
    'resources.posts.fields.title': 'Título',
  },
}
```

The keys are those of `defaultMessages`: react-admin's own (`ra.*`) and the kit's (`ra_park_ui.*`), the names of buttons
that only show an icon among them. `%{name}` stands for a value, and `||||` parts the form for one from the form for
many. For another language, translate `defaultMessages`. The texts are plain objects with flat keys, so an
`i18nProvider` of your own can use them too. `demo/languages.ts` has all five languages.

## Consumer Panda setup

Components import their styling through the package's own name (`park-ui-admin-kit/css`, `/jsx`, `/recipes`, …), and
bind recipes at runtime, where Panda's extractor can't see them. Your Panda config must scan this package's sources,
resolve that name, register the stock theme and the `raSidebar` recipe, and emit the recipes the kit uses through
`staticCss`. `withRaParkUi` from `park-ui-admin-kit/panda` does all of it:

```ts
import { defineConfig } from '@pandacss/dev';
import { withRaParkUi } from 'park-ui-admin-kit/panda';

export default defineConfig(
  withRaParkUi(
    { include: ['./src/**/*.{ts,tsx}'] },
    { staticCss: 'used' }
  )
);
```

It appends the kit's sources to `include` (and its tests and stories to `exclude`), `park-ui-admin-kit` to
`importMap` (after your own, by default your `outdir`), the stock Park UI theme and its plugin to `presets` and
`plugins`, the `raSidebar` recipe to `presets`, and merges its recipe rules into your `staticCss`: a recipe in both
keeps both rules. The stock theme goes first, so presets you add afterwards override it. Options:

- `theme`: `'stock'` (default) includes the vendored Park UI theme. `'none'` leaves the theme to your config: put
  your own Park UI recipes in `presets` and alias the styled-system (below).
- `staticCss`: `'all'` (default) emits every variant of every recipe the kit renders with, as `raParkUiPreset` does.
  `'used'` emits only the variants the kit uses itself (`raParkUiRecipeUsage`, kept exact by the kit's tests). A
  variant you choose through a kit prop (`DataTable`'s `variant`, `BadgeField`'s `variant`, `DeleteButton`'s
  `variant`, …) is then yours to list: `staticCss: { recipes: { badge: [{ variant: ['solid'] }] } }`.
- `packageDir`: where the kit is, relative to Panda's `cwd` (default `node_modules/park-ui-admin-kit`).

`raParkUiPanda(options)` returns the same parts (`include`, `exclude`, `importMap`, `presets`, `plugins`, `preset`,
`staticCss`) to wire by hand. Without the helper, register `raParkUiPreset` from `park-ui-admin-kit/preset` (the same entry
exports `stockParkUiPreset` and `stockParkUiPlugin` for the stock theme); note that a config's own `staticCss`
replaces the preset's instead of merging, so merge `raParkUiPreset.staticCss.recipes` back into it.

With your own recipes (`theme: 'none'`), also point the kit's styled-system imports at your generated output, in the
bundler and in TypeScript, so class names, default variants and variant types come from your recipes:

```ts
// vite.config.ts
import { raParkUiViteAlias } from 'park-ui-admin-kit/vite';

resolve: {
  alias: raParkUiViteAlias(fileURLToPath(new URL('./styled-system', import.meta.url))),
},
```

`raParkUiViteAlias(dir, { extension })` takes your `outExtension` (`'mjs'` by default, `'js'`). In `tsconfig.json`
`compilerOptions.paths`, one entry per styled-system import (a single `park-ui-admin-kit/*` would also catch the
kit's own entries such as `/cognito`):

```jsonc
"park-ui-admin-kit/css": ["./styled-system/css"],
"park-ui-admin-kit/jsx": ["./styled-system/jsx"],
"park-ui-admin-kit/patterns": ["./styled-system/patterns"],
"park-ui-admin-kit/recipes": ["./styled-system/recipes"],
"park-ui-admin-kit/tokens": ["./styled-system/tokens"],
```

Dark mode is the `dark` class on `<html>` (`ThemeProvider` / `ThemeModeToggle`).

## Cognito sign-in

`park-ui-admin-kit/cognito` holds `CognitoLoginPage`, a login page for
[`cognitoAuthProvider`](./docs/core.md#cognito-sign-in): the password, then a new password and its
confirmation when Cognito asks for one after a temporary password, and TOTP MFA: the code of the user's authenticator
app, or, when the user has none yet, a QR code and the key to add one, then its first code. It is off the root entry, so apps without Cognito
never load it.

```tsx
import * as auth from 'aws-amplify/auth';
import { cognitoAuthProvider } from 'park-ui-admin-kit/cognito';
import { CognitoLoginPage } from 'park-ui-admin-kit/cognito';

<Admin authProvider={cognitoAuthProvider(auth)} loginPage={CognitoLoginPage}>
```

Pass it as an element to set its props:

```tsx
<Admin
  authProvider={cognitoAuthProvider(auth)}
  loginPage={
    <CognitoLoginPage
      usernameType="username"
      totpAppName="Example Admin"
      renderUnsupportedStep={(signInStep) =>
        signInStep === 'CONFIRM_SIGN_IN_WITH_SMS_CODE' ? (
          <>SMS sign-in is not available here yet. Use the mobile app.</>
        ) : undefined
      }
    />
  }
>
```

- `usernameType`: what the user signs in with, `'email'` (default), `'username'` or `'phone'`. It sets the field's
  label, its `type` and `inputMode` (`email` / `text` / `tel`) and the wrong-credentials message; the field keeps
  `autocomplete="username"` in every case, which is what password managers save the login under. An email is checked
  before Cognito is asked.
- `totpAppName`: the name an authenticator app lists the account under when the user adds it (the QR code's
  issuer, next to the username). Default `window.location.hostname`.
- `renderUnsupportedStep(signInStep)`: the content of the error shown when Cognito asks for a step the page has no
  screen for yet (SMS or email code, MFA selection, …). Return `undefined` to keep the generic message for that step.
- `redirectTo`: where to go once signed in, as for `useLogin`.
- `header`: above the title on every step, e.g. the app's logo.
- `signInFooter`: under the password form, on that step only, e.g. how to get a forgotten password or a link to
  another way of signing in (such as a federated sign-in page the app draws itself).

Validation errors show at the fields only: ra-core's form-wide "form is not valid" notification is off on this page.
Its texts are under `ra_park_ui.cognito.*` in `defaultMessages` (`username.<type>` and
`failure.wrong_credentials.<type>` per `usernameType`).

## React Compiler

Apps that compile this source with React Compiler are supported. The two places that read react-hook-form's
`formState` during render (`SaveButton`, `useFormField`) opt out with `'use no memo'`; memoised, they never saw the
form turn dirty or invalid. Add the same directive to any new component that reads `formState` or `useFormState`.

## Many-to-many references

Links through a join resource are a field of the record: its linked ids (`musician_ids`), shown with
`ReferenceArrayField` and edited with `ReferenceArrayInput` (an `AutocompleteArrayInput` of chips by default), and
saved by the server in the record's own `update`, which syncs the join records (see `raSyncLinks` of
[`ra-data-trpc/server`](https://github.com/BeardBourne/ra-data-trpc#many-to-many-links-rasynclinks)). The links then change in
one call with the record, and an undoable save undoes them too.

```tsx
<RecordField label="Musicians">
  <ReferenceArrayField source="musician_ids" reference="musicians" />
</RecordField>

<Edit>
  <SimpleForm>
    <TextInput source="title" />
    <ReferenceArrayInput source="musician_ids" reference="musicians" />
  </SimpleForm>
</Edit>
```

## Record actions

`RecordActionButton` runs a non-CRUD action on the record (the record context, or `record`) with
[`useRecordAction`](./docs/core.md#record-actions): a confirmation when `confirmTitle` is given, then
the result in a dialog when `renderResult` is given (only its Close button closes it, and closing drops the result),
or a notification (`successMessage`, default `ra_park_ui.record_action.done`) when it isn't. It works as a toolbar
button and inside a `DataTable` row: clicks on it and in its dialogs don't reach the row's `rowClick`. `iconOnly`
shows just the `icon`, with the label as tooltip.

`SecretValue` shows a value the server answers only once (a temporary password, an API key) with a copy button and a
warning that it won't be shown again.

```tsx
<DataTable.Col>
  <RecordActionButton<Customer, { temporaryPassword: string }, MyDataProvider>
    label="Issue a temporary password"
    icon={<KeyRound />}
    iconOnly
    action={({ record, dataProvider }) =>
      dataProvider.issueTemporaryPassword(record.id)
    }
    confirmTitle="Issue a temporary password?"
    confirmContent={({ name }) =>
      `${name} can no longer sign in with the current password.`
    }
    renderResult={({ temporaryPassword }) => (
      <SecretValue value={temporaryPassword} />
    )}
  />
</DataTable.Col>
```

`RecordMenu` puts a record's actions in a 「⋯」 menu (`items`: `{ value, label, onSelect, disabled? }`; a string label
is translated), e.g. in a `DataTable` row, where clicks on it and on its items don't reach the row's `rowClick`.
`variant` is the `button` recipe's (`plain` suits a row), `label` the button's accessible name. `RecordHeader` uses it
for its `menuItems`.

From a trigger of your own, e.g. an item of a row menu, call `useRecordAction` outside the menu and render
`RecordActionDialogs` (the same `confirmTitle`, `confirmContent`, `renderResult` and `resultTitle`) beside it:

```tsx
const action = useRecordAction({ action: issue }); // in the row, or once for the list with start(record)
<RecordMenu items={[{ value: 'issue', label: 'Issue a temporary password', onSelect: () => action.start(record) }]} />
<RecordActionDialogs action={action} confirmTitle="Issue a temporary password?" renderResult={renderPassword} />
```

Messages are under `ra_park_ui.record_action.*` and `ra_park_ui.secret_value.*` in `defaultMessages`. See
`demo/record-actions.tsx` (the Members resource).

## Record pages

Three views for a record's page beyond `Show`'s title and fields, built on ra-core's contexts and router abstraction
(so they work with `ra-router-tanstack` too). `demo/show-views.tsx` (the Projects resource) uses all three.

```tsx
<ShowBase>
  <ResourceBreadcrumb portal />
  <RecordHeader
    actions={<EditButton />}
    menuItems={[{ value: 'archive', label: 'Archive', onSelect: archive }]}
    description={<RecordField source="summary" label={false} />}
  >
    <RecordField source="status" />
    <RecordField source="updated_at" field={DateField} />
  </RecordHeader>
  <TabbedShowLayout tabsEnd={<ExportButton />}>
    <TabbedShowLayout.Tab label="resources.projects.tabs.summary">
      …
    </TabbedShowLayout.Tab>
    <TabbedShowLayout.Tab
      label="resources.projects.tabs.members"
      path="members"
      count={<ReferenceManyCount reference="members" target="project_id" />}
      tabsEnd={<AddMemberButton />}
    >
      <ReferenceManyField reference="members" target="project_id">
        …
      </ReferenceManyField>
    </TabbedShowLayout.Tab>
  </TabbedShowLayout>
</ShowBase>
```

- `TabbedShowLayout`: one Park UI tab per `TabbedShowLayout.Tab` (also exported as `Tab`), as react-admin's. A tab's
  `label` is translated; `count` follows it in parentheses (「Members (2)」). The selected tab is in the URL, as a
  segment under the show page: its `path`, else its index, with the first tab at the show page's own URL
  (`/projects/1/show`, `/projects/1/show/members`). That needs a route ending in `/*`, as `<Resource show>`'s is;
  elsewhere, or with `syncWithLocation={false}`, the tab is kept in state. To keep it somewhere else (a search
  parameter, say), pass `value` and `onValueChange`, which speak in the same paths. `tabsEnd` puts actions at the end
  of the tab row: the layout's always, a tab's while it is selected. Only the selected tab is mounted. `variant` and
  `size` are the `tabs` recipe's.
- `RecordHeader`: the record's title (its `recordRepresentation`, or `title`), its children (e.g. `RecordField`s) as a
  row of labelled facts that wraps on narrow screens, a `description` under them, and the `actions`, then a 「⋯」 menu
  of `menuItems` (`{ value, label, onSelect }`; a string label is translated). Use it in `ShowBase`, or in
  `<Show title={false} actions={false}>`. Renders nothing until the record is loaded.
- `ResourceBreadcrumb`: the trail to the page from ra-core's contexts: 「Projects › Harbor survey」 (`page="show"`,
  the default with a record), 「Projects › Harbor survey › Edit」 (`edit`), 「Projects › Create」 (`create`),
  「Projects」 (`list`). Items link to the list and to the record's show page (its edit page when it has no show page)
  when the resource has them; the last is the current page. 「Dashboard」 leads when the admin has one. `prepend` and
  `append` add items (`{ label, to? }`; a string label is translated): appending a sub-page turns the record into a
  link. It renders in place; with `portal`, in the layout's header, as `Show`, `Edit`, `Create` and `List` do (give
  them `disableBreadcrumb` then).

## Scrolling

`Layout` keeps its header in place and scrolls the page below it, so the browser's window never scrolls. What browsers
and react-admin do for the window, it does for the page: a new page begins at its top, so does the next page of a list,
and Back and Forward lead to where one was. Under a tab or a record dialog with a path of its own the page stays where
it is. For a link of your own that changes the path and stays on the page, say so as react-admin's links do:

```tsx
<LinkBase to="/settings/billing" state={{ _scrollToTop: false }}>
  Billing
</LinkBase>
```

## Scope switcher

`ScopeSwitcher` selects the current scope of [`ScopeBase`](./docs/core.md#scope-tenant) (a tenant,
a workspace): a Park UI select of its scopes, for a list's `actions`, a page header or a layout below `ScopeBase`.
Selecting one changes the URL and the pages below `ScopeBase` load that scope's data. It renders nothing outside a
`ScopeBase` or with a single scope. `label` (default `ra_park_ui.scope.label`) names it for screen readers, and above it
with `showLabel`.

```tsx
<ScopeBase param="workspaceId" scopes={workspaces} filter>
  <List actions={<ScopeSwitcher showLabel label="Workspace" />}>…</List>
</ScopeBase>
```

`demo/scope.tsx` (the Workspace tasks resource) shows it.

## Access control

`CreateButton`, `EditButton`, `ShowButton` and `DeleteButton` render only when the auth provider's `canAccess` allows
their action (`create`, `edit`, `show`, `delete`) on the resource and record, as react-admin's do; without
`canAccess` they always render. Row clicks and pages follow ra-core's own checks. Build `canAccess` from a table of
rules with [`accessControl`](./docs/core.md#access-control), which also sees the scope of a
`ScopeBase`. `demo/scope.tsx` hides the Delete buttons outside the demo user's workspaces.

## Confirm before save

`SimpleForm`'s `confirmSave` asks in a `Confirm` before saving, with what will be saved: a submit (Save, or Enter in an
input) validates the form, then shows `title` and `content` with Cancel and `confirm` (default `ra.action.confirm`).
By default `content` lists what the save changes, field by field, as `RecordChanges` does: on edit only the form's
fields that differ from the record, on create every value. Pass a function of the form's values (as the server will
get them) and those changes, or a fixed text or element, to show something else. Cancel leaves the form as it
is; confirming saves as a plain submit would, server field errors included. It works in `Create`, `Edit` and the
dialog forms. The logic is [`useConfirmSave`](./docs/core.md#confirm-before-save).

```tsx
<EditDialog mutationMode="pessimistic">
  <SimpleForm
    confirmSave={{
      title: 'Update this member?',
      content: (values) => <MemberSummary {...Member.parse(values)} />,
      confirm: 'Update',
    }}
  >
    …
  </SimpleForm>
</EditDialog>
```

`demo/dialog-forms.tsx` asks before adding a task.

## Headless core

The hooks and unstyled base components behind these views ship in the same package and work without the kit's UI:
dialog forms, record history, record actions, scope, access control, confirm on save, undo on leave, safe CSV and
XLSX exports, and the Cognito authProvider. See [Headless core](./docs/core.md) for the full API.

## Peer dependencies

`ra-core` (`^5.15.0`), `react`, `react-dom`, `@tanstack/react-query` and `react-hook-form` are peers. They must resolve
to the very copies your `ra-core` uses: the components share React contexts, the query client and the form context
with it, and a second copy breaks them silently. The ranges follow the peer ranges of `ra-core` itself, except
`react` and `react-dom`, which need `^19.0.0`: the kit is built and tested on React 19 only.

`@pandacss/dev`, `@pandacss/preset-base` and `@pandacss/preset-panda` (`>=2`) are peers for the Panda setup.
`aws-amplify` (`>=6`) is an optional peer for `park-ui-admin-kit/cognito`, and `write-excel-file` (`>=4`) for
`park-ui-admin-kit/xlsx`.

## Development

`pnpm codegen`, `pnpm tsc`, `pnpm lint`, `pnpm test`. `pnpm demo` serves a small fake-data admin on the stock
Park UI theme at http://localhost:3050, and the Cognito sign-in over an in-memory user pool at
http://localhost:3050/cognito.html (users in `demo/cognito.tsx`; `?usernameType=username` or `phone` to switch the
field, `totp@example.com` and `setup@example.com` for TOTP with the code `123456`, and `sms@example.com` for an
app-defined unsupported-step message).

A component that renders a recipe or variant value missing from `raParkUiRecipeUsage` (`panda/recipe-usage.ts`) fails
the tests: `panda/recipe-usage.test.ts` checks what Panda extracts from the sources, and every rendering test checks the
class names in its DOM, which covers variants bound at runtime. Add the value to the list.
