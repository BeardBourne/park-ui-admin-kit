# park-ui-admin-kit

[![CI](https://github.com/BeardBourne/park-ui-admin-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/BeardBourne/park-ui-admin-kit/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/park-ui-admin-kit.svg)](https://www.npmjs.com/package/park-ui-admin-kit)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

A react-admin admin kit built on [ra-core](https://github.com/marmelab/react-admin), [Ark UI](https://ark-ui.com),
[Panda CSS](https://panda-css.com) and [Park UI](https://park-ui.com) 1.x recipes: CRUD pages, a data table, forms,
dialogs, record history and actions, scoping, access control, Cognito sign-in, CSV/XLSX export and i18n. It is a port
of Marmelab's [Shadcn Admin Kit](https://github.com/marmelab/shadcn-admin-kit) (MIT).

**Not affiliated with Park UI or Marmelab.**

![park-ui-admin-kit: the posts list](packages/park-ui-admin-kit/docs/screenshot.jpg)

## Install

```sh
pnpm add park-ui-admin-kit
```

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

## Quick start

```tsx
import { Admin, DataTable, List } from 'park-ui-admin-kit';
import { Resource } from 'ra-core';

<Admin dataProvider={dataProvider}>
  <Resource name="posts" list={PostList} />
</Admin>;
```

## Documentation

- [Package README](packages/park-ui-admin-kit/README.md) — install, Panda setup, theming and the component API
- [Headless core](packages/park-ui-admin-kit/docs/core.md) — hooks and base components without the kit's UI
- [PORTING.md](packages/park-ui-admin-kit/PORTING.md) — what is ported from Shadcn Admin Kit and what is left

## Demo

The repo's demo is a fake-data admin exercising every component. From the repo root:

```sh
pnpm install
pnpm demo
```

It serves at http://localhost:3050; the screenshot above is that demo.

## Repository layout

```
packages/park-ui-admin-kit/               the published package (npm: park-ui-admin-kit)
packages/park-ui-admin-kit/panda/stock/   vendored Park UI 1.x preset (MIT, see THIRD_PARTY_NOTICES.md)
```

## Development

```sh
pnpm install
pnpm codegen
pnpm test
pnpm typecheck
```

## License

MIT. See [`LICENSE`](./LICENSE) and [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md).
