# ra-park-ui

A react-admin UI kit built on [ra-core](https://github.com/marmelab/react-admin), [Ark UI](https://ark-ui.com) and
[Panda CSS](https://panda-css.com), with [Park UI](https://park-ui.com) 1.x recipes. It is a port of Marmelab's
[Shadcn Admin Kit](https://github.com/marmelab/shadcn-admin-kit) (MIT). Not affiliated with Marmelab.

The package lives in [`packages/ra-park-ui`](./packages/ra-park-ui); its README covers install, setup and the
component API.

```sh
pnpm add ra-park-ui
```

## Repository layout

```
packages/ra-park-ui/          the published package (npm: ra-park-ui)
packages/ra-park-ui/panda/stock/   vendored Park UI 1.x preset (MIT, see THIRD_PARTY_NOTICES.md)
```

## Development

```sh
pnpm install
pnpm codegen
pnpm test
pnpm typecheck
pnpm demo
```

## License

MIT. See [`LICENSE`](./LICENSE) and [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md).
