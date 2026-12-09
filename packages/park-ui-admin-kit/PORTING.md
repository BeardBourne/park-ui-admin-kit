# Porting status

Source: [shadcn-admin-kit](https://github.com/marmelab/shadcn-admin-kit) (`package/src`; rows marked `sak main (2026-12)` from its `main` branch, `src/components/admin`). Status: `done`, `todo` (in scope later), `not needed`.

## components/admin

| sak file                     | status | notes                                                                                                                   |
| ---------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------- |
| access-denied.tsx            | done   | sak main (2026-12)                                                                                                      |
| admin.tsx                    | done   |                                                                                                                         |
| app-sidebar.tsx              | done   |                                                                                                                         |
| array-field.tsx              | done   |                                                                                                                         |
| array-input.tsx              | done   |                                                                                                                         |
| authentication.tsx           | done   |                                                                                                                         |
| autocomplete-array-input.tsx | done   | Ark Combobox                                                                                                            |
| autocomplete-input.tsx       | done   | Ark Combobox; substring filter                                                                                          |
| badge-field.tsx              | done   |                                                                                                                         |
| boolean-field.tsx            | done   | sak main (2026-12); Park UI tooltip                                                                                     |
| boolean-input.tsx            | done   |                                                                                                                         |
| breadcrumb.tsx               | done   |                                                                                                                         |
| bulk-actions-toolbar.tsx     | done   |                                                                                                                         |
| bulk-delete-button.tsx       | done   |                                                                                                                         |
| bulk-export-button.tsx       | done   |                                                                                                                         |
| cancel-button.tsx            | done   |                                                                                                                         |
| columns-button.tsx           | done   | Park UI popover                                                                                                         |
| confirm.tsx                  | done   |                                                                                                                         |
| count.tsx                    | done   |                                                                                                                         |
| create-button.tsx            | done   |                                                                                                                         |
| create.tsx                   | done   |                                                                                                                         |
| data-table-column.tsx        | done   | sak main (2026-12) `data-table.tsx` columns; `align` and `column-<source>` from ra-ui-materialui 5.15.7 DataTableColumn |
| data-table.tsx               | done   |                                                                                                                         |
| date-field.tsx               | done   |                                                                                                                         |
| date-input.tsx               | done   | native input                                                                                                            |
| date-time-input.tsx          | done   | native input                                                                                                            |
| delete-button.tsx            | done   |                                                                                                                         |
| edit-button.tsx              | done   |                                                                                                                         |
| edit-guesser.tsx             | done   |                                                                                                                         |
| edit.tsx                     | done   |                                                                                                                         |
| email-field.tsx              | done   |                                                                                                                         |
| error.tsx                    | done   |                                                                                                                         |
| export-button.tsx            | done   |                                                                                                                         |
| field-toggle.tsx             | done   | Park UI switch; native drag-and-drop                                                                                    |
| file-field.tsx               | done   |                                                                                                                         |
| file-input.tsx               | done   | Ark FileUpload                                                                                                          |
| filter-form.tsx              | done   | Ark Menu (CheckboxItem)                                                                                                 |
| form.tsx                     | done   |                                                                                                                         |
| guesser-empty.tsx            | done   |                                                                                                                         |
| icon-button-with-tooltip.tsx | done   |                                                                                                                         |
| image-field.tsx              | done   | sak main (2026-12)                                                                                                      |
| input-helper-text.tsx        | done   |                                                                                                                         |
| layout.tsx                   | done   |                                                                                                                         |
| list-guesser.tsx             | done   |                                                                                                                         |
| list-pagination.tsx          | done   |                                                                                                                         |
| list.tsx                     | done   |                                                                                                                         |
| loading.tsx                  | done   |                                                                                                                         |
| locales-menu-button.tsx      | done   |                                                                                                                         |
| login-page.tsx               | done   |                                                                                                                         |
| not-found.tsx                | done   | sak main (2026-12)                                                                                                      |
| notification.tsx             | done   |                                                                                                                         |
| number-field.tsx             | done   |                                                                                                                         |
| number-input.tsx             | done   |                                                                                                                         |
| radio-button-group-input.tsx | done   | Ark RadioGroup                                                                                                          |
| ready.tsx                    | done   |                                                                                                                         |
| record-field.tsx             | done   |                                                                                                                         |
| reference-array-field.tsx    | done   |                                                                                                                         |
| reference-array-input.tsx    | done   |                                                                                                                         |
| reference-field.tsx          | done   |                                                                                                                         |
| reference-input.tsx          | done   |                                                                                                                         |
| reference-many-count.tsx     | done   |                                                                                                                         |
| reference-many-field.tsx     | done   |                                                                                                                         |
| refresh-button.tsx           | done   |                                                                                                                         |
| resource-breadcrumb.tsx      | done   | sak main (2026-12) List/Create/Edit/Show trails as one component; `prepend` / `append` added                            |
| saved-queries.tsx            | done   | Park UI dialog; ra-core useSavedQueries                                                                                 |
| search-input.tsx             | done   |                                                                                                                         |
| select-all-button.tsx        | done   |                                                                                                                         |
| select-field.tsx             | done   |                                                                                                                         |
| select-input.tsx             | done   |                                                                                                                         |
| show-button.tsx              | done   |                                                                                                                         |
| show-guesser.tsx             | done   |                                                                                                                         |
| show.tsx                     | done   |                                                                                                                         |
| simple-form-iterator.tsx     | done   |                                                                                                                         |
| simple-form.tsx              | done   |                                                                                                                         |
| simple-show-layout.tsx       | done   |                                                                                                                         |
| single-field-list.tsx        | done   |                                                                                                                         |
| sort-button.tsx              | done   | Ark Menu                                                                                                                |
| spinner.tsx                  | done   |                                                                                                                         |
| status-page.styles.ts        | done   | sak main (2026-12) access-denied / not-found classes, shared                                                            |
| tabbed-show-layout.tsx       | done   | ra-ui-materialui 5.15.7 TabbedShowLayout + Tab; Ark Tabs; `tabsEnd`, `value` added                                      |
| text-array-input.tsx         | done   | sak main (2026-12); Ark TagsInput                                                                                       |
| text-field.tsx               | done   |                                                                                                                         |
| text-input.tsx               | done   |                                                                                                                         |
| theme-mode-toggle.tsx        | done   |                                                                                                                         |
| theme-provider.tsx           | done   |                                                                                                                         |
| toggle-filter-button.tsx     | done   |                                                                                                                         |
| url-field.tsx                | done   |                                                                                                                         |
| user-menu.tsx                | done   |                                                                                                                         |

## components/ui

| sak file            | status     | notes                                                             |
| ------------------- | ---------- | ----------------------------------------------------------------- |
| accordion.tsx       | done       |                                                                   |
| alert.tsx           | done       |                                                                   |
| avatar.tsx          | done       |                                                                   |
| badge.tsx           | done       | Park UI                                                           |
| breadcrumb.tsx      | done       |                                                                   |
| button.tsx          | done       |                                                                   |
| card.tsx            | done       |                                                                   |
| checkbox.tsx        | done       |                                                                   |
| command.tsx         | not needed | cmdk has no Ark equivalent (needed only by autocomplete inputs)   |
| dialog.tsx          | done       |                                                                   |
| drawer.tsx          | not needed | vaul has no Ark equivalent; Park UI's drawer (Ark Dialog) is used |
| dropdown-menu.tsx   | done       | Park UI menu (Ark Menu)                                           |
| input.tsx           | done       |                                                                   |
| label.tsx           | done       |                                                                   |
| navigation-menu.tsx | not needed | unused by ported admin components                                 |
| pagination.tsx      | done       |                                                                   |
| popover.tsx         | done       | Park UI (columns button)                                          |
| radio-group.tsx     | done       | Park UI                                                           |
| select.tsx          | done       | Park UI select (Ark Select)                                       |
| separator.tsx       | done       |                                                                   |
| sheet.tsx           | not needed | the mobile sidebar uses Park UI's drawer, the breadcrumb a dialog |
| sidebar.tsx         | done       |                                                                   |
| skeleton.tsx        | done       |                                                                   |
| sonner.tsx          | done       | Park UI toast (Ark Toast)                                         |
| switch.tsx          | done       |                                                                   |
| table.tsx           | done       |                                                                   |
| tabs.tsx            | done       | Park UI tabs (Ark Tabs), for `TabbedShowLayout`                   |
| textarea.tsx        | done       |                                                                   |
| tooltip.tsx         | done       | Park UI tooltip (Ark Tooltip)                                     |

## hooks / lib

| sak file                             | status     | notes                                                  |
| ------------------------------------ | ---------- | ------------------------------------------------------ |
| hooks/use-mobile.ts                  | done       |                                                        |
| hooks/useSupportCreateSuggestion.tsx | done       |                                                        |
| hooks/saved-queries.tsx              | not needed | ra-core useSavedQueries                                |
| lib/field.type.ts                    | done       |                                                        |
| lib/genericMemo.ts                   | done       |                                                        |
| lib/i18nProvider.ts                  | done       | dependency-free flat-key provider, no ra-i18n-polyglot |
| lib/utils.ts                         | not needed | cn()/tailwind-merge; Panda uses cx                     |

## Ark UI vs Radix differences

- Ark Select needs a collection; Panda's slot-recipe context erases its item generic, which `ui/select.tsx` restores with a generic `Root` wrapper (Park UI uses an `as` cast). The SelectInput clear button sits beside the trigger, not inside it (nested buttons are invalid).
- Ark Checkbox/Switch roots render a `<label>` with a hidden input: row toggles in DataTable call `preventDefault` + `stopPropagation` to avoid a double toggle; `BooleanInput` passes `id` to the hidden input.
- Ark Toast uses a `createToaster()` store (module-level in `ui/toast.tsx`) instead of Sonner; the Undo action uses `action.onClick`, and the mutation is settled once (undo also dismisses the toast).
- Radix `asChild` becomes Ark `asChild` where available; otherwise `ark.x` / `styled()`.
- No Radix `Collapsible`-driven sidebar: the sidebar is a CSS-only variant driven by `data-state` on a `display: contents` wrapper.
- Styling: Tailwind classes are replaced by Park UI 1.x recipes under their standard names, through ports of Park UI's React components in `components/ui`. Only the sidebar, which Park UI lacks, has its own `raSidebar` recipe. Recipes are bound at runtime, so `staticCss.recipes` emits every variant by default, or only those the kit uses (`raParkUiRecipeUsage`) with `withRaParkUi(config, { staticCss: 'used' })`.
- Dark mode: `dark` class on `<html>` (Panda `_dark`).
- react-router is never imported: ra-core's `LinkBase`, `useNavigate`, `useMatch`, `useCreatePath` and `TestMemoryRouter` are used. `react-error-boundary`, `inflection`, `lodash` and `ra-i18n-polyglot` are replaced by small local code and `es-toolkit`.
- Behavioural additions: `DataTable.Col` accepts react-admin's `align` (`left` / `center` / `right`, and `start` / `end`); `DeleteButton` defaults to the `outlineDestructive` variant. `ResourceBreadcrumb` draws sak's view trails for pages built on the `*Base` controllers.
- Additions beyond sak (own designs on ra-core's public API, not ports): `RecordHeader`, `RecordMenu`.

## Other sources

| source                                                                                                                      | license                             | taken                                                                                                                                                                                                                                                                                                                       |
| --------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [react-admin](https://github.com/marmelab/react-admin) `ra-ui-materialui` 5.15.7 (`package/src`)                            | MIT, © Marmelab                     | `TabbedShowLayout` / `TabbedShowLayoutTabs` / `Tab` (props, `getShowLayoutTabFullPath`, the `<Route path="/*">` that keeps the tab in the URL, spec tests adapted); `DataTableColumn`'s `align`; `UpdateWithConfirmButton`'s confirm props for `RecordActionButton`; `PasswordInput`'s show / hide toggle for `SecretValue` |
| [atomic-crm](https://github.com/marmelab/atomic-crm) (`main`, `src/components/atomic-crm/deals/Deal{Create,Edit,Show}.tsx`) | MIT, © Francois Zaninotto, Marmelab | Compared only: the record dialogs already follow its structure (the `*Base` controller inside the dialog, the title from the controller's `defaultTitle`, the dialog closing back to the list, `EditButton` in a show dialog's header); no code taken                                                                       |

## TOTP sign-in, from ra-auth-cognito

Source: [ra-auth-cognito](https://github.com/marmelab/ra-auth-cognito) 3.0.0, MIT, © Marmelab (`package/src`). Ported
the flow and the screens, not the code: ra-auth-cognito is built on MUI and amazon-cognito-identity-js, these on Park
UI and Amplify v6 (`park-ui-admin-kit/cognito`).

| ra-auth-cognito file       | taken                                                                                                                                      | here                                                                                           |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| useCognitoLogin.ts         | a rejected login carries the next step, which switches the page's screen; each step's answer goes back through `useLogin`                  | the core’s `useCognitoSignInFlow`, `cognitoAuthProvider` (`confirmTotp`)              |
| MfaTotpForm.tsx            | the code screen: one required code field, then sign in                                                                                     | `TotpCodeForm` in `cognito-login-page.tsx`                                                     |
| MfaTotpAssociationForm.tsx | the setup screen: instructions, a QR code of the `otpauth://` URI (`qrcode.react`), a button to copy the secret, then the first code field | `TotpSetupForm` in `cognito-login-page.tsx` (URI from Amplify's `getSetupUri`, `SecretValue`)  |
| language.ts                | the texts those screens need (instructions, code label, copy, helper text)                                                                 | `ra_park_ui.cognito.totp.*` and `ra_park_ui.cognito.totp_setup.*` in `defaultMessages`, reworded |
