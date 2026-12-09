# Headless core

The headless core of [park-ui-admin-kit](../README.md): hooks, contexts and unstyled base components for
[react-admin](https://marmelab.com/react-admin/)'s headless core, `ra-core`.

> **Not affiliated with Marmelab.** park-ui-admin-kit is not made, endorsed or supported by Marmelab, the authors of
> react-admin. Every feature here is our own design and implementation.

The core holds logic only: hooks, contexts and unstyled base components that depend on `ra-core` and React,
never on a UI kit. The rest of [park-ui-admin-kit](../README.md) (Park UI / Ark UI) ships ready-made views, and the same
hooks work under any other kit.

## Features

| Feature         | Import                                  | Status |
| --------------- | --------------------------------------- | ------ |
| Dialog forms    | `park-ui-admin-kit`         | done   |
| Record history  | `park-ui-admin-kit`         | done   |
| Record actions  | `park-ui-admin-kit`         | done   |
| Scope (tenant)  | `park-ui-admin-kit`         | done   |
| Access control  | `park-ui-admin-kit`         | done   |
| Confirm on save | `park-ui-admin-kit`         | done   |
| Undo on leave   | `park-ui-admin-kit`         | done   |
| Safe CSV export | `park-ui-admin-kit`         | done   |
| XLSX export     | `park-ui-admin-kit/xlsx`    | done   |
| Cognito sign-in | `park-ui-admin-kit/cognito` | done   |

## Cognito sign-in

An authProvider for an Amazon Cognito user pool over [AWS Amplify](https://docs.amplify.aws/) v6, including the new
password a user sets on the first sign-in with a temporary one and TOTP MFA (the code of an authenticator app, and
adding the app when the user has none). The package never imports Amplify: pass the module in.
`aws-amplify` is an optional peer dependency.

```tsx
import { Amplify } from 'aws-amplify';
import * as auth from 'aws-amplify/auth';
import { cognitoAuthProvider } from 'park-ui-admin-kit/cognito';

Amplify.configure(config); // as usual, before the first call
const authProvider = cognitoAuthProvider(auth, {
  signOutOnStatus: [401], // checkError; default [401, 403]
  identityOf: ({ user, attributes }) => ({
    id: user.userId,
    fullName: attributes.email,
  }),
  permissionsOf: (idTokenClaims) => idTokenClaims['cognito:groups'], // default: the groups, as string[]
});
```

- `login({ username, password })` resolves once Cognito answers `DONE`. When Cognito wants another step it rejects
  with a `CognitoNextStepError` whose `nextStep` is one of:

  | `nextStep`                                   | Cognito's `signInStep`                                                                      |
  | -------------------------------------------- | ------------------------------------------------------------------------------------------- |
  | `{ step: 'newPassword', missingAttributes }` | `CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED`                                                |
  | `{ step: 'totpCode' }`                       | `CONFIRM_SIGN_IN_WITH_TOTP_CODE`                                                            |
  | `{ step: 'totpSetup', totpSetupDetails }`    | `CONTINUE_SIGN_IN_WITH_TOTP_SETUP` (`sharedSecret`, `getSetupUri(appName)` for the QR code) |
  | `{ step: 'unsupported', signInStep }`        | the rest: SMS or email code, MFA selection, custom challenge, … (not supported yet)         |

- `completeNewPassword({ newPassword, userAttributes? })`, also reachable as `login({ newPassword })` so that
  `useLogin`'s redirect applies to it.
- `confirmTotp({ totpCode })`, also reachable as `login({ totpCode })`: the authenticator code, on the `totpCode` and
  the `totpSetup` step alike.
- Every step's answer goes through the same next-step logic, so steps chain: a new password, then adding an
  authenticator app, then signed in.
- `checkAuth` (a session with tokens), `logout` (`globalSignOut` option), `checkError`, `getIdentity` (user
  attributes), `getPermissions` (ID token claims, parsed with Zod).

`useCognitoSignInFlow()` drives a login page: `state` is `{ step: 'signIn' }`, `{ step: 'newPassword',
missingAttributes }`, `{ step: 'totpCode' }` or `{ step: 'totpSetup', totpSetupDetails }`, `failure` a
`CognitoSignInFailure` (`wrongCredentials`, `temporaryPasswordExpired`, `invalidPassword`, `sessionExpired`,
`wrongCode`, `signInExpired`, `unsupportedStep`, …), with `signIn`, `submitNewPassword`, `submitTotpCode` and
`restart`. Every step goes through ra-core's `useLogin`. [park-ui-admin-kit](../README.md) renders it as `CognitoLoginPage`.

An `unsupportedStep` failure carries Cognito's `signInStep` (an `UnsupportedCognitoSignInStep`), so a page can word
each step itself. Supporting a step later (SMS or email code, MFA selection) adds a `CognitoNextStep` and a
`CognitoSignInState` variant and removes the step from `UnsupportedCognitoSignInStep`; the existing variants keep
their shape.

## Dialog forms

Create, edit and show a record in a modal dialog, with the list still in view. `CreateDialogBase`, `EditDialogBase`
and `ShowDialogBase` wrap ra-core's `CreateBase`, `EditBase` and `ShowBase` and render nothing while closed; the kit
draws the dialog from `useRecordDialog()` (`isOpen`, `close`, `mode`, `onExitComplete`).

- **Route-driven** (no `open` / `onClose`): the dialog opens when the URL is the resource's `create`, `:id` or
  `:id/show` sub-path. `<Resource>` sends sub-paths it has no view for to the list, so a list that renders the dialogs
  shows them on top of itself; `hasCreate` / `hasEdit` / `hasShow` on the `<Resource>` make ra-core's buttons and row
  clicks link there. Closing returns to the list in one of two ways:
  - **Opened from the list**: a history back step, so closing and Back are the same move and no extra list entry is
    added (the list keeps its filters). A link sets this up by passing `useRecordDialogLinkState(resource?)` as (or
    spreading it into) its location state. On the resource's list it records that the list is one entry back;
    inside a dialog opened that way (show → edit) one entry further, so closing the edit dialog steps back past the
    show dialog to the list, while Back returns to the show dialog. The record lives in the history entry's state, so
    it also survives a reload. Elsewhere it is `undefined`.
  - **Anything else** (a deep link, a link without that state, ra-core's redirect after a save with `redirect`): the
    list replaces the dialog's history entry, so Back doesn't reopen it.
- **Controlled** (`open` + `onClose`, e.g. from `useDialogToggle()`): the URL is left alone. Edit and show take `id`, or
  the record in context.

A successful save closes the dialog (after ra-core's usual notification). Pass `redirect` to use ra-core's redirect
instead: `false` keeps the dialog open. Closing while a form with `warnWhenUnsavedChanges` has unsaved changes asks
first, in both modes.

```tsx
import {
  EditDialogBase,
  useRecordDialog,
  useRecordDialogLinkState,
} from 'park-ui-admin-kit';

// A kit's dialog chrome: open state and closing come from the base.
const MyEditDialog = ({ children }) => (
  <EditDialogBase>
    <Chrome>{children}</Chrome>
  </EditDialogBase>
);
const Chrome = ({ children }) => {
  const { isOpen, close, onExitComplete } = useRecordDialog()!;
  return (
    <MyDialog open={isOpen} onClose={close} onExited={onExitComplete}>
      {children}
    </MyDialog>
  );
};

// A link from the list, so that closing steps back to it.
const MyEditLink = ({ id }) => (
  <LinkBase to={`/posts/${id}`} state={useRecordDialogLinkState()}>
    Edit
  </LinkBase>
);

// In the list of <Resource name="posts" list={PostList} hasEdit />:
<List>
  <DataTable>…</DataTable>
  <MyEditDialog>
    <SimpleForm warnWhenUnsavedChanges>…</SimpleForm>
  </MyEditDialog>
</List>;
```

## Many-to-many

There is no many-to-many add-on: links written by the browser after the record is saved are neither one transaction
with it nor undone by an undoable save. Expose the linked ids as a field of the record (`writer_ids`), edit them with
ra-core's `useReferenceArrayInputController` (a UI kit's `ReferenceArrayInput`), and let the server's `update` sync
the join records, e.g. with `raSyncLinks` of
[`ra-data-trpc/server`](https://github.com/BeardBourne/ra-data-trpc#many-to-many-links-rasynclinks).

## Record history

Keep every version of a record, show who changed what and when, compare versions and restore an earlier one.

### Data convention

Revisions are records of their own resource, `revisions` by default:

```ts
{
  id: Identifier;              // assigned by the provider
  resource: string;            // 'posts'
  recordId: Identifier;        // the record's id
  date: string;                // ISO 8601; a Date also parses
  action?: 'create' | 'update' | 'delete';
  authorId?: Identifier;
  authorName?: string;
  message?: string;            // why the change was made
  data: Record<string, unknown>; // a full snapshot of the record after the change
}
```

They are read with `getList('revisions', { filter: { resource, recordId }, sort: { field: 'date', order: 'DESC' } })`,
so the provider must filter on both fields and sort on `date`. Records that don't match the shape (`revisionSchema`)
are left out.

**Who writes them.** In a real app the server should: it writes the revision in the same transaction as the change,
from an identity it trusts. `withRecordHistory` writes them from the client instead, which is enough for prototypes,
demos and internal tools, but best-effort: the revision is a second request after the change succeeds, so a closed
tab or a failed request loses it, and any client can write any revision. `updateMany` and `deleteMany` write none.

### Usage

```tsx
import {
  useRecordRevisions,
  useRestoreRevision,
  useRevisionMessage,
  withRecordHistory,
} from 'park-ui-admin-kit';

// Client-side history: every create / update / delete of `posts` also writes a revision.
const dataProvider = withRecordHistory(baseDataProvider, {
  resources: ['posts'],
  getIdentity: () => authProvider.getIdentity(),
});

// Inside an edit view: the record's revisions, newest first.
const { revisions, isPending } = useRecordRevisions();

// Restore one (an update with notification and refresh; the restore becomes a revision too).
// `plan(revision)` previews exactly what `restore(revision)` writes and changes.
const { restore, plan } = useRestoreRevision({ omitFields: ['updatedAt'] });
const { changes, keptFields } = plan(revision);
restore(revision, { message: 'Back to the reviewed text' });

// Inside a form: the value of the `revisionMessage` input becomes the revision's message, not a record field.
function ChangeMessageInput() {
  const { source } = useRevisionMessage();
  return <TextInput source={source} />;
}
```

- `withRecordHistory(dataProvider, options)`: `historyResource`, `resources` (default: all but the history resource),
  `getIdentity`, `now`, `onRevisionError` (default `reportError`; the mutation still succeeds).
- `useRecordRevisions({ historyResource?, resource?, recordId?, record?, limit? })`: reads the resource and record
  contexts by default, and refetches after every successful mutation of that resource or of the history resource (in
  undoable mode, once the undo window closes).
- `diffRecords(before, after)`: the changed paths with their old and new values. Nested objects and arrays of objects
  are compared key by key and item by item; other arrays are one value; `null` and `undefined` mean no value.
- `useRestoreRevision({ record?, missingFields?, omitFields? })`: `restore(revision, { message? })` overwrites the
  record (default: the record context) with the revision's data. Pessimistic, then notifies
  `ra_park_ui.history.restored` and refreshes. `plan(revision)` returns what the restore will do, for a confirmation.
  - `missingFields`: top-level fields the record has now but the revision lacks, typically columns added since.
    `'keep'` (default) leaves their current values; `'clear'` sets them to `null`, which can lose data or fail a
    required field.
  - `omitFields`: top-level fields never restored, which keep their current values. Empty by default; system fields
    such as `['updatedAt', 'updatedBy', 'version']` are typical. `id` is never restored.
- `planRestore(current, revision, { missingFields?, omitFields? })`: the pure function behind `plan`. Returns `data`
  (the full record written), `changes` (`diffRecords(current, data)`: exactly what the restore changes) and
  `keptFields` (where the revision differs but the current value stays).
- `useRevisionMessage({ source? })`: moves a form value into the mutation's `meta.revisionMessage`, which
  `withRecordHistory` stores. A server can read the same `meta` key.

Messages use the `ra_park_ui.history.*` keys, with English fallbacks.

## Record actions

An action on one record that is not a CRUD call: "issue a temporary password", "send the invoice again", "approve".
`useRecordAction` runs it as a small state machine:

```
idle ─start─▶ confirming ─confirm─▶ pending ─▶ done (result) ─close─▶ idle
  └──start (confirm: false)──────────▶ pending ─▶ error ───────close─▶ idle
```

```tsx
import { useRecordAction } from 'park-ui-admin-kit';
import type { DataProvider, Identifier } from 'ra-core';

// Name the provider type, and its custom methods are typed: no cast.
type MyDataProvider = DataProvider & {
  issueTemporaryPassword: (
    id: Identifier
  ) => Promise<{ temporaryPassword: string }>;
};

const { state, start, confirm, close } = useRecordAction<
  Customer,
  { temporaryPassword: string },
  MyDataProvider
>({
  action: ({ record, dataProvider }) =>
    dataProvider.issueTemporaryPassword(record.id),
});

switch (state.status) {
  case 'idle': // nothing open
  case 'confirming': // ask about state.record, then confirm() or close()
  case 'pending': // the call runs; close() does nothing now
  case 'done': // show state.result, then close()
  case 'error': // already notified
}
```

- `action({ record, dataProvider })`: any promise. `dataProvider` comes from ra-core's `useDataProvider`, so an auth
  error signs out as on any other call; calling another client (e.g. a tRPC or REST client) works the same.
- `record`: defaults to the record context. `start(record)` takes one too, so one hook at the list level can serve
  every row, with its dialogs outside the rows (and outside any row menu, which unmounts its items on close).
- `confirm` (default `true`): `start` asks first. With `false` it runs at once.
- `refresh` (default `'resource'`): after success, refetch the resource's queries (`[resource, …]`: its lists, records
  and references), `'all'` for ra-core's `useRefresh` (every query of the app), or `false`.
- `successMessage`: notified on success; none by default.
- `onSuccess(result, record)`; `onError(error, record)` replaces the default error notification (the error's
  `message`, else `ra.notification.http_error`), so an app can map its own errors.

The result is held only in the hook's state: the mutation is not cached (`gcTime: 0`) and `close` drops it. Use it for
secrets the server answers once.

## Scope (tenant)

A current scope for the pages below it: a tenant, a workspace, an organisation. The user works in one at a time, and
every page shows that scope's data.

```tsx
import { ScopeBase, useScope } from 'park-ui-admin-kit';

const WORKSPACES = [
  { id: 'north', name: 'North office' },
  { id: 'south', name: 'South office' },
];

// Around the pages, e.g. in the app's layout (`<Admin layout={ScopedLayout}>`), or around one page.
const ScopedLayout = (props: CoreLayoutProps) => (
  <ScopeBase
    param="workspaceId"
    scopes={WORKSPACES}
    filter
    empty={<NoWorkspace />}
  >
    <Layout {...props} />
  </ScopeBase>
);

// A switcher of your own (park-ui-admin-kit ships `ScopeSwitcher`).
function WorkspaceSelect() {
  const { scope, scopes, setScope } = useScope()!;
  return (
    <select value={scope} onChange={(event) => setScope(event.target.value)}>
      {scopes.map(({ id, name }) => (
        <option key={id} value={id}>
          {name}
        </option>
      ))}
    </select>
  );
}
```

- **Where it lives**: the `param` search parameter of the URL (`/tasks?workspaceId=south`), so a link or a reload keeps
  it. Without a valid one (none, or one not in `scopes`) the first scope is selected, by a `replace` navigation; with
  no scopes at all, `empty` shows. react-admin's own links and redirects name a path or replace the whole query string
  (a list's sort and filters), so below `<ScopeBase>` the router provider's `Link`, `Navigate` and `useNavigate` add
  the parameter back unless the target sets it itself. Its `useLocation` leaves the parameter out: react-admin takes
  any parameter in the query string for a list's own, and would then ignore the list's stored params and
  `filterDefaultValues`.
- **Data**: every data provider call below it carries the scope (`withScope`): `meta[param]`, and with `filter` also
  `filter[param]` in `getList` and `getManyReference`, for a provider (such as ra-data-trpc) that doesn't send `meta`.
  The server decides what it means, and must check it like any other input. `withScope(dataProvider, { param, scope,
  filter })` is the same wrapper on its own.
- **Access**: the auth provider's `canAccess` is asked with the scope, as `params.scope`, so ra-core's `useCanAccess`,
  `<CanAccess>` and pages check it (see `accessControl`).
- **Switching**: `setScope(id)` changes the URL (so does a link, or the Back button). The pages below `<ScopeBase>`
  remount, over a query client whose hashes carry the scope: each scope's data is cached apart, so a page never shows
  another scope's records, and switching back shows the cached ones while they refresh. The client shares the app's
  caches, so clearing the app's query client clears every scope too. The store's items (a list's filters, sort and
  columns) are kept per scope as well, under a `<param>=<scope>/` prefix of the app's store: a filter chosen in one
  scope would name another scope's records.

`useScope()` answers `{ param, scope, scopes, setScope }`, or `undefined` outside a `<ScopeBase>`.

Routers that encode search values (TanStack Router writes a string that reads as a number or JSON with quotes) need
ids that stay strings, such as UUIDs or slugs.

## Access control

ra-core 5 asks `authProvider.canAccess({ resource, action, record })` for its pages, and `useCanAccess` /
`<CanAccess>` ask it for anything else (a section, a column, a field). `accessControl` builds that `canAccess`, and
`getPermissions`, from a declarative table: resource × action → `(permissions, scope, record) => boolean`.

```ts
import { accessControl } from 'park-ui-admin-kit';

type Permissions = {
  role: 'Member' | 'Manager';
  adminIn: ReadonlyArray<string>;
};

const authProvider = {
  ...myAuthProvider,
  ...accessControl<Permissions>({
    getPermissions: () =>
      queryClient.fetchQuery({
        queryKey: ['me'],
        queryFn: fetchMe,
        staleTime: 60_000,
      }),
    rules: {
      members: {
        list: () => true,
        create: ({ role }) => role === 'Manager',
        edit: ({ role }) => role === 'Manager',
        delete: ({ role }) => role === 'Manager',
        // an action of the app's own, checked with <CanAccess action="permissions">
        permissions: ({ adminIn }, scope) =>
          scope !== undefined && adminIn.includes(scope),
      },
      '*': { list: () => true },
    },
  }),
};
```

```tsx
<CanAccess resource="members" action="permissions">
  <PermissionsLink />
</CanAccess>;

const { canAccess } = useCanAccess({
  resource: 'members',
  action: 'edit',
  record,
});
```

- **Lookup**: `rules[resource][action]`, then `rules[resource]['*']`, `rules['*'][action]`, `rules['*']['*']`; anything
  else is denied.
- **Scope**: below a [`<ScopeBase>`](#scope-tenant) the rule gets the selected scope (`params.scope`); elsewhere
  `undefined`. ra-core caches `canAccess` answers by resource, action and record; `<ScopeBase>` caches them per scope,
  so switching scopes asks again.
- **Permissions**: `getPermissions` is called for every check, so cache it. The table only decides what the UI offers:
  the server must enforce the same rules.
- Actions are free strings: react-admin's (`list`, `show`, `create`, `edit`, `delete`, `export`, `clone`) and any of
  the app's own. A field or a section is an action too (`<CanAccess action="read:salary">`), checked where it renders.

## Confirm before save

`useConfirmSave()` makes a form ask before it saves. Pass `request` as the form's `onSubmit` (ra-core's
`<Form onSubmit>`): a submit (the Save button, or Enter in an input) then validates the form and only keeps its values
in `pending`, and what saving them changes in `changes` (`RecordChange`s, as `diffRecords` reports them): on edit
(a record with an id) only the form's fields that differ from the record, on create, a clone included, every value.
Show them in a confirmation; `confirm()` saves them through the save context (`<EditBase>`,
`<CreateBase>`), exactly as the submit would have, and answers the server's field errors, if any, for
`setSubmissionErrors`; `cancel()` drops them and leaves the form as it was. `saving` is the save context's.

```tsx
const confirmSave = useConfirmSave();

<Form onSubmit={confirmSave.request}>
  <MyInputs />
  <MyConfirm
    open={confirmSave.pending !== undefined}
    changes={confirmSave.changes}
    onCancel={confirmSave.cancel}
    onConfirm={confirmSave.confirm}
  />
</Form>;
```

Pass `useConfirmSave({ record })` when the form gets its record as a prop rather than from the record context.
park-ui-admin-kit's `SimpleForm` does this with `confirmSave={{ title, content, confirm }}`.

## Undoable changes when the page is left

ra-core keeps an undoable change (`mutationMode="undoable"`, its default for edits and deletes) in React state, and
sends it only when its notification closes. A page that is closed, reloaded or left before then never closes it, so
the change is lost; a UI kit's `beforeunload` warning, where it has one, only asks first, and the mobile browsers
that skip `beforeunload` don't even ask.

`<FlushUndoableOnPageHide>` sends the pending changes on `pagehide` instead. It is opt-in: wrap your pages with it,
for instance in your layout, inside `<Admin>` (it needs ra-core's context).

```tsx
const MyLayout = ({ children }: CoreLayoutProps) => (
  <FlushUndoableOnPageHide>
    <Layout>{children}</Layout>
  </FlushUndoableOnPageHide>
);

<Admin layout={MyLayout} dataProvider={dataProvider}>
  ...
</Admin>;
```

Each change is sent once: the notification's Undo or close afterwards does nothing more. It is best effort: the
request starts while the page unloads, which the browser may cut short, and a background tab the browser discards
gets no `pagehide`.

It wraps ra-core's `AddUndoableMutationContext` instead of draining the queue with `useTakeUndoableMutation`:
`takeMutation` reads the queue as of the last render, so a synchronous `pagehide` listener could take only the first
change, and taking twice in one handler returns that change twice.

## Safe export

ra-core's `defaultExporter` writes the records' values into the CSV as they are, so a value a user typed, such as
`=HYPERLINK("https://evil.example","Open")`, runs as a formula when the file is opened in a spreadsheet
([CSV injection](https://owasp.org/www-community/attacks/CSV_Injection)). `safeExporter` is the same export (the same
columns through `jsonexport`, downloaded as `<resource>.csv`) with every string that starts with `=`, `+`, `-`, `@`,
a tab or a carriage return prefixed with `'`, as OWASP advises, so the spreadsheet shows it as text:

```tsx
import { safeExporter } from 'park-ui-admin-kit';

<List exporter={safeExporter}>…</List>;
```

Nested values and keys are neutralized too; numbers, booleans and dates are written as they are (a negative number
stays a number). For an exporter of your own, run its rows through `neutralizeCsvRecords(records)` (or one value
through `neutralizeCsvCell(value)`) before `jsonexport`:

```ts
const exporter: Exporter = (posts) =>
  jsonExport(
    neutralizeCsvRecords(
      posts.map(({ id, title, author }) => ({ id, title, author: author.name }))
    ),
    (error, csv) => downloadCSV(csv, 'posts')
  );
```

`xlsxExporter`, from `park-ui-admin-kit/xlsx`, downloads an Excel file (`<resource>.xlsx`) instead, with
the same columns (nested objects as dotted columns, arrays joined with `, `). Its cells are typed strings, numbers,
booleans and dates, never formulas, so nothing in them runs. It needs the optional peer
[`write-excel-file`](https://www.npmjs.com/package/write-excel-file) (`pnpm add write-excel-file`), which it loads
only when it exports; apps that don't import `./xlsx` don't need it.

```tsx
import { xlsxExporter } from 'park-ui-admin-kit/xlsx';

<List exporter={xlsxExporter}>…</List>;
```

## Design references

These parts are our own code. They were checked against the designs below, which shaped them; no code was taken.

- Scope (tenant): [ra-root-selector](https://github.com/smartcommunitylab/react-admin-packages/tree/master/packages/ra-root-selector)
  (MIT): the scope kept in the URL and passed to the data provider in `meta`.
- Access control's permission table: the role editor of Strapi's
  [users-permissions](https://github.com/strapi/strapi/tree/develop/packages/plugins/users-permissions) plugin, a
  matrix of resources and actions.
- Record history's compare and restore: [Payload CMS](https://payloadcms.com/docs/versions/overview) versions
  (compare a version with the current one, restore it) and [jsondiffpatch](https://github.com/benjamine/jsondiffpatch)
  (a structural diff of two JSON values).

## Peer dependencies

`ra-core` (`^5.15.0`: the dialog forms need its `RouterProviderContext`), `react`, `@tanstack/react-query` and
`react-hook-form` are peers, `aws-amplify` an optional one for the Cognito sign-in, and `write-excel-file` (`>=4`) an
optional one for `xlsxExporter`. They must resolve to the very
copies your `ra-core` uses: the hooks share React contexts, the query client and the form context with it, and a
second copy breaks them silently. The ranges follow the peer ranges of `ra-core` itself, so they never ask for more
than `ra-core` does: React 18 and 19 both work.

## Development

```bash
pnpm test
pnpm tsc
pnpm lint
```

## License

MIT
